import {
  createUserWithEmailAndPassword,
  GithubAuthProvider,
  GoogleAuthProvider,
  OAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { clearDriveToken } from './googleDriveAuth';

export type SocialProviderId = 'microsoft.com' | 'apple.com' | 'github.com';

export async function signInWithGoogleAccount(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signInWithSocialProvider(providerId: SocialProviderId): Promise<User> {
  if (providerId === 'github.com') {
    const provider = new GithubAuthProvider();
    provider.setCustomParameters({ allow_signup: 'true' });
    const cred = await signInWithPopup(auth, provider);
    return cred.user;
  }
  const provider = new OAuthProvider(providerId);
  if (providerId === 'microsoft.com') {
    provider.setCustomParameters({ prompt: 'select_account' });
  }
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signInWithEmailPassword(email: string, password: string): Promise<User> {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
}

export async function registerWithEmailPassword(
  email: string,
  password: string,
  displayName: string
): Promise<User> {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (displayName.trim()) {
    await updateProfile(cred.user, { displayName: displayName.trim() });
  }
  try {
    await sendEmailVerification(cred.user);
  } catch (err) {
    console.warn('Could not send verification email automatically:', err);
  }
  return cred.user;
}

export async function resendVerificationEmail(): Promise<void> {
  if (!auth.currentUser) {
    throw new Error('Tidak ada akun aktif yang masuk.');
  }
  await sendEmailVerification(auth.currentUser);
}

export async function reloadCurrentFirebaseUser(): Promise<User | null> {
  if (!auth.currentUser) return null;
  await auth.currentUser.reload();
  return auth.currentUser;
}

export async function sendPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOutAll(): Promise<void> {
  clearDriveToken();
  await auth.signOut();
}

export function formatAuthError(err: unknown, isId: boolean): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/operation-not-allowed':
      return isId
        ? 'Metode login ini belum diaktifkan di Firebase Console (Authentication → Sign-in method). Saat ini login Google siap digunakan langsung.'
        : 'This sign-in provider is not yet enabled in Firebase Console (Authentication → Sign-in method). Google Sign-In is ready now.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return isId
        ? 'Email atau kata sandi tidak sesuai. Periksa kembali atau gunakan menu Daftar.'
        : 'Invalid email or password. Please check your credentials or register a new account.';
    case 'auth/email-already-in-use':
      return isId
        ? 'Email ini sudah terdaftar. Silakan masuk melalui tab Masuk.'
        : 'This email is already registered. Please sign in instead.';
    case 'auth/weak-password':
      return isId
        ? 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.'
        : 'Password is too weak. Use at least 6 characters.';
    case 'auth/invalid-email':
      return isId ? 'Format alamat email tidak valid.' : 'Please enter a valid email address.';
    case 'auth/popup-closed-by-user':
      return isId
        ? 'Jendela login ditutup sebelum selesai.'
        : 'Sign-in window was closed before completing.';
    case 'auth/popup-blocked':
      return isId
        ? 'Pop-up login diblokir browser. Izinkan pop-up untuk situs ini lalu coba lagi.'
        : 'Sign-in pop-up was blocked by your browser. Please allow pop-ups and try again.';
    case 'auth/account-exists-with-different-credential':
      return isId
        ? 'Email ini sudah terhubung dengan metode login lain. Gunakan akun/metode yang sama sebelumnya.'
        : 'An account already exists with this email using a different sign-in method.';
    case 'auth/too-many-requests':
      return isId
        ? 'Terlalu banyak percobaan. Tunggu sebentar lalu coba kembali.'
        : 'Too many attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return isId
        ? 'Koneksi jaringan bermasalah. Pastikan internet aktif lalu coba lagi.'
        : 'Network error. Please check your connection and try again.';
    default:
      return err instanceof Error && err.message
        ? err.message
        : isId
        ? 'Gagal memproses autentikasi. Silakan coba lagi.'
        : 'Authentication failed. Please try again.';
  }
}
