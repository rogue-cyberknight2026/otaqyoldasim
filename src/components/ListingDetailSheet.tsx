import {
  Bookmark,
  Clock,
  Flag,
  GraduationCap,
  MapPin,
  Share2,
  X,
} from 'lucide-react';
import { Listing, TRAIT_LABELS, TraitKey } from '../types';
import { getDaysRemaining, getInitials } from '../lib/validation';

interface ListingDetailSheetProps {
  listing: Listing | null;
  isOwn: boolean;
  isSaved: boolean;
  myTraits: TraitKey[];
  onClose: () => void;
  onToggleSave: (listing: Listing) => void;
  onShare: (listing: Listing) => void;
  onContact: (listing: Listing) => void;
  onReport: (listing: Listing) => void;
  onManageOwn: () => void;
}

export function ListingDetailSheet({
  listing,
  isOwn,
  isSaved,
  myTraits,
  onClose,
  onToggleSave,
  onShare,
  onContact,
  onReport,
  onManageOwn,
}: ListingDetailSheetProps) {
  if (!listing) return null;

  const hasRoom = listing.category === 'has_room';
  const daysLeft = getDaysRemaining(listing.expiresAt.toMillis());
  const genderLabel = listing.gender === 'male' ? 'Kişi' : 'Qadın';

  const sharedTraits =
    !isOwn && myTraits.length > 0
      ? listing.traits.filter((t) => myTraits.includes(t))
      : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-sheet-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[90dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 sm:p-7 pb-8 sm:pb-7 overflow-y-auto space-y-6">
          <div className="w-10 h-1 bg-neutral-200 rounded-full mx-auto -mt-2 sm:hidden" />

          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              {listing.authorPhotoURL ? (
                <img
                  src={listing.authorPhotoURL}
                  alt={listing.authorName}
                  referrerPolicy="no-referrer"
                  className="w-13 h-13 rounded-full object-cover border border-black/[0.06] shrink-0"
                />
              ) : (
                <div className="w-13 h-13 rounded-full bg-neutral-100 text-neutral-800 font-bold text-base flex items-center justify-center shrink-0">
                  {getInitials(listing.authorName)}
                </div>
              )}
              <div className="min-w-0">
                <p
                  className={`text-xs font-semibold ${
                    hasRoom ? 'text-[#B87000]' : 'text-slate-500'
                  }`}
                >
                  {hasRoom
                    ? 'Evim var, otaq yoldaşı axtarıram'
                    : 'Evim yoxdur, birlikdə ev axtarıram'}
                </p>
                <h2
                  id="detail-sheet-title"
                  className="font-display text-xl font-extrabold text-[#132A51] truncate mt-0.5"
                >
                  {listing.authorName}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Bağla"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Price & meta summary */}
          <div className="flex items-baseline justify-between gap-4 py-4 border-y border-black/[0.06]">
            <div>
              <p className="text-xs text-neutral-500">Aylıq büdcə (1 nəfər)</p>
              <p className="font-mono text-2xl font-semibold text-[#132A51] tabular-nums mt-0.5">
                {listing.budget} ₼
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-neutral-500">Cins · Əlaqə</p>
              <p className="text-sm font-semibold text-[#132A51] mt-1">
                {genderLabel} ·{' '}
                {listing.contactType === 'telegram' ? 'Telegram' : 'WhatsApp'}
              </p>
            </div>
          </div>

          {/* Location, University, Expiry */}
          <div className="space-y-2 text-sm text-neutral-700">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-neutral-400 shrink-0" />
              <span>
                <strong className="text-[#132A51]">{listing.city}</strong> ·{' '}
                {listing.area}
              </span>
            </div>
            {listing.university && (
              <div className="flex items-center gap-2.5">
                <GraduationCap className="w-4 h-4 text-neutral-400 shrink-0" />
                <span>{listing.university}</span>
              </div>
            )}
            <div className="flex items-center gap-2.5 text-xs text-neutral-500">
              <Clock className="w-4 h-4 text-neutral-400 shrink-0" />
              <span className="tabular-nums">
                Avtomatik gizlənməyə{' '}
                {daysLeft > 0 ? `${daysLeft} gün qalıb` : '1 gündən az qalıb'}
              </span>
            </div>
          </div>

          {sharedTraits.length > 0 && (
            <div className="bg-[#FFF6E6] border border-[#F29E16]/30 rounded-2xl px-4 py-3 text-xs text-[#132A51]">
              <p className="font-bold">
                Sizinlə {sharedTraits.length} ortaq vərdiş uyğun gəlir
              </p>
              <p className="mt-1 text-[#8F5500]">
                {sharedTraits.map((k) => TRAIT_LABELS[k] || k).join(' · ')}
              </p>
            </div>
          )}

          {/* Description */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold text-neutral-400">Açıqlama</h3>
            <p className="text-[15px] text-neutral-800 leading-relaxed whitespace-pre-line">
              {listing.description}
            </p>
          </div>

          {/* Traits */}
          {listing.traits.length > 0 && (
            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold text-neutral-400">
                Vərdişlər
              </h3>
              <p className="text-sm text-neutral-700 leading-relaxed">
                {listing.traits.map((k) => TRAIT_LABELS[k] || k).join(' · ')}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="space-y-2.5 pt-2">
            {isOwn ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onManageOwn();
                }}
                className="w-full h-12 rounded-full bg-[#132A51] hover:bg-[#0E203F] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Elanı idarə et
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onContact(listing);
                }}
                className="w-full h-12 rounded-full bg-[#132A51] hover:bg-[#0E203F] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {listing.contactType === 'telegram'
                  ? 'Telegram ilə əlaqə saxla'
                  : 'WhatsApp ilə əlaqə saxla'}
              </button>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleSave(listing)}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                  isSaved
                    ? 'border-[#F29E16] bg-[#FFF6E6] text-[#8F5500]'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:border-[#132A51]/30'
                }`}
              >
                <Bookmark
                  className="w-3.5 h-3.5"
                  fill={isSaved ? 'currentColor' : 'none'}
                />
                <span>{isSaved ? 'Seçilmişlərdədir' : 'Yadda saxla'}</span>
              </button>
              <button
                type="button"
                onClick={() => onShare(listing)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full border border-neutral-200 bg-white text-xs font-semibold text-neutral-700 hover:border-neutral-400 transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Paylaş</span>
              </button>
              {!isOwn && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onReport(listing);
                  }}
                  aria-label="Şikayət et"
                  className="inline-flex items-center justify-center h-10 w-10 rounded-full border border-neutral-200 bg-white text-neutral-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                >
                  <Flag className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
