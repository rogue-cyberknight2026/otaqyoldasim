import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import {
  LIMITS,
  Listing,
  ListingContact,
  ListingFormInput,
  ReportReason,
} from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';
import { sanitizeContactValue } from './validation';

function safeHttpsPhoto(url: string | null | undefined): string {
  if (!url) return '';
  const trimmed = url.trim().slice(0, 500);
  return trimmed.startsWith('https://') ? trimmed : '';
}

function buildExpiryTimestamp(): Timestamp {
  return Timestamp.fromMillis(
    Date.now() + LIMITS.EXPIRY_DAYS * 24 * 60 * 60 * 1000,
  );
}

const inFlightProfileSync = new Map<string, Promise<void>>();

export async function syncUserProfile(user: User): Promise<void> {
  if (!user.email || !user.emailVerified) return;

  const existingPromise = inFlightProfileSync.get(user.uid);
  if (existingPromise) {
    return existingPromise;
  }

  const run = async () => {
    const userPath = `users/${user.uid}`;
    const userRef = doc(db, 'users', user.uid);
    const displayName = (user.displayName || user.email!.split('@')[0] || 'Tələbə')
      .trim()
      .slice(0, 60);
    const photoURL = safeHttpsPhoto(user.photoURL);

    let exists = false;
    let existingData: Record<string, unknown> | undefined;
    try {
      const existingSnap = await getDoc(userRef);
      exists = existingSnap.exists();
      existingData = existingSnap.data();
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, userPath);
    }

    if (!exists) {
      try {
        await setDoc(userRef, {
          uid: user.uid,
          displayName,
          photoURL,
          email: user.email!.trim().slice(0, 120),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, userPath);
      }
    } else if (
      existingData?.displayName !== displayName ||
      existingData?.photoURL !== photoURL
    ) {
      try {
        await updateDoc(userRef, {
          displayName,
          photoURL,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, userPath);
      }
    }
  };

  const promise = run().finally(() => {
    inFlightProfileSync.delete(user.uid);
  });
  inFlightProfileSync.set(user.uid, promise);
  return promise;
}

export async function fetchActiveListings(): Promise<Listing[]> {
  const path = 'listings';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'active'),
      limit(120),
    );
    const snap = await getDocs(q);
    const now = Date.now();
    const items: Listing[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() as Listing;
      if (data.status === 'active' && data.expiresAt?.toMillis() > now) {
        items.push(data);
      }
    });
    items.sort(
      (a, b) =>
        (b.updatedAt?.toMillis() || 0) - (a.updatedAt?.toMillis() || 0),
    );
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchMyListing(uid: string): Promise<Listing | null> {
  const path = `listings/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'listings', uid));
    if (!snap.exists()) return null;
    return snap.data() as Listing;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchListingContact(
  listingId: string,
): Promise<ListingContact | null> {
  const path = `listing_contacts/${listingId}`;
  try {
    const snap = await getDoc(doc(db, 'listing_contacts', listingId));
    if (!snap.exists()) return null;
    return snap.data() as ListingContact;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveListingAtomic(params: {
  user: User;
  input: ListingFormInput;
  isEdit: boolean;
}): Promise<Listing> {
  const { user, input, isEdit } = params;
  const uid = user.uid;
  const listingRef = doc(db, 'listings', uid);
  const contactRef = doc(db, 'listing_contacts', uid);
  const authorName = input.authorName.trim().slice(0, LIMITS.AUTHOR_NAME_MAX);
  const authorPhotoURL = safeHttpsPhoto(user.photoURL);
  const area = input.area.trim().slice(0, LIMITS.AREA_MAX);
  const university = input.university.trim().slice(0, LIMITS.UNIVERSITY_MAX);
  const description = input.description.trim().slice(0, LIMITS.DESCRIPTION_MAX);
  const traits = Array.from(new Set(input.traits)).slice(0, LIMITS.TRAITS_MAX);
  const budget = Math.round(
    Math.min(LIMITS.BUDGET_MAX, Math.max(LIMITS.BUDGET_MIN, Number(input.budget))),
  );
  const contactValue = sanitizeContactValue(
    input.contactType,
    input.contactValue,
  );
  const expiresAt = buildExpiryTimestamp();

  const batch = writeBatch(db);

  if (isEdit) {
    batch.update(listingRef, {
      authorName,
      authorPhotoURL,
      category: input.category,
      city: input.city,
      area,
      budget,
      gender: input.gender,
      university,
      traits,
      description,
      contactType: input.contactType,
      updatedAt: serverTimestamp(),
      expiresAt,
    });
    batch.update(contactRef, {
      contactType: input.contactType,
      contactValue,
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(listingRef, {
      ownerId: uid,
      authorName,
      authorPhotoURL,
      category: input.category,
      city: input.city,
      area,
      budget,
      gender: input.gender,
      university,
      traits,
      description,
      contactType: input.contactType,
      status: 'active',
      reportCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      expiresAt,
    });
    batch.set(contactRef, {
      ownerId: uid,
      contactType: input.contactType,
      contactValue,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    const freshSnap = await getDoc(listingRef);
    return freshSnap.data() as Listing;
  } catch (error) {
    handleFirestoreError(
      error,
      isEdit ? OperationType.UPDATE : OperationType.CREATE,
      `listings/${uid}`,
    );
  }
}

export async function renewMyListing(uid: string): Promise<Listing> {
  const path = `listings/${uid}`;
  const ref = doc(db, 'listings', uid);
  try {
    await updateDoc(ref, {
      updatedAt: serverTimestamp(),
      expiresAt: buildExpiryTimestamp(),
    });
    const fresh = await getDoc(ref);
    return fresh.data() as Listing;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMyListingAtomic(uid: string): Promise<void> {
  const path = `listings/${uid}`;
  const batch = writeBatch(db);
  batch.delete(doc(db, 'listing_contacts', uid));
  batch.delete(doc(db, 'listings', uid));
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function hasUserReported(
  listingId: string,
  reporterId: string,
): Promise<boolean> {
  const path = `listings/${listingId}/reports/${reporterId}`;
  try {
    const snap = await getDoc(doc(db, 'listings', listingId, 'reports', reporterId));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function submitReportAtomic(params: {
  listingId: string;
  reporterId: string;
  reason: ReportReason;
  note: string;
}): Promise<{ blocked: boolean; reportCount: number }> {
  const { listingId, reporterId, reason, note } = params;
  const listingRef = doc(db, 'listings', listingId);
  const reportRef = doc(db, 'listings', listingId, 'reports', reporterId);

  try {
    const [listingSnap, reportSnap] = await Promise.all([
      getDoc(listingRef),
      getDoc(reportRef),
    ]);

    if (!listingSnap.exists()) {
      throw new Error('LISTING_NOT_FOUND');
    }
    if (reportSnap.exists()) {
      throw new Error('ALREADY_REPORTED');
    }
    const current = listingSnap.data() as Listing;
    if (current.status !== 'active') {
      throw new Error('LISTING_ALREADY_BLOCKED');
    }

    const nextCount = (current.reportCount || 0) + 1;
    const nextStatus =
      nextCount >= LIMITS.AUTO_BLOCK_REPORTS ? 'blocked' : 'active';

    const batch = writeBatch(db);
    batch.set(reportRef, {
      listingId,
      reporterId,
      reason,
      note: note.trim().slice(0, LIMITS.REPORT_NOTE_MAX),
      createdAt: serverTimestamp(),
    });
    batch.update(listingRef, {
      reportCount: nextCount,
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    return { blocked: nextStatus === 'blocked', reportCount: nextCount };
  } catch (error) {
    if (
      error instanceof Error &&
      ['LISTING_NOT_FOUND', 'ALREADY_REPORTED', 'LISTING_ALREADY_BLOCKED'].includes(
        error.message,
      )
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, `listings/${listingId}/reports/${reporterId}`);
  }
}
