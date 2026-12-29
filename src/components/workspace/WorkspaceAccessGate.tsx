import React, { useEffect, useState } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { ArrowLeft, CheckCircle2, Loader2, LogOut, MailCheck, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';
import { db } from '../../lib/firebase';
import { useLanguage } from '../../i18n/LanguageContext';
import { ComoviaHeaderBrand } from '../BrandMark';
import { ThemeQuickToggle } from '../ThemeQuickToggle';
import { reloadCurrentFirebaseUser, resendVerificationEmail } from '../../services/multiAuth';
import {
  evaluateInternalAccess,
  MEMBERSHIP_STATUS_LABELS,
} from '../../utils/governanceRbac';
import type {
  CanonicalInternalRole,
  InternalMembershipStatus,
} from '../../types/governanceV4';

export const PRIMARY_ADMIN_EMAIL = 'tunasbertumbuhgroup@gmail.com';

interface ResolvedMembership {
  status: InternalMembershipStatus;
  role: CanonicalInternalRole;
}

interface Props {
  authResolved: boolean;
  fbUser: FirebaseUser | null;
  onRefreshUser: (user: FirebaseUser | null) => void;
  onOpenInternalLogin: () => void;
  onSignOut: () => void;
  onBackToSite: () => void;
  children: React.ReactNode;
}

export const WorkspaceAccessGate: React.FC<Props> = ({
  authResolved,
  fbUser,
  onRefreshUser,
  onOpenInternalLogin,
  onSignOut,
  onBackToSite,
  children,
}) => {
  const { activeLanguage } = useLanguage();
  const isId = activeLanguage.baseCode === 'id';

  const [checkState, setCheckState] = useState<'idle' | 'checking' | 'resolved'>('idle');
  const [membership, setMembership] = useState<ResolvedMembership | null>(null);
  const [busyAction, setBusyAction] = useState<'resend' | 'reload' | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'info' | 'error'; text: string } | null>(null);

  const normalizedEmail = (fbUser?.email || '').trim().toLowerCase();
  const isPrimaryAdmin = normalizedEmail === PRIMARY_ADMIN_EMAIL;

  useEffect(() => {
    let active = true;
    if (!authResolved || !fbUser || !fbUser.emailVerified) {
      setMembership(null);
      setCheckState('idle');
      return;
    }

    if (isPrimaryAdmin) {
      setMembership({ status: 'active', role: 'director_owner' });
      setCheckState('resolved');
      return;
    }

    setCheckState('checking');
    getDoc(doc(db, 'admins', fbUser.uid))
      .then((snap) => {
        if (!active) return;
        if (!snap.exists()) {
          setMembership(null);
          setCheckState('resolved');
          return;
        }
        const data = snap.data() as Partial<{
          status: InternalMembershipStatus;
          role: CanonicalInternalRole;
        }>;
        const status: InternalMembershipStatus =
          data.status === 'invited' ||
          data.status === 'pending' ||
          data.status === 'active' ||
          data.status === 'suspended' ||
          data.status === 'revoked'
            ? data.status
            : 'active';
        const role: CanonicalInternalRole =
          data.role === 'director_owner' ||
          data.role === 'system_admin' ||
          data.role === 'division_manager' ||
          data.role === 'supervisor' ||
          data.role === 'staff_operator' ||
          data.role === 'finance' ||
          data.role === 'auditor' ||
          data.role === 'viewer'
            ? data.role
            : 'viewer';
        setMembership({ status, role });
        setCheckState('resolved');
      })
      .catch(() => {
        if (!active) return;
        setMembership(null);
        setCheckState('resolved');
      });

    return () => {
      active = false;
    };
  }, [authResolved, fbUser, fbUser?.uid, fbUser?.emailVerified, isPrimaryAdmin]);

  const accessEval = evaluateInternalAccess({
    authenticated: Boolean(fbUser),
    emailVerified: Boolean(fbUser?.emailVerified),
    membership,
  });

  if (
    authResolved &&
    fbUser &&
    fbUser.emailVerified &&
    (isPrimaryAdmin || (checkState === 'resolved' && accessEval.allowed))
  ) {
    return <>{children}</>;
  }

  const handleResend = async () => {
    setBusyAction('resend');
    setFeedback(null);
    try {
      await resendVerificationEmail();
      setFeedback({
        kind: 'info',
        text: isId
          ? `Email verifikasi telah dikirim ulang ke ${fbUser?.email || 'alamat email Anda'}.`
          : `Verification email sent to ${fbUser?.email || 'your email address'}.`,
      });
    } catch (err) {
      setFeedback({
        kind: 'error',
        text:
          err instanceof Error && err.message
            ? err.message
            : isId
            ? 'Gagal mengirim ulang email verifikasi.'
            : 'Unable to resend verification email.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleReloadStatus = async () => {
    setBusyAction('reload');
    setFeedback(null);
    try {
      const updated = await reloadCurrentFirebaseUser();
      onRefreshUser(updated);
      if (updated && !updated.emailVerified) {
        setFeedback({
          kind: 'error',
          text: isId
            ? 'Email belum terverifikasi. Klik tautan verifikasi di kotak masuk atau spam Anda lalu muat ulang.'
            : 'Email is not verified yet. Open the verification link in your inbox or spam folder, then refresh.',
        });
      }
    } catch (err) {
      setFeedback({
        kind: 'error',
        text:
          err instanceof Error && err.message
            ? err.message
            : isId
            ? 'Gagal memperbarui status akun.'
            : 'Could not refresh account status.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const isLoading =
    !authResolved ||
    (Boolean(fbUser?.emailVerified) && !isPrimaryAdmin && checkState === 'checking');
  const needsVerification = Boolean(authResolved && fbUser && !fbUser.emailVerified);
  const isDenied = Boolean(
    authResolved && fbUser && fbUser.emailVerified && checkState === 'resolved' && !accessEval.allowed
  );

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex h-[72px] max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={onBackToSite}
            aria-label="Back to COMOVIA® homepage"
            className="inline-flex items-center"
          >
            <ComoviaHeaderBrand showSubtitle={false} />
          </button>
          <div className="flex items-center gap-2">
            <ThemeQuickToggle scope="public" />
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isId ? 'Kembali ke Beranda' : 'Back to Homepage'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 items-center justify-center px-4 py-12">
        <section className="w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-5">
          {isLoading ? (
            <div className="flex flex-col items-center py-6 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-[var(--accent-primary)]" aria-hidden="true" />
              <h1 className="mt-4 font-display text-2xl font-semibold text-[var(--text-primary)]">
                {isId ? 'Memeriksa Membership & Otorisasi…' : 'Checking Membership & Authorization…'}
              </h1>
              <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                {isId
                  ? 'Memvalidasi sesi Firebase terverifikasi dan status membership internal PT. Tunas Bertumbuh Group.'
                  : 'Validating verified Firebase session and PT. Tunas Bertumbuh Group internal membership.'}
              </p>
            </div>
          ) : needsVerification && fbUser ? (
            <>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--accent-primary)]">
                  <MailCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-primary)]">
                    {isId ? 'Verifikasi Email Diperlukan' : 'Email Verification Required'}
                  </p>
                  <h1 className="mt-1 font-display text-2xl font-semibold text-[var(--text-primary)]">
                    {isId ? 'Konfirmasi Alamat Email Anda' : 'Verify Your Email Address'}
                  </h1>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {isId
                  ? `Akun ${fbUser.email || ''} belum terverifikasi. Demi keamanan data bisnis, harga modal, persetujuan eksekutif, dan Cloud Notes, tautan verifikasi harus diklik sebelum membuka workspace.`
                  : `Account ${fbUser.email || ''} is not yet verified. For operational data, supplier costing, approvals, and Cloud Notes security, email verification is required before entering the workspace.`}
              </p>

              {feedback && (
                <div
                  role="status"
                  className={`flex items-start gap-2 rounded-sm border px-3 py-2.5 text-xs ${
                    feedback.kind === 'info'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-[var(--text-primary)]'
                      : 'border-red-500/30 bg-red-500/10 text-[var(--text-primary)]'
                  }`}
                >
                  {feedback.kind === 'info' && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />}
                  <span>{feedback.text}</span>
                </div>
              )}

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void handleReloadStatus()}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-sm bg-[#7A1F33] px-4 py-2 text-xs font-semibold text-[#F8F8F6] hover:bg-[#932A41] disabled:opacity-60"
                >
                  {busyAction === 'reload' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                  <span>{isId ? 'Saya Sudah Verifikasi · Muat Ulang' : 'I Verified · Refresh Status'}</span>
                </button>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void handleResend()}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] disabled:opacity-60"
                >
                  {busyAction === 'resend' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{isId ? 'Kirim Ulang Email' : 'Resend Email'}</span>
                </button>
              </div>

              <div className="border-t border-[var(--border-subtle)] pt-3 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 font-medium text-[var(--accent-primary)] hover:underline"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{isId ? 'Keluar & Ganti Akun' : 'Sign Out & Switch Account'}</span>
                </button>
                <button
                  type="button"
                  onClick={onBackToSite}
                  className="font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {isId ? 'Ke Laman Publik' : 'Public Site'}
                </button>
              </div>
            </>
          ) : isDenied && fbUser ? (
            <>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-red-500/30 bg-red-500/10 text-[var(--accent-primary)]">
                  <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-primary)]">
                    {membership ? MEMBERSHIP_STATUS_LABELS[membership.status] : isId ? 'Akses Internal Ditolak' : 'Internal Access Restricted'}
                  </p>
                  <h1 className="mt-1 font-display text-2xl font-semibold text-[var(--text-primary)]">
                    {membership?.status === 'suspended'
                      ? isId
                        ? 'Membership Disuspend Sementara'
                        : 'Membership Suspended'
                      : membership?.status === 'revoked'
                      ? isId
                        ? 'Membership Telah Dicabut'
                        : 'Membership Revoked'
                      : membership?.status === 'pending' || membership?.status === 'invited'
                      ? isId
                        ? 'Menunggu Aktivasi Membership'
                        : 'Awaiting Membership Activation'
                      : isId
                      ? 'Akun Belum Memiliki Membership Internal'
                      : 'No Active Internal Membership'}
                  </h1>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {isId
                  ? `Akun ${fbUser.email || fbUser.uid} berhasil login, namun login tidak otomatis memberikan akses internal. ${accessEval.message}`
                  : `Account ${fbUser.email || fbUser.uid} is signed in, but authentication does not automatically grant internal access. ${accessEval.message}`}
              </p>

              <p className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                Decision code: {accessEval.reasonCode}
              </p>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={onOpenInternalLogin}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-sm bg-[#0B1220] px-4 py-2 text-xs font-semibold text-[#F8F8F6] hover:bg-[#1E293B]"
                >
                  <span>{isId ? 'Masuk dengan Akun Admin Lain' : 'Sign In with Admin Account'}</span>
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--accent-primary)] hover:bg-[var(--bg-surface-hover)]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{isId ? 'Keluar' : 'Sign Out'}</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[#0B1220] text-[#DAC088]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-primary)]">
                    {isId ? 'Workspace Internal Terproteksi' : 'Protected Internal Workspace'}
                  </p>
                  <h1 className="mt-1 font-display text-2xl font-semibold text-[var(--text-primary)]">
                    {isId ? 'Masuk untuk Membuka Workspace' : 'Sign In to Open Workspace'}
                  </h1>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {isId
                  ? 'Halaman operasional internal (Command Center, Analytics & BI, Commerce, Partner Hub, Dokumen, Multi-AI, dan Cloud Notes) memerlukan autentikasi terverifikasi dan membership aktif PT. Tunas Bertumbuh Group.'
                  : 'Internal operations (Command Center, Analytics & BI, Commerce, Partner Hub, Documents, Multi-AI, and Cloud Notes) require verified authentication and active PT. Tunas Bertumbuh Group membership.'}
              </p>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={onOpenInternalLogin}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-sm bg-[#7A1F33] px-5 py-2.5 text-xs font-semibold text-[#F8F8F6] hover:bg-[#932A41]"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>{isId ? 'Masuk Akun Internal (Firebase)' : 'Sign In with Firebase'}</span>
                </button>
                <button
                  type="button"
                  onClick={onBackToSite}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isId ? 'Kembali ke Beranda' : 'Back to Homepage'}</span>
                </button>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
};
