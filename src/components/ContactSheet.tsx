import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, MessageCircle, Send, X } from 'lucide-react';
import { Listing, ListingContact } from '../types';
import { useAuth } from '../context/AuthContext';
import { fetchListingContact } from '../lib/listingsService';
import { buildContactUrl, formatContactDisplay } from '../lib/validation';
import { EmailVerificationBanner } from './EmailVerificationBanner';

interface ContactSheetProps {
  listing: Listing | null;
  onClose: () => void;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
}

export function ContactSheet({
  listing,
  onClose,
  onNotify,
}: ContactSheetProps) {
  const { user, emailVerified, openAuthModal } = useAuth();
  const [contact, setContact] = useState<ListingContact | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!listing || !user || !emailVerified) {
      setContact(null);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchListingContact(listing.ownerId)
      .then((data) => {
        if (cancelled) return;
        if (!data) {
          setError('Bu istifadəçinin əlaqə vasitəsi tapılmadı.');
        } else {
          setContact(data);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setError('Əlaqə vasitəsini yükləmək alınmadı.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [listing, user, emailVerified]);

  if (!listing) return null;

  const isTelegram = (contact?.contactType || listing.contactType) === 'telegram';
  const contactUrl = contact
    ? buildContactUrl(contact.contactType, contact.contactValue)
    : '#';
  const displayValue = contact
    ? formatContactDisplay(contact.contactType, contact.contactValue)
    : '';

  const handleCopy = async () => {
    if (!displayValue) return;
    try {
      await navigator.clipboard.writeText(displayValue);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard blocked
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-sheet-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-6 pb-8 sm:pb-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="contact-sheet-title"
              className="font-display text-lg font-bold text-[#132A51]"
            >
              {listing.authorName} ilə əlaqə
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {listing.city} · {listing.area} · {listing.budget} AZN/ay
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Bağla"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!user ? (
          <div className="mt-5 space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed">
              Tələbələrin əlaqə nömrələrini maklerlərdən və botlardan qorumaq
              üçün əlaqə vasitəsi yalnız daxil olmuş istifadəçilərə göstərilir.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                openAuthModal(
                  'login',
                  'Əlaqə vasitəsini görmək üçün e-poçt (mail.ru, gmail və s.) və ya Google ilə daxil olun.',
                );
              }}
              className="w-full h-12 rounded-xl bg-[#132A51] hover:bg-[#0E203F] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Daxil ol və ya qeydiyyatdan keç
            </button>
          </div>
        ) : !emailVerified ? (
          <div className="mt-5">
            <EmailVerificationBanner compact onNotify={onNotify} />
          </div>
        ) : loading ? (
          <div className="py-8 text-center text-sm text-slate-500">
            Əlaqə vasitəsi açılır...
          </div>
        ) : error ? (
          <p className="mt-5 text-sm text-rose-700 bg-rose-50 rounded-xl p-3">
            {error}
          </p>
        ) : contact ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-500">
                  {isTelegram ? 'Telegram' : 'WhatsApp'}
                </p>
                <p className="font-mono text-sm font-semibold text-slate-900 truncate mt-0.5">
                  {displayValue}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#D9880A]" />
                    Kopyalandı
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Kopyala
                  </>
                )}
              </button>
            </div>

            <a
              href={contactUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-12 rounded-xl bg-[#132A51] hover:bg-[#0E203F] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              {isTelegram ? (
                <Send className="w-4 h-4" />
              ) : (
                <MessageCircle className="w-4 h-4" />
              )}
              <span>
                {isTelegram ? 'Telegram-da yaz' : 'WhatsApp-da yaz'}
              </span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </a>

            <p className="text-xs text-slate-500 leading-relaxed">
              Təhlükəsizlik tövsiyəsi: Evi görmədən və müqavilə/şəxsiyyət
              təsdiqi olmadan heç kimə əvvəlcədən beh göndərməyin.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
