import { useEffect, useState } from 'react';
import { Eye, EyeOff, Mail, X } from 'lucide-react';
import { AuthModalMode, useAuth } from '../context/AuthContext';
import { BrandLogo } from './BrandLogo';

interface AuthModalProps {
  onNotify: (message: string, tone?: 'success' | 'error') => void;
}

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.88-3c-1.07.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.1-6.7-4.93H1.3v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.32a7.2 7.2 0 0 1 0-4.64v-3.1H1.3a12 12 0 0 0 0 10.84l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.6 4.58 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.3 6.58l4 3.1c.94-2.83 3.58-4.93 6.7-4.93Z"
      />
    </svg>
  );
}

export function AuthModal({ onNotify }: AuthModalProps) {
  const {
    authModalOpen,
    authModalMode,
    authModalNote,
    signingIn,
    authError,
    closeAuthModal,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    sendPasswordReset,
    clearAuthError,
  } = useAuth();

  const [mode, setMode] = useState<AuthModalMode>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    if (authModalOpen) {
      setMode(authModalMode);
      setLocalError(null);
      setResetSent(false);
      setPassword('');
    }
  }, [authModalOpen, authModalMode]);

  if (!authModalOpen) return null;

  const switchMode = (next: AuthModalMode) => {
    setMode(next);
    setLocalError(null);
    setResetSent(false);
    clearAuthError();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setLocalError('Düzgün e-poçt ünvanı daxil edin (məs: ad@mail.ru).');
      return;
    }

    if (mode === 'reset') {
      const ok = await sendPasswordReset(trimmedEmail);
      if (ok) {
        setResetSent(true);
      }
      return;
    }

    if (password.length < 6) {
      setLocalError('Şifrə ən azı 6 simvoldan ibarət olmalıdır.');
      return;
    }

    if (mode === 'register') {
      if (displayName.trim().length < 2) {
        setLocalError('Ad və soyadınızı qeyd edin (ən azı 2 hərf).');
        return;
      }
      const res = await registerWithEmail(displayName, trimmedEmail, password);
      if (res.user) {
        onNotify(
          res.verificationSent
            ? 'Qeydiyyat tamamlandı! E-poçt qutunuza (Spam daxil) təsdiq linki göndərildi.'
            : 'Qeydiyyat tamamlandı! Elan paylaşmaq üçün e-poçtunuzu təsdiqləyin.',
          'success',
        );
      }
    } else {
      const u = await signInWithEmail(trimmedEmail, password);
      if (u) {
        onNotify('Xoş gəlmisiniz! Hesabınıza daxil oldunuz.', 'success');
      }
    }
  };

  const errorMessage = localError || authError;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs"
      onClick={closeAuthModal}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-6 pb-8 sm:pb-6 shadow-2xl max-h-[92dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <BrandLogo variant="horizontal" size="sm" className="mb-3" />
            <h2
              id="auth-modal-title"
              className="font-display text-xl font-bold tracking-tight text-[#132A51]"
            >
              {mode === 'login'
                ? 'Hesaba daxil ol'
                : mode === 'register'
                  ? 'Yeni hesab yarat'
                  : 'Şifrəni yenilə'}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              mail.ru, inbox.ru, yandex, gmail və ya Google ilə giriş
            </p>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Bağla"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:text-[#132A51] hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {authModalNote && (
          <p className="mt-3 text-xs text-[#132A51] bg-[#FFF6E6] border border-[#F29E16]/35 rounded-xl px-3.5 py-2.5 leading-relaxed">
            {authModalNote}
          </p>
        )}

        {/* Tabs */}
        {mode !== 'reset' && (
          <div className="mt-4 grid grid-cols-2 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`h-10 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-[#132A51] shadow-xs'
                  : 'text-slate-600 hover:text-[#132A51]'
              }`}
            >
              Daxil ol
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`h-10 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-[#132A51] shadow-xs'
                  : 'text-slate-600 hover:text-[#132A51]'
              }`}
            >
              Qeydiyyat
            </button>
          </div>
        )}

        {/* Google 1-click button */}
        {mode !== 'reset' && (
          <>
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void signInWithGoogle()}
              className="mt-4 w-full h-12 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60 text-slate-900 text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
            >
              <GoogleIcon />
              <span>Google ilə davam et</span>
            </button>

            <div className="my-4 flex items-center gap-3 text-[11px] font-medium text-slate-400">
              <div className="h-px flex-1 bg-slate-200" />
              <span>və ya e-poçt ünvanı ilə</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>
          </>
        )}

        {resetSent ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl bg-[#FFF6E6] border border-[#F29E16]/35 p-4 text-sm text-[#132A51] leading-relaxed">
              Şifrə yeniləmə linki <strong>{email.trim()}</strong> ünvanına
              göndərildi. Zəhmət olmasa gələnlər qutusunu və ya Spam qovluğunu
              yoxlayın.
            </div>
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="w-full h-11 rounded-xl bg-[#132A51] hover:bg-[#0E203F] text-white text-sm font-semibold cursor-pointer"
            >
              Giriş səhifəsinə qayıt
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-3.5 mt-2">
            {mode === 'register' && (
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700">
                  Ad və Soyad
                </span>
                <input
                  type="text"
                  autoComplete="name"
                  maxLength={60}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Məs: Aysel Məmmədova"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#132A51] placeholder:text-slate-400 focus:bg-white focus:border-[#132A51] outline-none"
                />
              </label>
            )}

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">
                E-poçt ünvanı
              </span>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ad@mail.ru və ya ad@gmail.com"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#132A51] placeholder:text-slate-400 focus:bg-white focus:border-[#132A51] outline-none"
                />
              </div>
            </label>

            {mode !== 'reset' && (
              <label className="block space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Şifrə
                  </span>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => switchMode('reset')}
                      className="text-xs font-semibold text-[#B87000] hover:text-[#8F5500] cursor-pointer"
                    >
                      Şifrəni unutdum?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={
                      mode === 'register' ? 'new-password' : 'current-password'
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Ən azı 6 simvol"
                    className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#132A51] placeholder:text-slate-400 focus:bg-white focus:border-[#132A51] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Şifrəni gizlət' : 'Şifrəni göstər'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-[#132A51] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </label>
            )}

            {errorMessage && (
              <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200/70 rounded-xl px-3.5 py-2.5 leading-relaxed">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="w-full h-12 rounded-xl bg-[#132A51] hover:bg-[#0E203F] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {signingIn
                ? 'Gözləyin...'
                : mode === 'login'
                  ? 'Daxil ol'
                  : mode === 'register'
                    ? 'Qeydiyyatdan keç'
                    : 'Yeniləmə linki göndər'}
            </button>

            {mode === 'reset' && (
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="w-full h-10 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Girişə qayıt
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
