import { useState } from 'react';
import { MailCheck, RefreshCw, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface EmailVerificationBannerProps {
  compact?: boolean;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
}

export function EmailVerificationBanner({
  compact = false,
  onNotify,
}: EmailVerificationBannerProps) {
  const { user, resendVerificationEmail, refreshUserVerification, authError } =
    useAuth();
  const [sending, setSending] = useState(false);
  const [checking, setChecking] = useState(false);

  if (!user) return null;

  const handleResend = async () => {
    setSending(true);
    const ok = await resendVerificationEmail();
    setSending(false);
    if (ok) {
      onNotify(
        `Təsdiq linki ${user.email} ünvanına göndərildi (Spam qovluğunu da yoxlayın).`,
        'success',
      );
    }
  };

  const handleCheck = async () => {
    setChecking(true);
    try {
      const verified = await refreshUserVerification();
      if (verified) {
        onNotify('E-poçtunuz uğurla təsdiqləndi!', 'success');
      } else {
        onNotify(
          'Hələ təsdiqlənməyib. E-poçtunuzdakı linkə klikləyib yenidən yoxlayın.',
          'error',
        );
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <div
      className={`rounded-2xl bg-amber-50 border border-amber-200/90 ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      } space-y-3`}
    >
      <div className="flex items-start gap-3">
        <MailCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-amber-950">
            E-poçt təsdiqi gözlənilir
          </h3>
          <p className="mt-1 text-xs text-amber-900/90 leading-relaxed">
            Makler və saxta hesablardan qorunmaq üçün{' '}
            <strong className="break-all">{user.email}</strong> ünvanına
            göndərilən təsdiq linkinə klikləyin (bəzən <strong>Spam</strong>{' '}
            qovluğuna düşə bilər).
          </p>
        </div>
      </div>

      {authError && (
        <p className="text-xs text-rose-700 bg-rose-50 rounded-xl px-3 py-2">
          {authError}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handleCheck()}
          disabled={checking}
          className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-amber-800 hover:bg-amber-900 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
          <span>{checking ? 'Yoxlanılır...' : 'Təsdiqlədim, yoxla'}</span>
        </button>
        <button
          type="button"
          onClick={() => void handleResend()}
          disabled={sending}
          className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-white border border-amber-300 hover:bg-amber-100/60 disabled:opacity-60 text-amber-950 text-xs font-semibold cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{sending ? 'Göndərilir...' : 'Yenidən göndər'}</span>
        </button>
      </div>
    </div>
  );
}
