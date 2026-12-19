import { useEffect, useState } from 'react';
import { ShieldAlert, X } from 'lucide-react';
import { LIMITS, Listing, REPORT_REASONS, ReportReason } from '../types';
import { useAuth } from '../context/AuthContext';
import { hasUserReported, submitReportAtomic } from '../lib/listingsService';
import { EmailVerificationBanner } from './EmailVerificationBanner';

interface ReportSheetProps {
  listing: Listing | null;
  onClose: () => void;
  onReported: (listingId: string, blocked: boolean, reportCount: number) => void;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
}

export function ReportSheet({
  listing,
  onClose,
  onReported,
  onNotify,
}: ReportSheetProps) {
  const { user, emailVerified, openAuthModal } = useAuth();
  const [reason, setReason] = useState<ReportReason>('broker');
  const [note, setNote] = useState('');
  const [alreadyReported, setAlreadyReported] = useState(false);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!listing || !user || !emailVerified) {
      setAlreadyReported(false);
      setError(null);
      return;
    }
    setReason('broker');
    setNote('');
    setError(null);
    let cancelled = false;
    setChecking(true);
    hasUserReported(listing.ownerId, user.uid)
      .then((exists) => {
        if (!cancelled) setAlreadyReported(exists);
      })
      .catch(() => {
        if (!cancelled) setAlreadyReported(false);
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [listing, user, emailVerified]);

  if (!listing) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !emailVerified) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await submitReportAtomic({
        listingId: listing.ownerId,
        reporterId: user.uid,
        reason,
        note,
      });
      onReported(listing.ownerId, result.blocked, result.reportCount);
      onClose();
    } catch (err) {
      if (err instanceof Error && err.message === 'ALREADY_REPORTED') {
        setAlreadyReported(true);
      } else if (
        err instanceof Error &&
        err.message === 'LISTING_ALREADY_BLOCKED'
      ) {
        setError('Bu elan artıq şikayətlərə görə bloklanıb.');
      } else {
        setError('Şikayəti göndərmək alınmadı. Yenidən cəhd edin.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-sheet-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-6 pb-8 sm:pb-6 shadow-2xl max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
            <h2
              id="report-sheet-title"
              className="text-lg font-bold text-slate-900"
            >
              Elanı şikayət et
            </h2>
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

        <p className="mt-2 text-xs text-slate-600 leading-relaxed">
          Eyni elan <strong className="text-slate-800">{LIMITS.AUTO_BLOCK_REPORTS} fərqli tələbə</strong>{' '}
          tərəfindən şikayət edilərsə, sistem onu avtomatik bloklayır.
        </p>

        {!user ? (
          <div className="mt-5 space-y-4">
            <p className="text-sm text-slate-600">
              Saxta şikayətlərin qarşısını almaq üçün əvvəlcə hesabınıza daxil
              olun.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                openAuthModal(
                  'login',
                  'Şikayət göndərmək üçün e-poçt və ya Google ilə daxil olun.',
                );
              }}
              className="w-full h-12 rounded-xl bg-[#132A51] hover:bg-[#0E203F] text-white text-sm font-semibold cursor-pointer"
            >
              Daxil ol və ya qeydiyyatdan keç
            </button>
          </div>
        ) : !emailVerified ? (
          <div className="mt-5">
            <EmailVerificationBanner compact onNotify={onNotify} />
          </div>
        ) : checking ? (
          <p className="py-8 text-center text-sm text-slate-500">Yoxlanılır...</p>
        ) : alreadyReported ? (
          <div className="mt-5 space-y-4">
            <p className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-4 leading-relaxed">
              Siz artıq bu elanı şikayət etmisiniz. Hər istifadəçi eyni elana
              yalnız bir şikayət göndərə bilər.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full h-11 rounded-xl bg-[#132A51] hover:bg-[#0E203F] text-white text-sm font-semibold cursor-pointer"
            >
              Anladım
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
            <fieldset className="space-y-2">
              <legend className="text-xs font-semibold text-slate-700 mb-1.5">
                Şikayət səbəbi
              </legend>
              {REPORT_REASONS.map((item) => {
                const selected = reason === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setReason(item.key)}
                    className={`w-full text-left px-3.5 py-3 rounded-xl border transition-colors cursor-pointer ${
                      selected
                        ? 'border-rose-600 bg-rose-50/70'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <p
                      className={`text-sm font-semibold ${
                        selected ? 'text-rose-900' : 'text-slate-900'
                      }`}
                    >
                      {item.label}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{item.hint}</p>
                  </button>
                );
              })}
            </fieldset>

            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">
                  Əlavə qeyd (istəyə bağlı)
                </span>
                <span className="font-mono text-slate-400 tabular-nums">
                  {note.length}/{LIMITS.REPORT_NOTE_MAX}
                </span>
              </div>
              <textarea
                rows={2}
                maxLength={LIMITS.REPORT_NOTE_MAX}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Məs: Telefonla əlaqə saxladıqda makler olduğu məlum oldu..."
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-rose-500 outline-none resize-none"
              />
            </label>

            {error && (
              <p className="text-xs font-medium text-rose-700 bg-rose-50 rounded-xl px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {submitting ? 'Göndərilir...' : 'Şikayəti təsdiqlə'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
