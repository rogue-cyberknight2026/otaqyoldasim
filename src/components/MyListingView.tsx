import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Check,
  Edit3,
  MessageCircle,
  Send,
  Trash2,
} from 'lucide-react';
import {
  AZ_UNIVERSITIES,
  BAKU_METROS,
  CITIES,
  CityOption,
  LIMITS,
  Listing,
  ListingFormInput,
  TRAIT_LABELS,
  TRAIT_OPTIONS,
  TraitKey,
} from '../types';
import { useAuth } from '../context/AuthContext';
import {
  deleteMyListingAtomic,
  fetchListingContact,
  renewMyListing,
  saveListingAtomic,
} from '../lib/listingsService';
import {
  buildContactUrl,
  getDaysRemaining,
  sanitizeContactValue,
  validateListingForm,
} from '../lib/validation';
import { EmailVerificationBanner } from './EmailVerificationBanner';
import { BrandLogo } from './BrandLogo';

interface MyListingViewProps {
  myListing: Listing | null;
  loadingMyListing: boolean;
  onListingChange: (listing: Listing | null) => void;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
  onViewFeed: () => void;
}

function buildEmptyForm(defaultName: string): ListingFormInput {
  return {
    authorName: defaultName,
    category: 'has_room',
    city: 'Bakı',
    area: BAKU_METROS[0],
    budget: '',
    gender: 'male',
    university: '',
    traits: ['non_smoker', 'quiet'],
    description: '',
    contactType: 'telegram',
    contactValue: '',
  };
}

export function MyListingView({
  myListing,
  loadingMyListing,
  onListingChange,
  onNotify,
  onViewFeed,
}: MyListingViewProps) {
  const { user, emailVerified, openAuthModal } = useAuth();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [renewing, setRenewing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [loadingContact, setLoadingContact] = useState(false);
  const [formErrors, setFormErrors] = useState<
    Partial<Record<keyof ListingFormInput, string>>
  >({});

  const defaultName = useMemo(() => {
    if (!user) return '';
    return (user.displayName || user.email?.split('@')[0] || '')
      .trim()
      .slice(0, LIMITS.AUTHOR_NAME_MAX);
  }, [user]);

  const [form, setForm] = useState<ListingFormInput>(() =>
    buildEmptyForm(defaultName),
  );

  useEffect(() => {
    if (!myListing && !editing) {
      setForm(buildEmptyForm(defaultName));
    }
  }, [defaultName, myListing, editing]);

  const startEditing = async () => {
    if (!myListing) return;
    setLoadingContact(true);
    let contactValue = '';
    try {
      const contactDoc = await fetchListingContact(myListing.ownerId);
      if (contactDoc) {
        contactValue =
          contactDoc.contactType === 'whatsapp'
            ? `+${contactDoc.contactValue}`
            : contactDoc.contactValue;
      }
    } catch {
      onNotify('Mövcud əlaqə vasitəsini oxumaq alınmadı.', 'error');
    } finally {
      setLoadingContact(false);
    }

    setForm({
      authorName: myListing.authorName,
      category: myListing.category,
      city: myListing.city,
      area: myListing.area,
      budget: String(myListing.budget),
      gender: myListing.gender,
      university: myListing.university,
      traits: myListing.traits,
      description: myListing.description,
      contactType: myListing.contactType,
      contactValue,
    });
    setFormErrors({});
    setEditing(true);
  };

  const toggleTrait = (key: TraitKey) => {
    setForm((prev) => {
      const exists = prev.traits.includes(key);
      if (exists) {
        return { ...prev, traits: prev.traits.filter((t) => t !== key) };
      }
      if (prev.traits.length >= LIMITS.TRAITS_MAX) {
        return prev;
      }
      return { ...prev, traits: [...prev.traits, key] };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const { errors } = validateListingForm(form);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      onNotify('Zəhmət olmasa işarələnmiş xanaları düzəldin.', 'error');
      return;
    }

    setFormErrors({});
    setSubmitting(true);
    try {
      const isEdit = Boolean(myListing && editing);
      const saved = await saveListingAtomic({
        user,
        input: form,
        isEdit,
      });
      onListingChange(saved);
      setEditing(false);
      onNotify(
        isEdit
          ? 'Elanınız yeniləndi və 30 gün müddətinə aktivdir.'
          : 'Elanınız dərc olundu! İndi tələbələr sizinlə əlaqə saxlaya bilər.',
        'success',
      );
    } catch {
      onNotify('Elanı yadda saxlamaq alınmadı. Yenidən yoxlayın.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRenew = async () => {
    if (!user || !myListing || myListing.status === 'blocked') return;
    setRenewing(true);
    try {
      const renewed = await renewMyListing(user.uid);
      onListingChange(renewed);
      onNotify('Elanın müddəti +30 gün uzadıldı.', 'success');
    } catch {
      onNotify('Müddəti uzatmaq alınmadı.', 'error');
    } finally {
      setRenewing(false);
    }
  };

  const handleDelete = async () => {
    if (!user || !myListing) return;
    setDeleting(true);
    try {
      await deleteMyListingAtomic(user.uid);
      onListingChange(null);
      setConfirmDelete(false);
      setEditing(false);
      setForm(buildEmptyForm(defaultName));
      onNotify('Elanınız tamamilə silindi.', 'success');
    } catch {
      onNotify('Elanı silmək alınmadı.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (!user) {
    return (
      <section className="mx-auto max-w-xl py-6 sm:py-10">
        <div className="bg-white border border-[#132A51]/[0.08] rounded-3xl p-6 sm:p-9 text-center shadow-xs">
          <div className="flex justify-center mb-5">
            <BrandLogo variant="full" size="md" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#132A51]">
            Elan yerləşdirmək üçün daxil olun
          </h1>
          <p className="mt-3 text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
            Yeni qəbul olmuş tələbələr üçün{' '}
            <strong className="text-[#132A51]">.edu.az</strong> e-poçtu tələb
            olunmur. <strong className="text-[#132A51]">mail.ru</strong>,{' '}
            <strong className="text-[#132A51]">inbox.ru</strong>,{' '}
            <strong className="text-[#132A51]">yandex</strong>,{' '}
            <strong className="text-[#132A51]">gmail</strong> və ya{' '}
            <strong className="text-[#132A51]">Google</strong> hesabı ilə daxil
            ola bilərsiniz.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="w-full sm:w-auto h-12 px-8 rounded-xl bg-[#132A51] hover:bg-[#0E203F] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Daxil ol
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('register')}
              className="w-full sm:w-auto h-12 px-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-semibold transition-colors cursor-pointer"
            >
              Qeydiyyatdan keç
            </button>
          </div>
          <p className="mt-5 text-xs text-slate-500">
            Hər istifadəçi eyni anda yalnız 1 aktiv elan paylaşa bilər. Şəkil
            yükləmək lazım deyil.
          </p>
        </div>
      </section>
    );
  }

  if (!emailVerified) {
    return (
      <section className="mx-auto max-w-xl py-6 sm:py-10 space-y-4">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#132A51]">
          Mənim elanım
        </h1>
        <EmailVerificationBanner onNotify={onNotify} />
      </section>
    );
  }

  if (loadingMyListing) {
    return (
      <section className="mx-auto max-w-2xl py-12 text-center text-sm text-slate-500">
        Elanınız yoxlanılır...
      </section>
    );
  }

  // Existing listing management dashboard
  if (myListing && !editing) {
    const daysLeft = getDaysRemaining(myListing.expiresAt.toMillis());
    const isExpired = daysLeft <= 0 && myListing.status === 'active';
    const isBlocked = myListing.status === 'blocked';

    return (
      <section className="mx-auto max-w-2xl space-y-5 py-2 sm:py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#132A51]">
              Mənim elanım
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Hər hesab eyni anda yalnız 1 elan saxlaya bilər.
            </p>
          </div>
          <button
            type="button"
            onClick={onViewFeed}
            className="text-sm font-semibold text-[#B87000] hover:text-[#8F5500] cursor-pointer"
          >
            Lentə qayıt
          </button>
        </div>

        {/* Status notice */}
        {isBlocked ? (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-sm text-rose-900">
              <p className="font-semibold">Elanınız avtomatik bloklanıb</p>
              <p className="mt-1 text-rose-800/90 leading-relaxed">
                Bu elan {myListing.reportCount} fərqli istifadəçi tərəfindən
                makler və ya spam kimi şikayət edildiyi üçün gizlədilib. Yeni
                elan yaratmaq üçün bu elanı silə bilərsiniz.
              </p>
            </div>
          </div>
        ) : isExpired ? (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
            <CalendarClock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-sm text-amber-950">
              <p className="font-semibold">30 günlük müddət bitib</p>
              <p className="mt-1 text-amber-900/90">
                Elanınız hazırda lentdə gizlidir. Yenidən görünməsi üçün 1
                kliklə müddəti uzadın.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-[#FFF6E6] border border-[#F29E16]/35 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="text-sm text-[#132A51]">
              <p className="font-semibold">Elanınız lentdə aktivdir</p>
              <p className="text-xs text-[#8F5500] mt-0.5 tabular-nums">
                Avtomatik gizlənməyə {daysLeft} gün qalıb
                {myListing.reportCount > 0
                  ? ` · Şikayət sayı: ${myListing.reportCount}/${LIMITS.AUTO_BLOCK_REPORTS}`
                  : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleRenew()}
              disabled={renewing}
              className="h-10 px-4 rounded-xl bg-[#132A51] hover:bg-[#0E203F] disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {renewing ? 'Uzadılır...' : '+30 gün uzat'}
            </button>
          </div>
        )}

        {/* Preview Card */}
        <article className="bg-white border border-[#132A51]/[0.08] rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#B87000]">
                {myListing.category === 'has_room'
                  ? 'Evim var, otaq yoldaşı axtarıram'
                  : 'Evim yoxdur, birlikdə ev axtarıram'}
              </p>
              <h2 className="font-display text-lg font-bold text-[#132A51] mt-1">
                {myListing.authorName}
              </h2>
            </div>
            <p className="font-mono text-lg font-semibold text-[#132A51] tabular-nums shrink-0">
              {myListing.budget} <span className="font-sans text-xs text-slate-500">AZN/ay</span>
            </p>
          </div>

          <p className="text-xs text-slate-600">
            <span className="font-semibold text-slate-800">{myListing.city}</span>
            {' · '}
            {myListing.area}
            {' · '}
            {myListing.gender === 'male' ? 'Kişi' : 'Qadın'}
            {myListing.university ? ` · ${myListing.university}` : ''}
          </p>

          <p className="text-sm text-slate-700 leading-relaxed">
            {myListing.description}
          </p>

          {myListing.traits.length > 0 && (
            <p className="text-xs text-slate-500">
              {myListing.traits.map((k) => TRAIT_LABELS[k] || k).join(' · ')}
            </p>
          )}

          <p className="text-xs text-slate-500">
            Əlaqə kanalı:{' '}
            <strong className="text-slate-800">
              {myListing.contactType === 'telegram' ? 'Telegram' : 'WhatsApp'}
            </strong>
          </p>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
            {!isBlocked && (
              <>
                <button
                  type="button"
                  onClick={() => void startEditing()}
                  disabled={loadingContact}
                  className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-[#132A51] hover:bg-[#0E203F] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                  {loadingContact ? 'Açılır...' : 'Redaktə et'}
                </button>
                {isExpired && (
                  <button
                    type="button"
                    onClick={() => void handleRenew()}
                    disabled={renewing}
                    className="flex-1 min-w-[140px] h-11 px-4 rounded-xl bg-[#F29E16] hover:bg-[#DB8B0D] disabled:opacity-60 text-[#132A51] text-sm font-bold cursor-pointer"
                  >
                    {renewing ? 'Uzadılır...' : 'Müddəti +30 gün uzat'}
                  </button>
                )}
              </>
            )}

            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-xl border border-slate-200 text-sm font-semibold text-rose-700 hover:bg-rose-50 hover:border-rose-200 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                Elanı sil
              </button>
            ) : (
              <div className="w-full mt-2 flex flex-wrap items-center justify-between gap-3 bg-rose-50 border border-rose-200 rounded-xl p-3">
                <span className="text-xs font-medium text-rose-900">
                  Elanı birdəfəlik silmək istəyirsiniz?
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="h-9 px-3 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Ləğv et
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete()}
                    disabled={deleting}
                    className="h-9 px-3.5 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                  >
                    {deleting ? 'Silinir...' : 'Bəli, sil'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </article>
      </section>
    );
  }

  // Create or Edit Form
  const cleanedPreview = sanitizeContactValue(
    form.contactType,
    form.contactValue,
  );
  const showLinkPreview = cleanedPreview.length >= 3;

  return (
    <section className="mx-auto max-w-2xl space-y-5 py-2 sm:py-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#132A51]">
            {editing ? 'Elanı redaktə et' : 'Yeni elan yarat'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Maklersiz, ödənişsiz və şəkilsiz. Elan 30 gün ərzində aktiv qalır.
          </p>
        </div>
        {editing && (
          <button
            type="button"
            onClick={() => {
              setEditing(false);
              setFormErrors({});
            }}
            className="text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            Ləğv et
          </button>
        )}
      </div>

      <form
        onSubmit={(e) => void handleSubmit(e)}
        noValidate
        className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 space-y-5"
      >
        {/* 1. Category choice (only 2 options) */}
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-slate-900">
            Elan kateqoriyası
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setForm({ ...form, category: 'has_room' })}
              className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                form.category === 'has_room'
                  ? 'border-[#132A51] bg-[#FFF6E6]/70'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <p className="text-sm font-bold text-[#132A51]">
                Evim var, otaq yoldaşı axtarıram
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Artıq evi tutmuşam, yanıma 1–2 nəfər axtarıram
              </p>
            </button>
            <button
              type="button"
              onClick={() => setForm({ ...form, category: 'seeking_room' })}
              className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                form.category === 'seeking_room'
                  ? 'border-[#132A51] bg-[#FFF6E6]/70'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <p className="text-sm font-bold text-[#132A51]">
                Evim yoxdur, birlikdə ev axtarıram
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Birlikdə kirayə evə çıxmağa yoldaş axtarıram
              </p>
            </button>
          </div>
        </fieldset>

        {/* Name & Gender */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700">
              Adınız (kartda görünəcək)
            </span>
            <input
              type="text"
              maxLength={LIMITS.AUTHOR_NAME_MAX}
              value={form.authorName}
              onChange={(e) => setForm({ ...form, authorName: e.target.value })}
              placeholder="Məs: Murad Əliyev"
              className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#132A51] focus:bg-white focus:border-[#132A51] outline-none"
            />
            {formErrors.authorName && (
              <p className="text-xs text-rose-600">{formErrors.authorName}</p>
            )}
          </label>

          <fieldset className="space-y-1.5">
            <legend className="text-xs font-semibold text-slate-700">Cins</legend>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setForm({ ...form, gender: 'male' })}
                className={`h-11 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                  form.gender === 'male'
                    ? 'border-[#132A51] bg-[#132A51] text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                }`}
              >
                Kişi
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, gender: 'female' })}
                className={`h-11 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                  form.gender === 'female'
                    ? 'border-[#132A51] bg-[#132A51] text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                }`}
              >
                Qadın
              </button>
            </div>
          </fieldset>
        </div>

        {/* City & Area / Metro */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700">Şəhər</span>
            <select
              value={form.city}
              onChange={(e) => {
                const nextCity = e.target.value as CityOption;
                setForm({
                  ...form,
                  city: nextCity,
                  area: nextCity === 'Bakı' ? BAKU_METROS[0] : '',
                });
              }}
              className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#132A51] focus:bg-white focus:border-[#132A51] outline-none"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          {form.city === 'Bakı' ? (
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">
                Metro / Ərazi
              </span>
              <select
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#132A51] focus:bg-white focus:border-[#132A51] outline-none"
              >
                {BAKU_METROS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              {formErrors.area && (
                <p className="text-xs text-rose-600">{formErrors.area}</p>
              )}
            </label>
          ) : (
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">
                Ərazi / Məhəllə
              </span>
              <input
                type="text"
                maxLength={LIMITS.AREA_MAX}
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                placeholder="Məs: Mərkəz, 12-ci mikrorayon"
                className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#132A51] focus:bg-white focus:border-[#132A51] outline-none"
              />
              {formErrors.area && (
                <p className="text-xs text-rose-600">{formErrors.area}</p>
              )}
            </label>
          )}
        </div>

        {/* Budget & University */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700">
              Aylıq büdcə (1 nəfər, AZN)
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={LIMITS.BUDGET_MIN}
              max={LIMITS.BUDGET_MAX}
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
              placeholder="Məs: 150"
              className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#132A51] tabular-nums focus:bg-white focus:border-[#132A51] outline-none"
            />
            {formErrors.budget && (
              <p className="text-xs text-rose-600">{formErrors.budget}</p>
            )}
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700">
              Universitet (istəyə bağlı)
            </span>
            <input
              type="text"
              list="az-universities"
              maxLength={LIMITS.UNIVERSITY_MAX}
              value={form.university}
              onChange={(e) => setForm({ ...form, university: e.target.value })}
              placeholder="Məs: BDU, ADNSU, UNEC..."
              className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#132A51] focus:bg-white focus:border-[#132A51] outline-none"
            />
            <datalist id="az-universities">
              {AZ_UNIVERSITIES.map((u) => (
                <option key={u} value={u} />
              ))}
            </datalist>
            {formErrors.university && (
              <p className="text-xs text-rose-600">{formErrors.university}</p>
            )}
          </label>
        </div>

        {/* Traits multi-select */}
        <fieldset className="space-y-2">
          <div className="flex items-center justify-between">
            <legend className="text-xs font-semibold text-slate-700">
              Xarakter və vərdiş teqləri
            </legend>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              {form.traits.length}/{LIMITS.TRAITS_MAX}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {TRAIT_OPTIONS.map((trait) => {
              const selected = form.traits.includes(trait.key);
              return (
                <button
                  key={trait.key}
                  type="button"
                  onClick={() => toggleTrait(trait.key)}
                  className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#F29E16] bg-[#FFF6E6] text-[#8F5500]'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                  }`}
                >
                  {selected && <Check className="w-3.5 h-3.5 text-[#D9880A]" />}
                  {trait.label}
                </button>
              );
            })}
          </div>
          {formErrors.traits && (
            <p className="text-xs text-rose-600">{formErrors.traits}</p>
          )}
        </fieldset>

        {/* Short Description */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="listing-description"
              className="text-xs font-semibold text-slate-700"
            >
              Qısa açıqlama
            </label>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {form.description.length}/{LIMITS.DESCRIPTION_MAX}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(form.category === 'has_room'
              ? [
                  {
                    label: 'Sakit otaq nümunəsi',
                    text: 'Təmiz və işıqlı mənzildir, sakit və məsuliyyətli 1 tələbə yoldaş axtarıram. Kommunal və internet xərcləri bərabər bölünür.',
                  },
                  {
                    label: 'Metroya yaxın',
                    text: 'Metrodan piyada 5 dəqiqəlik məsafədədir. Evdə siqaret çəkilmir, səliqəli və dərsinə diqqətli yoldaş axtarıram.',
                  },
                ]
              : [
                  {
                    label: 'Birlikdə ev axtarıram',
                    text: 'Təmizkar və sakit tələbəyəm. Metroya yaxın 2 otaqlı evə birlikdə çıxmaq üçün məsuliyyətli 1-2 yoldaş axtarıram.',
                  },
                  {
                    label: '1-ci kurs / yeni gələn',
                    text: 'Universitetə yaxın münasib qiymətli evə birlikdə köçmək istəyirəm. Siqaret çəkmirəm, gecələr sakit mühitə üstünlük verirəm.',
                  },
                ]
            ).map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    description: tpl.text.slice(0, LIMITS.DESCRIPTION_MAX),
                  })
                }
                className="h-7 px-2.5 rounded-lg bg-slate-100 hover:bg-[#FFF6E6] hover:text-[#8F5500] text-[11px] font-medium text-slate-600 transition-colors cursor-pointer"
              >
                + {tpl.label}
              </button>
            ))}
          </div>
          <textarea
            id="listing-description"
            rows={3}
            maxLength={LIMITS.DESCRIPTION_MAX}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Məs: Elmlərdə 2 otaqlı təmiz evdir, 1 sakit və məsuliyyətli tələbə yoldaş axtarıram. Kommunal bölünür."
            className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#132A51] placeholder:text-slate-400 focus:bg-white focus:border-[#132A51] outline-none resize-none leading-relaxed"
          />
          {formErrors.description && (
            <p className="text-xs text-rose-600">{formErrors.description}</p>
          )}
        </div>

        {/* Direct contact method */}
        <div className="space-y-3 pt-1">
          <fieldset className="space-y-1.5">
            <legend className="text-xs font-semibold text-slate-700">
              Birbaşa əlaqə vasitəsi
            </legend>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  setForm({ ...form, contactType: 'telegram', contactValue: '' })
                }
                className={`inline-flex items-center justify-center gap-2 h-11 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                  form.contactType === 'telegram'
                    ? 'border-[#132A51] bg-[#132A51] text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                }`}
              >
                <Send className="w-4 h-4" />
                Telegram
              </button>
              <button
                type="button"
                onClick={() =>
                  setForm({ ...form, contactType: 'whatsapp', contactValue: '' })
                }
                className={`inline-flex items-center justify-center gap-2 h-11 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                  form.contactType === 'whatsapp'
                    ? 'border-[#132A51] bg-[#132A51] text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                }`}
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </button>
            </div>
          </fieldset>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700">
              {form.contactType === 'telegram'
                ? 'Telegram istifadəçi adı'
                : 'WhatsApp nömrəsi'}
            </span>
            <input
              type="text"
              inputMode={form.contactType === 'whatsapp' ? 'tel' : 'text'}
              value={form.contactValue}
              onChange={(e) =>
                setForm({ ...form, contactValue: e.target.value })
              }
              placeholder={
                form.contactType === 'telegram'
                  ? 'Məs: @telebe_bdu'
                  : 'Məs: +994 50 123 45 67'
              }
              className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono text-[#132A51] placeholder:font-sans placeholder:text-slate-400 focus:bg-white focus:border-[#132A51] outline-none"
            />
            {showLinkPreview && (
              <p className="text-[11px] text-slate-500">
                Düymə bu ünvanı açacaq:{' '}
                <span className="font-mono text-[#B87000]">
                  {buildContactUrl(form.contactType, form.contactValue)}
                </span>
              </p>
            )}
            {formErrors.contactValue && (
              <p className="text-xs text-rose-600">{formErrors.contactValue}</p>
            )}
            <p className="text-[11px] text-slate-500">
              Məxfilik üçün əlaqə məlumatı yalnız daxil olmuş və təsdiqlənmiş
              tələbələrə göstərilir.
            </p>
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full h-12 rounded-xl bg-[#132A51] hover:bg-[#0E203F] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          {submitting
            ? 'Yadda saxlanılır...'
            : editing
              ? 'Dəyişiklikləri yadda saxla'
              : 'Elanı dərc et'}
        </button>
      </form>
    </section>
  );
}
