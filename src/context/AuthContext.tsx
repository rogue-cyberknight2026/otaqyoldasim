import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { syncUserProfile } from '../lib/listingsService';

export type AuthModalMode = 'login' | 'register' | 'reset';

interface AuthContextValue {
  user: User | null;
  emailVerified: boolean;
  authReady: boolean;
  signingIn: boolean;
  authError: string | null;
  authModalOpen: boolean;
  authModalMode: AuthModalMode;
  authModalNote: string | null;
  openAuthModal: (mode?: AuthModalMode, note?: string) => void;
  closeAuthModal: () => void;
  signInWithGoogle: () => Promise<User | null>;
  signInWithEmail: (email: string, password: string) => Promise<User | null>;
  registerWithEmail: (
    displayName: string,
    email: string,
    password: string,
  ) => Promise<{ user: User | null; verificationSent: boolean }>;
  sendPasswordReset: (email: string) => Promise<boolean>;
  resendVerificationEmail: () => Promise<boolean>;
  refreshUserVerification: () => Promise<boolean>;
  signOut: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';
  switch (code) {
    case 'auth/popup-closed-by-user':
      return '';
    case 'auth/popup-blocked':
      return 'Brauzer giriş pəncərəsini blokladı. Zəhmət olmasa pop-up icazəsini açıb yenidən yoxlayın.';
    case 'auth/operation-not-allowed':
      return 'E-poçt və şifrə ilə giriş hazırda Firebase Console-da aktiv edilməyib. Authentication → Sign-in method → Email/Password bölməsindən aktivləşdirin.';
    case 'auth/invalid-email':
      return 'Düzgün e-poçt ünvanı daxil edin (məs: ad@mail.ru).';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-poçt və ya şifrə yanlışdır. Yenidən yoxlayın.';
    case 'auth/email-already-in-use':
      return 'Bu e-poçt ünvanı artıq qeydiyyatdan keçib. "Daxil ol" bölməsindən girin.';
    case 'auth/weak-password':
      return 'Şifrə ən azı 6 simvoldan ibarət olmalıdır.';
    case 'auth/too-many-requests':
      return 'Çox sayda cəhd edildi. Bir az gözləyib yenidən yoxlayın.';
    case 'auth/network-request-failed':
      return 'İnternet bağlantısını yoxlayıb yenidən cəhd edin.';
    default:
      return 'Əməliyyat alınmadı. Zəhmət olmasa yenidən cəhd edin.';
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('login');
  const [authModalNote, setAuthModalNote] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setEmailVerified(Boolean(nextUser?.emailVerified));
      setAuthReady(true);
      if (nextUser && nextUser.emailVerified) {
        try {
          await syncUserProfile(nextUser);
        } catch (err) {
          console.error('Profil sinxronlaşdırılması xətası:', err);
        }
      }
    });
    return unsubscribe;
  }, []);

  const openAuthModal = useCallback(
    (mode: AuthModalMode = 'login', note?: string) => {
      setAuthError(null);
      setAuthModalMode(mode);
      setAuthModalNote(note || null);
      setAuthModalOpen(true);
    },
    [],
  );

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthError(null);
    setAuthModalNote(null);
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setSigningIn(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      setEmailVerified(Boolean(result.user.emailVerified));
      if (result.user.emailVerified) {
        await syncUserProfile(result.user);
      }
      setAuthModalOpen(false);
      setAuthModalNote(null);
      return result.user;
    } catch (err) {
      const msg = mapAuthError(err);
      setAuthError(msg || null);
      return null;
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<User | null> => {
      setSigningIn(true);
      setAuthError(null);
      try {
        const cred = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
        setEmailVerified(Boolean(cred.user.emailVerified));
        if (cred.user.emailVerified) {
          await syncUserProfile(cred.user);
        }
        setAuthModalOpen(false);
        setAuthModalNote(null);
        return cred.user;
      } catch (err) {
        setAuthError(mapAuthError(err));
        return null;
      } finally {
        setSigningIn(false);
      }
    },
    [],
  );

  const registerWithEmail = useCallback(
    async (
      displayName: string,
      email: string,
      password: string,
    ): Promise<{ user: User | null; verificationSent: boolean }> => {
      setSigningIn(true);
      setAuthError(null);
      try {
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
        const trimmedName = displayName.trim().slice(0, 60);
        if (trimmedName) {
          await updateProfile(cred.user, { displayName: trimmedName });
        }
        let verificationSent = false;
        try {
          await sendEmailVerification(cred.user);
          verificationSent = true;
        } catch {
          verificationSent = false;
        }
        setUser(auth.currentUser);
        setEmailVerified(Boolean(cred.user.emailVerified));
        setAuthModalOpen(false);
        setAuthModalNote(null);
        return { user: cred.user, verificationSent };
      } catch (err) {
        setAuthError(mapAuthError(err));
        return { user: null, verificationSent: false };
      } finally {
        setSigningIn(false);
      }
    },
    [],
  );

  const sendPasswordReset = useCallback(
    async (email: string): Promise<boolean> => {
      setSigningIn(true);
      setAuthError(null);
      try {
        await sendPasswordResetEmail(auth, email.trim());
        return true;
      } catch (err) {
        setAuthError(mapAuthError(err));
        return false;
      } finally {
        setSigningIn(false);
      }
    },
    [],
  );

  const resendVerificationEmail = useCallback(async (): Promise<boolean> => {
    const current = auth.currentUser;
    if (!current) return false;
    setAuthError(null);
    try {
      await sendEmailVerification(current);
      return true;
    } catch (err) {
      setAuthError(mapAuthError(err));
      return false;
    }
  }, []);

  const refreshUserVerification = useCallback(async (): Promise<boolean> => {
    const current = auth.currentUser;
    if (!current) return false;
    await current.reload();
    await current.getIdToken(true);
    const verified = Boolean(auth.currentUser?.emailVerified);
    setEmailVerified(verified);
    if (verified && auth.currentUser) {
      await syncUserProfile(auth.currentUser);
    }
    return verified;
  }, []);

  const signOut = useCallback(async () => {
    setAuthError(null);
    await firebaseSignOut(auth);
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        emailVerified,
        authReady,
        signingIn,
        authError,
        authModalOpen,
        authModalMode,
        authModalNote,
        openAuthModal,
        closeAuthModal,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        sendPasswordReset,
        resendVerificationEmail,
        refreshUserVerification,
        signOut,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth yalnız AuthProvider daxilində istifadə edilə bilər.');
  }
  return ctx;
}
