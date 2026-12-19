# Security Specification — OtaqYoldaşım

## 1. Data Invariants
1. **Single Listing Per User**: Document ID in `/listings/{listingId}` must equal `ownerId` and `request.auth.uid`.
2. **PII Isolation**: User email lives strictly in `/users/{userId}` (owner-only read/write). Contact details (Telegram username / WhatsApp number) live strictly in `/listing_contacts/{listingId}` (readable only by authenticated users with `email_verified == true`; writable only by owner).
3. **Two Categories Only**: `category` must strictly be `'has_room'` or `'seeking_room'`.
4. **30-Day Expiry Window**: `expiresAt` must be in the future (`> request.time`) and no more than 31 days ahead (`<= request.time + duration.value(31, 'd')`).
5. **Anti-Broker Atomic Auto-Block**:
   - A user cannot report their own listing (`reporterId != listingId`).
   - A user can report a listing at most once (doc ID in `/listings/{listingId}/reports/{reporterId}` must equal `request.auth.uid`, create-only).
   - Every report write must atomically increment `reportCount` by exactly `1` on the parent listing (verified with `getAfter()` / `existsAfter()`).
   - When `reportCount >= 3`, parent listing `status` must become `'blocked'`.
   - Terminal State Lock: Once `status == 'blocked'`, neither the owner nor any user can edit, renew, or unblock it.
6. **Strict Validation & Timestamps**: All `createdAt` / `updatedAt` timestamps must equal `request.time`. All strings/arrays have explicit max length checks.

## 2. The "Dirty Dozen" Attack Payloads
1. **Multi-listing Bypass**: Create `/listings/fake_id_2` with `ownerId: request.auth.uid`. Expected: `PERMISSION_DENIED`.
2. **Shadow Field Injection**: Create listing with extra field `isVerified: true`. Expected: `PERMISSION_DENIED`.
3. **Budget Poisoning**: Create listing with `budget: 999999` or `budget: "free"`. Expected: `PERMISSION_DENIED`.
4. **Self-Spoofed Unblock**: Owner updates listing with `status: 'active'` when `existing.status == 'blocked'`. Expected: `PERMISSION_DENIED`.
5. **Report Count Tampering**: Update listing `reportCount: 0` as owner or `reportCount: 3` without creating a `/reports/{uid}` doc. Expected: `PERMISSION_DENIED`.
6. **Self-Report Attack**: Create `/listings/{myUid}/reports/{myUid}`. Expected: `PERMISSION_DENIED`.
7. **Duplicate Report Spam**: Re-create or update `/listings/{targetUid}/reports/{myUid}` to inflate count. Expected: `PERMISSION_DENIED`.
8. **Anonymous Contact Scrape**: Read `/listing_contacts/{targetUid}` while signed out. Expected: `PERMISSION_DENIED`.
9. **Unverified Email Spoof**: Write or read PII with `email_verified: false`. Expected: `PERMISSION_DENIED`.
10. **ID Poisoning**: Create document with 1500-char ID or invalid chars (`../admin`). Expected: `PERMISSION_DENIED`.
11. **Backdated / Immortal Listing**: Create listing with `expiresAt` 5 years in the future or spoofed `createdAt`. Expected: `PERMISSION_DENIED`.
12. **Description Overflow**: Create listing with 500-char `description` (limit is 250) or invalid trait string. Expected: `PERMISSION_DENIED`.
