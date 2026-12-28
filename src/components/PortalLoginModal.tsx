import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Factory,
  Loader2,
  ShieldCheck,
  ShoppingBag,
  X,
} from 'lucide-react';
import type { PortalAudience, PortalUser, UserRole } from '../types/domain';
import { ROLE_PROFILES } from '../utils/workflowRules';
import { ComoviaHeaderBrand } from './BrandMark';
import { useLanguage } from '../i18n/LanguageContext';
import {
  formatAuthError,
  registerWithEmailPassword,
  sendPasswordReset,
  signInWithEmailPassword,
  signInWithGoogleAccount,
  signInWithSocialProvider,
  type SocialProviderId,
} from '../services/multiAuth';

interface Props {
  open: boolean;
  initialAudience?: PortalAudience;
  onClose: () => void;
  onSignIn: (user: PortalUser) => void;
}

type AuthMode = 'login' | 'register';

const GoogleMark = () => (
  <svg viewBox="0 0 48 48" className="h-4 w-4 shrink-0" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
  </svg>
);

const MicrosoftMark = () => (
  <svg viewBox="0 0 21 21" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
    <rect x="1" y="1" width="9" height="9" fill="#F25022" />
    <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
    <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
    <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
  </svg>
);

const AppleMark = () => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true">
    <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
  </svg>
);

const GithubMark = () => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true">
    <path d="M12 .5C5.648.5.5 5.648.5 12c0 5.084 3.292 9.395 7.868 10.916.575.106.785-.25.785-.556 0-.274-.01-1.001-.015-1.964-3.2.695-3.875-1.542-3.875-1.542-.523-1.329-1.277-1.682-1.277-1.682-1.044-.714.079-.7.079-.7 1.154.081 1.761 1.185 1.761 1.185 1.026 1.758 2.692 1.25 3.347.956.104-.743.402-1.25.73-1.538-2.555-.29-5.242-1.278-5.242-5.687 0-1.256.449-2.283 1.185-3.088-.119-.29-.513-1.46.112-3.044 0 0 .966-.309 3.164 1.18a11.02 11.02 0 0 1 2.88-.387c.977.004 1.962.132 2.88.387 2.196-1.489 3.16-1.18 3.16-1.18.627 1.584.233 2.754.114 3.044.738.805 1.184 1.832 1.184 3.088 0 4.42-2.691 5.394-5.255 5.679.413.356.781 1.057.781 2.13 0 1.538-.014 2.778-.014 3.156 0 .309.208.668.791.555C20.211 21.391 23.5 17.082 23.5 12 23.5 5.648 18.352.5 12 .5z" />
  </svg>
);

export const PortalLoginModal: React.FC<Props> = ({
  open,
  initialAudience = 'customer',
  onClose,
  onSignIn,
}) => {
  const { activeLanguage } = useLanguage();
  const isId = activeLanguage.baseCode === 'id';

  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [audience, setAudience] = useState<PortalAudience>(initialAudience);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [internalRole, setInternalRole] = useState<UserRole>('managing_director');
  const [busyProvider, setBusyProvider] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    setAudience(initialAudience);
    setError('');
    setInfo('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  }, [initialAudience, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const audienceMeta: Record<
    PortalAudience,
    { label: string; subtitle: string; icon: React.ReactNode }
  > = {
    customer: {
      label: isId ? 'Pelanggan' : 'Customer',
      subtitle: isId
        ? 'Pembeli B2B & B2C: pantau pesanan, RFQ, dan notifikasi stok.'
        : 'B2B & B2C buyers: track orders, RFQs, and restock alerts.',
      icon: <ShoppingBag className="h-3.5 w-3.5" />,
    },
    external: {
      label: isId ? 'Eksternal' : 'Partner',
      subtitle: isId
        ? 'Supplier, logistik & mitra: kelola profil dan kirim katalog.'
        : 'Suppliers, logistics & partners: manage profiles and catalogs.',
      icon: <Factory className="h-3.5 w-3.5" />,
    },
    internal: {
      label: 'Internal',
      subtitle: isId
        ? 'Tim PT. Tunas Bertumbuh Group: akses penuh workspace.'
        : 'PT. Tunas Bertumbuh Group team: full workspace access.',
      icon: <ShieldCheck className="h-3.5 w-3.5" />,
    },
  };

  const finishFirebaseSignIn = (
    fbUser: { uid: string; displayName: string | null; email: string | null; photoURL: string | null },
    authModeVal: PortalUser['authMode'],
    providerLabel: string
  ) => {
    const portalUser: PortalUser = {
      id: fbUser.uid,
      audience,
      name:
        name.trim() ||
        fbUser.displayName ||
        (fbUser.email ? fbUser.email.split('@')[0] : 'COMOVIA User'),
      email: fbUser.email || email.trim(),
      phone: phone.trim(),
      companyName:
        companyName.trim() ||
        (audience === 'internal' ? 'PT. Tunas Bertumbuh Group' : 'Connected Account'),
      internalRole: audience === 'internal' ? internalRole : undefined,
      signedInAt: new Date().toISOString(),
      authMode: authModeVal,
      providerLabel,
      photoURL: fbUser.photoURL || undefined,
    };
    setPassword('');
    setConfirmPassword('');
    onSignIn(portalUser);
    onClose();
  };

  const handleGoogleSignIn = async () => {
    setBusyProvider('google');
    setError('');
    setInfo('');
    try {
      const fbUser = await signInWithGoogleAccount();
      finishFirebaseSignIn(fbUser, 'firebase_google', 'Google');
    } catch (err) {
      setError(formatAuthError(err, isId));
    } finally {
      setBusyProvider(null);
    }
  };

  const handleSocialSignIn = async (providerId: SocialProviderId, label: string) => {
    setBusyProvider(providerId);
    setError('');
    setInfo('');
    try {
      const fbUser = await signInWithSocialProvider(providerId);
      finishFirebaseSignIn(fbUser, 'firebase_oauth', label);
    } catch (err) {
      setError(formatAuthError(err, isId));
    } finally {
      setBusyProvider(null);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    const cleanEmail = email.trim();
    const cleanName = name.trim();

    if (!cleanEmail.includes('@')) {
      setError(isId ? 'Mohon masukkan alamat email yang valid.' : 'Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError(
        isId ? 'Kata sandi minimal 6 karakter.' : 'Password must be at least 6 characters.'
      );
      return;
    }
    if (authMode === 'register') {
      if (!cleanName) {
        setError(isId ? 'Mohon isi nama lengkap Anda.' : 'Please enter your full name.');
        return;
      }
      if (password !== confirmPassword) {
        setError(
          isId
            ? 'Konfirmasi kata sandi tidak sama.'
            : 'Password confirmation does not match.'
        );
        return;
      }
    }

    setBusyProvider('email');
    try {
      const fbUser =
        authMode === 'register'
          ? await registerWithEmailPassword(cleanEmail, password, cleanName)
          : await signInWithEmailPassword(cleanEmail, password);
      finishFirebaseSignIn(fbUser, 'firebase_email', 'Email');
    } catch (err) {
      setError(formatAuthError(err, isId));
    } finally {
      setBusyProvider(null);
    }
  };

  const handleResetPassword = async () => {
    setError('');
    setInfo('');
    if (!email.trim().includes('@')) {
      setError(
        isId
          ? 'Masukkan email Anda terlebih dahulu untuk mengirim link reset kata sandi.'
          : 'Enter your email first to receive a password reset link.'
      );
      return;
    }
    setBusyProvider('reset');
    try {
      await sendPasswordReset(email);
      setInfo(
        isId
          ? 'Link reset kata sandi telah dikirim ke email Anda.'
          : 'Password reset link has been sent to your email.'
      );
    } catch (err) {
      setError(formatAuthError(err, isId));
    } finally {
      setBusyProvider(null);
    }
  };

  const handleDemoSession = () => {
    if (audience === 'internal') {
      setError(
        isId
          ? 'Akses workspace internal mewajibkan login akun Firebase resmi terverifikasi.'
          : 'Internal workspace access requires verified Firebase authentication.'
      );
      return;
    }
    const demoUser: PortalUser =
      audience === 'customer'
        ? {
            id: `USR-CUST-DEMO-${Date.now().toString(36).toUpperCase()}`,
            audience: 'customer',
            name: name.trim() || 'Budi Santoso',
            email: email.trim() || 'budi.santoso@buyer-demo.id',
            phone: phone.trim() || '+6281234567890',
            companyName: companyName.trim() || 'Nusantara Cafe Group (Demo)',
            signedInAt: new Date().toISOString(),
            authMode: 'local_demo_session',
            providerLabel: isId ? 'Demo Lokal' : 'Local Demo',
          }
        : {
            id: `USR-EXT-DEMO-${Date.now().toString(36).toUpperCase()}`,
            audience: 'external',
            name: name.trim() || 'Pak Slamet Riyadi',
            email: email.trim() || 'mitra.muria@supplier-demo.id',
            phone: phone.trim() || '+6281234567001',
            companyName: companyName.trim() || 'Koperasi Tani Muria Jaya (Demo)',
            signedInAt: new Date().toISOString(),
            authMode: 'local_demo_session',
            providerLabel: isId ? 'Demo Lokal' : 'Local Demo',
          };
    onSignIn(demoUser);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#070C16]/75 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="portal-login-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[95dvh] overflow-y-auto rounded-t-md sm:rounded-sm border border-[#0E1525]/15 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#0E1525]/10 bg-white px-5 py-2.5 sm:px-6">
          <ComoviaHeaderBrand showSubtitle={false} />
          <button
            type="button"
            onClick={onClose}
            aria-label={isId ? 'Tutup jendela login' : 'Close sign-in modal'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-[#475569] hover:bg-[#F5F6F8] hover:text-[#0E1525]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="portal-login-title"
                className="font-display text-2xl sm:text-[26px] leading-tight font-semibold text-[#0B1220]"
              >
                {authMode === 'login'
                  ? isId
                    ? 'Masuk Akun COMOVIA®'
                    : 'Sign In to COMOVIA®'
                  : isId
                  ? 'Daftar Akun Baru'
                  : 'Create New Account'}
              </h2>
              <p className="mt-0.5 text-xs text-[#475569]">
                {isId
                  ? 'Multi-perangkat & multi-akun (Google, Microsoft, Apple, GitHub, Email).'
                  : 'Multi-device & multi-account (Google, Microsoft, Apple, GitHub, Email).'}
              </p>
            </div>

            {/* Login / Register Toggle */}
            <div className="grid w-full grid-cols-2 shrink-0 rounded-sm border border-[#0E1525]/15 bg-[#F5F6F8] p-0.5 text-xs font-semibold sm:inline-flex sm:w-auto">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setError('');
                  setInfo('');
                }}
                className={`min-h-[34px] rounded-sm px-3 py-1.5 transition-colors ${
                  authMode === 'login' ? 'bg-white text-[#0B1220] shadow-xs' : 'text-[#64748B]'
                }`}
              >
                {isId ? 'Masuk' : 'Sign In'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setError('');
                  setInfo('');
                }}
                className={`min-h-[34px] rounded-sm px-3 py-1.5 transition-colors ${
                  authMode === 'register' ? 'bg-white text-[#0B1220] shadow-xs' : 'text-[#64748B]'
                }`}
              >
                {isId ? 'Daftar' : 'Register'}
              </button>
            </div>
          </div>

          {/* 3-Audience Switcher */}
          <div
            className="grid grid-cols-3 gap-1 rounded-sm bg-[#F5F6F8] p-1"
            role="tablist"
            aria-label={isId ? 'Pilih tipe akun' : 'Select account type'}
          >
            {(['customer', 'external', 'internal'] as PortalAudience[]).map((aud) => {
              const active = audience === aud;
              return (
                <button
                  key={aud}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setAudience(aud);
                    setError('');
                  }}
                  className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-sm px-2 py-1.5 text-[11px] sm:text-xs font-semibold transition-colors ${
                    active ? 'bg-[#0B1220] text-[#F8F8F6]' : 'text-[#475569] hover:text-[#0B1220]'
                  }`}
                >
                  {audienceMeta[aud].icon}
                  <span>{audienceMeta[aud].label}</span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-[#475569]">{audienceMeta[audience].subtitle}</p>

          {/* Multi-Account Social Sign-In */}
          <div className="space-y-2">
            <button
              type="button"
              disabled={busyProvider !== null}
              onClick={() => void handleGoogleSignIn()}
              className="flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-sm border border-[#747775]/50 bg-white px-4 py-2.5 text-xs font-semibold text-[#1F1F1F] shadow-xs transition hover:bg-[#F7F8F8] disabled:opacity-60"
            >
              {busyProvider === 'google' ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#4285F4]" />
              ) : (
                <GoogleMark />
              )}
              <span>
                {authMode === 'login'
                  ? isId
                    ? 'Masuk dengan Google (Pilih Akun)'
                    : 'Continue with Google (Choose Account)'
                  : isId
                  ? 'Daftar cepat dengan Google'
                  : 'Sign up with Google'}
              </span>
            </button>

            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['microsoft.com', 'Microsoft', <MicrosoftMark key="ms" />],
                  ['apple.com', 'Apple', <AppleMark key="ap" />],
                  ['github.com', 'GitHub', <GithubMark key="gh" />],
                ] as Array<[SocialProviderId, string, React.ReactNode]>
              ).map(([id, label, icon]) => (
                <button
                  key={id}
                  type="button"
                  disabled={busyProvider !== null}
                  onClick={() => void handleSocialSignIn(id, label)}
                  className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-sm border border-[#0E1525]/15 bg-[#FAF9F6] px-2 py-2 text-[11px] font-semibold text-[#0B1220] transition hover:border-[#0E1525]/35 hover:bg-white disabled:opacity-60"
                >
                  {busyProvider === id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : icon}
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-[#94A3B8]">
            <span className="h-px flex-1 bg-[#0E1525]/10" />
            <span className="shrink-0 whitespace-nowrap">
              {isId ? 'atau dengan Email & Kata Sandi' : 'or with Email & Password'}
            </span>
            <span className="h-px flex-1 bg-[#0E1525]/10" />
          </div>

          {/* Email & Password Form */}
          <form onSubmit={(e) => void handleEmailSubmit(e)} className="space-y-2.5">
            {authMode === 'register' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="portal-name" className="block text-xs font-medium text-[#0E1525]">
                    {isId ? 'Nama Lengkap *' : 'Full Name *'}
                  </label>
                  <input
                    id="portal-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isId ? 'Nama lengkap Anda' : 'Your full name'}
                    className="mt-1 min-h-[40px] w-full rounded-sm border border-[#0E1525]/20 bg-white px-3 py-2 text-xs text-[#0E1525] focus:border-[#7A1F33] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="portal-phone" className="block text-xs font-medium text-[#0E1525]">
                    {isId ? 'WhatsApp / Telepon' : 'Phone / WhatsApp'}
                  </label>
                  <input
                    id="portal-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+62 812..."
                    className="mt-1 min-h-[40px] w-full rounded-sm border border-[#0E1525]/20 bg-white px-3 py-2 text-xs text-[#0E1525] focus:border-[#7A1F33] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="portal-email" className="block text-xs font-medium text-[#0E1525]">
                {isId ? 'Alamat Email *' : 'Email Address *'}
              </label>
              <input
                id="portal-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@perusahaan.com"
                className="mt-1 min-h-[40px] w-full rounded-sm border border-[#0E1525]/20 bg-white px-3 py-2 text-xs text-[#0E1525] focus:border-[#7A1F33] focus:outline-none"
              />
            </div>

            {/* Password fields — UNSHOW by default with Show/Hide widget */}
            <div className={authMode === 'register' ? 'grid grid-cols-1 gap-2.5 sm:grid-cols-2' : ''}>
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="portal-password" className="block text-xs font-medium text-[#0E1525]">
                    {isId ? 'Kata Sandi *' : 'Password *'}
                  </label>
                  {authMode === 'login' && (
                    <button
                      type="button"
                      disabled={busyProvider !== null}
                      onClick={() => void handleResetPassword()}
                      className="text-[11px] font-medium text-[#7A1F33] hover:underline"
                    >
                      {isId ? 'Lupa kata sandi?' : 'Forgot password?'}
                    </button>
                  )}
                </div>
                <div className="relative mt-1">
                  <input
                    id="portal-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isId ? 'Minimal 6 karakter' : 'At least 6 characters'}
                    className="min-h-[40px] w-full rounded-sm border border-[#0E1525]/20 bg-white pl-3 pr-11 py-2 text-xs text-[#0E1525] focus:border-[#7A1F33] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword
                        ? isId
                          ? 'Sembunyikan kata sandi'
                          : 'Hide password'
                        : isId
                        ? 'Tampilkan kata sandi'
                        : 'Show password'
                    }
                    aria-pressed={showPassword}
                    className="absolute right-0 top-0 flex h-full w-10 items-center justify-center text-[#64748B] hover:text-[#0B1220]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {authMode === 'register' && (
                <div>
                  <label
                    htmlFor="portal-confirm-password"
                    className="block text-xs font-medium text-[#0E1525]"
                  >
                    {isId ? 'Konfirmasi Kata Sandi *' : 'Confirm Password *'}
                  </label>
                  <div className="relative mt-1">
                    <input
                      id="portal-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={isId ? 'Ulangi kata sandi' : 'Re-enter password'}
                      className="min-h-[40px] w-full rounded-sm border border-[#0E1525]/20 bg-white pl-3 pr-11 py-2 text-xs text-[#0E1525] focus:border-[#7A1F33] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      aria-label={
                        showConfirmPassword
                          ? isId
                            ? 'Sembunyikan konfirmasi kata sandi'
                            : 'Hide confirm password'
                          : isId
                          ? 'Tampilkan konfirmasi kata sandi'
                          : 'Show confirm password'
                      }
                      aria-pressed={showConfirmPassword}
                      className="absolute right-0 top-0 flex h-full w-10 items-center justify-center text-[#64748B] hover:text-[#0B1220]"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {(authMode === 'register' || audience === 'internal') && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {authMode === 'register' && (
                  <div className={audience === 'internal' ? '' : 'sm:col-span-2'}>
                    <label
                      htmlFor="portal-company"
                      className="block text-xs font-medium text-[#0E1525]"
                    >
                      {isId ? 'Perusahaan / Instansi' : 'Company / Organization'}
                    </label>
                    <input
                      id="portal-company"
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder={isId ? 'Nama usaha (opsional)' : 'Organization (optional)'}
                      className="mt-1 min-h-[40px] w-full rounded-sm border border-[#0E1525]/20 bg-white px-3 py-2 text-xs text-[#0E1525] focus:border-[#7A1F33] focus:outline-none"
                    />
                  </div>
                )}

                {audience === 'internal' && (
                  <div className={authMode === 'register' ? '' : 'sm:col-span-2'}>
                    <label
                      htmlFor="portal-role"
                      className="block text-xs font-medium text-[#0E1525]"
                    >
                      {isId ? 'Peran Internal (RBAC)' : 'Internal Role (RBAC)'}
                    </label>
                    <select
                      id="portal-role"
                      value={internalRole}
                      onChange={(e) => setInternalRole(e.target.value as UserRole)}
                      className="mt-1 min-h-[40px] w-full rounded-sm border border-[#0E1525]/20 bg-white px-2.5 py-2 text-xs text-[#0E1525] focus:border-[#7A1F33] focus:outline-none"
                    >
                      {(Object.keys(ROLE_PROFILES) as UserRole[]).map((r) => (
                        <option key={r} value={r}>
                          {ROLE_PROFILES[r].title}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}

            {error && (
              <div className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-xs leading-relaxed text-red-900">
                {error}
              </div>
            )}
            {info && (
              <div className="rounded-sm border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs leading-relaxed text-emerald-900">
                {info}
              </div>
            )}

            <button
              type="submit"
              disabled={busyProvider !== null}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-sm bg-[#7A1F33] px-5 py-2.5 text-xs font-semibold text-[#F8F8F6] transition-colors hover:bg-[#932A41] disabled:opacity-60"
            >
              {busyProvider === 'email' && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {authMode === 'login'
                  ? isId
                    ? `Masuk (${audienceMeta[audience].label})`
                    : `Sign In (${audienceMeta[audience].label})`
                  : isId
                  ? `Daftar Akun (${audienceMeta[audience].label})`
                  : `Create Account (${audienceMeta[audience].label})`}
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#0E1525]/10 pt-3 text-[11px] text-[#64748B]">
            {audience !== 'internal' ? (
              <button
                type="button"
                onClick={handleDemoSession}
                className="font-medium text-[#7A1F33] underline underline-offset-4 hover:text-[#932A41]"
              >
                {isId
                  ? `Akses Cepat Demo Lokal (${audienceMeta[audience].label})`
                  : `Quick Local Demo (${audienceMeta[audience].label})`}
              </button>
            ) : (
              <span className="text-[#475569]">
                {isId
                  ? 'Wajib login Firebase terverifikasi untuk Workspace.'
                  : 'Verified Firebase sign-in required for Workspace.'}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setAuthMode((m) => (m === 'login' ? 'register' : 'login'));
                setError('');
                setInfo('');
              }}
              className="font-medium text-[#0B1220] hover:underline"
            >
              {authMode === 'login'
                ? isId
                  ? 'Belum punya akun? Daftar'
                  : 'New here? Register'
                : isId
                ? 'Sudah punya akun? Masuk'
                : 'Have an account? Sign In'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
