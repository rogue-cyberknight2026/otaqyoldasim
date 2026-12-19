import { Bookmark, Flag, Share2 } from 'lucide-react';
import { Listing, TRAIT_LABELS, TraitKey } from '../types';
import { getDaysRemaining, getInitials } from '../lib/validation';

interface ListingCardProps {
  listing: Listing;
  isOwn: boolean;
  isSaved: boolean;
  myTraits: TraitKey[];
  onOpenDetail: (listing: Listing) => void;
  onToggleSave: (listing: Listing) => void;
  onShare: (listing: Listing) => void;
  onContact: (listing: Listing) => void;
  onReport: (listing: Listing) => void;
  onManageOwn: () => void;
}

export function ListingCard({
  listing,
  isOwn,
  isSaved,
  myTraits,
  onOpenDetail,
  onToggleSave,
  onShare,
  onContact,
  onReport,
  onManageOwn,
}: ListingCardProps) {
  const daysLeft = getDaysRemaining(listing.expiresAt.toMillis());
  const genderLabel = listing.gender === 'male' ? 'Kişi' : 'Qadın';
  const hasRoom = listing.category === 'has_room';
  const sharedCount =
    !isOwn && myTraits.length > 0
      ? listing.traits.filter((t) => myTraits.includes(t)).length
      : 0;

  return (
    <article className="group flex flex-col h-full bg-white border border-[#132A51]/[0.08] rounded-2xl p-5 sm:p-6 transition-all duration-200 hover:border-[#132A51]/20 hover:shadow-[0_12px_32px_rgba(19,42,81,0.06)]">
      <button
        type="button"
        onClick={() => onOpenDetail(listing)}
        className="text-left flex flex-col flex-1 cursor-pointer focus-visible:rounded-lg"
      >
        <div className="flex items-start justify-between gap-4 w-full">
          <div className="flex items-center gap-3 min-w-0">
            {listing.authorPhotoURL ? (
              <img
                src={listing.authorPhotoURL}
                alt={listing.authorName}
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-full object-cover border border-[#132A51]/10 shrink-0"
              />
            ) : (
              <div
                className={`w-11 h-11 rounded-full font-bold text-sm flex items-center justify-center shrink-0 ${
                  hasRoom
                    ? 'bg-[#FFF6E6] text-[#8F5500] border border-[#F29E16]/30'
                    : 'bg-[#132A51]/[0.06] text-[#132A51] border border-[#132A51]/10'
                }`}
              >
                {getInitials(listing.authorName)}
              </div>
            )}
            <div className="min-w-0">
              <h3 className="text-[15px] font-bold text-[#132A51] truncate">
                {listing.authorName}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                <span
                  className={
                    hasRoom
                      ? 'text-[#B87000] font-semibold'
                      : 'text-[#132A51] font-semibold'
                  }
                >
                  {hasRoom ? 'Evi var' : 'Ev axtarır'}
                </span>
                {' · '}
                {genderLabel}
                {isOwn ? ' · Sizin elan' : ''}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <p className="font-mono text-lg font-semibold text-[#132A51] tabular-nums leading-none">
              {listing.budget} ₼
            </p>
            <p className="text-[11px] text-slate-400 mt-1">ay / nəfər</p>
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-600 truncate">
          <span className="font-semibold text-[#132A51]">{listing.city}</span>
          {' · '}
          {listing.area}
          {listing.university ? ` · ${listing.university}` : ''}
        </p>

        <p className="mt-3 text-[14px] text-slate-700 leading-relaxed flex-1 line-clamp-3">
          {listing.description}
        </p>

        <div className="mt-4 space-y-1 text-xs text-slate-400">
          {listing.traits.length > 0 && (
            <p className="text-slate-500 line-clamp-1">
              {listing.traits.map((k) => TRAIT_LABELS[k] || k).join(' · ')}
            </p>
          )}
          <p className="tabular-nums">
            {daysLeft > 0 ? `${daysLeft} gün aktivdir` : 'Bu gün yenilənməlidir'}
            {sharedCount > 0 && (
              <span className="text-[#B87000] font-semibold">
                {' · '}
                {sharedCount} ortaq vərdiş
              </span>
            )}
          </p>
        </div>
      </button>

      <div className="mt-5 pt-4 border-t border-[#132A51]/[0.06] flex items-center justify-between gap-2">
        {isOwn ? (
          <button
            type="button"
            onClick={onManageOwn}
            className="flex-1 h-10 rounded-full bg-[#132A51] hover:bg-[#0E203F] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            Elanı idarə et
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onContact(listing)}
            className="flex-1 h-10 rounded-full bg-[#132A51] hover:bg-[#0E203F] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            Əlaqə saxla
          </button>
        )}

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => onToggleSave(listing)}
            aria-label={
              isSaved ? 'Seçilmişlərdən çıxar' : 'Seçilmişlərə əlavə et'
            }
            className={`inline-flex items-center justify-center h-9 w-9 rounded-full transition-colors cursor-pointer ${
              isSaved
                ? 'text-[#F29E16] bg-[#FFF6E6]'
                : 'text-slate-400 hover:text-[#132A51] hover:bg-slate-100'
            }`}
          >
            <Bookmark
              className="w-4 h-4"
              fill={isSaved ? 'currentColor' : 'none'}
            />
          </button>
          <button
            type="button"
            onClick={() => onShare(listing)}
            aria-label="Elanı paylaş"
            className="inline-flex items-center justify-center h-9 w-9 rounded-full text-slate-400 hover:text-[#132A51] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
          </button>
          {!isOwn && (
            <button
              type="button"
              onClick={() => onReport(listing)}
              aria-label="Şikayət et"
              className="inline-flex items-center justify-center h-9 w-9 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
