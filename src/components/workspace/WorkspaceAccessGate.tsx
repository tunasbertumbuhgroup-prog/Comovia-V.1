import React, { useEffect, useState } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { ArrowLeft, CheckCircle2, Loader2, LogOut, MailCheck, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';
import { db } from '../../lib/firebase';
import { useLanguage } from '../../i18n/LanguageContext';
import { ComoviaHeaderBrand } from '../BrandMark';
import { reloadCurrentFirebaseUser, resendVerificationEmail } from '../../services/multiAuth';

export const PRIMARY_ADMIN_EMAIL = 'tunasbertumbuhgroup@gmail.com';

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

  const [adminCheckState, setAdminCheckState] = useState<'idle' | 'checking' | 'authorized' | 'denied'>('idle');
  const [busyAction, setBusyAction] = useState<'resend' | 'reload' | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'info' | 'error'; text: string } | null>(null);

  const normalizedEmail = (fbUser?.email || '').trim().toLowerCase();
  const isPrimaryAdmin = normalizedEmail === PRIMARY_ADMIN_EMAIL;

  useEffect(() => {
    let active = true;
    if (!authResolved || !fbUser || !fbUser.emailVerified) {
      setAdminCheckState('idle');
      return;
    }

    if (isPrimaryAdmin) {
      setAdminCheckState('authorized');
      return;
    }

    setAdminCheckState('checking');
    getDoc(doc(db, 'admins', fbUser.uid))
      .then((snap) => {
        if (!active) return;
        setAdminCheckState(snap.exists() ? 'authorized' : 'denied');
      })
      .catch(() => {
        if (!active) return;
        setAdminCheckState('denied');
      });

    return () => {
      active = false;
    };
  }, [authResolved, fbUser, fbUser?.uid, fbUser?.emailVerified, isPrimaryAdmin]);

  if (authResolved && fbUser && fbUser.emailVerified && (isPrimaryAdmin || adminCheckState === 'authorized')) {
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

  const isLoading = !authResolved || (Boolean(fbUser?.emailVerified) && !isPrimaryAdmin && adminCheckState === 'checking');
  const needsVerification = Boolean(authResolved && fbUser && !fbUser.emailVerified);
  const isDenied = Boolean(authResolved && fbUser && fbUser.emailVerified && adminCheckState === 'denied');

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#0E1525]">
      <header className="border-b border-[#0E1525]/10 bg-white">
        <div className="mx-auto flex h-[72px] max-w-4xl items-center justify-between px-4 sm:px-6">
          <button
            type="button"
            onClick={onBackToSite}
            aria-label="Back to COMOVIA® homepage"
            className="inline-flex items-center"
          >
            <ComoviaHeaderBrand showSubtitle={false} />
          </button>
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#0E1525]/15 px-3 py-1.5 text-xs font-medium text-[#0E1525] hover:bg-[#F5F6F8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isId ? 'Kembali ke Beranda' : 'Back to Homepage'}</span>
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 items-center justify-center px-4 py-12">
        <section className="w-full rounded-sm border border-[#0E1525]/12 bg-white p-6 sm:p-8 shadow-sm space-y-5">
          {isLoading ? (
            <div className="flex flex-col items-center py-6 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-[#7A1F33]" aria-hidden="true" />
              <h1 className="mt-4 font-display text-2xl font-semibold text-[#0B1220]">
                {isId ? 'Memeriksa Otorisasi Workspace…' : 'Checking Workspace Authorization…'}
              </h1>
              <p className="mt-1.5 text-xs text-[#64748B]">
                {isId
                  ? 'Memvalidasi sesi Firebase terverifikasi dan hak akses internal PT. Tunas Bertumbuh Group.'
                  : 'Validating verified Firebase session and PT. Tunas Bertumbuh Group internal access.'}
              </p>
            </div>
          ) : needsVerification && fbUser ? (
            <>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[#7A1F33]/10 text-[#7A1F33]">
                  <MailCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7A1F33]">
                    {isId ? 'Verifikasi Email Diperlukan' : 'Email Verification Required'}
                  </p>
                  <h1 className="mt-1 font-display text-2xl font-semibold text-[#0B1220]">
                    {isId ? 'Konfirmasi Alamat Email Anda' : 'Verify Your Email Address'}
                  </h1>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#475569]">
                {isId
                  ? `Akun ${fbUser.email || ''} belum terverifikasi. Demi keamanan data bisnis, harga modal, persetujuan eksekutif, dan Cloud Notes, tautan verifikasi harus diklik sebelum membuka workspace.`
                  : `Account ${fbUser.email || ''} is not yet verified. For operational data, supplier costing, approvals, and Cloud Notes security, email verification is required before entering the workspace.`}
              </p>

              {feedback && (
                <div
                  role="status"
                  className={`flex items-start gap-2 rounded-sm border px-3 py-2.5 text-xs ${
                    feedback.kind === 'info'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-red-200 bg-red-50 text-red-900'
                  }`}
                >
                  {feedback.kind === 'info' && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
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
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-sm border border-[#0E1525]/20 bg-white px-4 py-2 text-xs font-semibold text-[#0B1220] hover:bg-[#F5F6F8] disabled:opacity-60"
                >
                  {busyAction === 'resend' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{isId ? 'Kirim Ulang Email' : 'Resend Email'}</span>
                </button>
              </div>

              <div className="border-t border-[#0E1525]/10 pt-3 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 font-medium text-[#7A1F33] hover:underline"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{isId ? 'Keluar & Ganti Akun' : 'Sign Out & Switch Account'}</span>
                </button>
                <button
                  type="button"
                  onClick={onBackToSite}
                  className="font-medium text-[#475569] hover:text-[#0B1220]"
                >
                  {isId ? 'Ke Laman Publik' : 'Public Site'}
                </button>
              </div>
            </>
          ) : isDenied && fbUser ? (
            <>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-red-50 text-[#7A1F33]">
                  <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7A1F33]">
                    {isId ? 'Akses Internal Ditolak' : 'Internal Access Restricted'}
                  </p>
                  <h1 className="mt-1 font-display text-2xl font-semibold text-[#0B1220]">
                    {isId ? 'Akun Bukan Admin Internal Terdaftar' : 'Not an Authorized Internal Account'}
                  </h1>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#475569]">
                {isId
                  ? `Anda masuk sebagai ${fbUser.email || fbUser.uid}. Workspace internal COMOVIA® hanya dapat dibuka oleh akun admin PT. Tunas Bertumbuh Group yang terdaftar.`
                  : `You are signed in as ${fbUser.email || fbUser.uid}. The COMOVIA® internal workspace is restricted to registered PT. Tunas Bertumbuh Group administrator accounts.`}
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
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-sm border border-[#0E1525]/20 bg-white px-4 py-2 text-xs font-semibold text-[#7A1F33] hover:bg-red-50"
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
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7A1F33]">
                    {isId ? 'Workspace Internal Terproteksi' : 'Protected Internal Workspace'}
                  </p>
                  <h1 className="mt-1 font-display text-2xl font-semibold text-[#0B1220]">
                    {isId ? 'Masuk untuk Membuka Workspace' : 'Sign In to Open Workspace'}
                  </h1>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#475569]">
                {isId
                  ? 'Halaman operasional internal (Costing, RFQ Pipeline, Upload Katalog, AI Agent, dan Cloud Notes) memerlukan autentikasi Firebase terverifikasi PT. Tunas Bertumbuh Group.'
                  : 'Internal business operations (Costing, RFQ Pipeline, Catalog Upload, AI Agents, and Cloud Notes) require verified PT. Tunas Bertumbuh Group Firebase authentication.'}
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
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-sm border border-[#0E1525]/20 bg-white px-4 py-2.5 text-xs font-semibold text-[#0B1220] hover:bg-[#F5F6F8]"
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
