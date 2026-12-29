import React, { useState } from 'react';
import { ChevronDown, ChevronUp, LogOut, RefreshCw, User } from 'lucide-react';
import type { PortalUser } from '../types/domain';
import { useLanguage } from '../i18n/LanguageContext';

interface Props {
  user: PortalUser;
  onSignOut: () => void;
  onSwitchAccount: () => void;
  onOpenDashboard: () => void;
}

export const FloatingAccountWidget: React.FC<Props> = ({
  user,
  onSignOut,
  onSwitchAccount,
  onOpenDashboard,
}) => {
  const { activeLanguage } = useLanguage();
  const isId = activeLanguage.baseCode === 'id';
  const [expanded, setExpanded] = useState(false);

  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <aside
      aria-label={isId ? 'Widget akun & keluar' : 'Account & sign-out widget'}
      className="fixed bottom-16 right-3 z-40 max-w-[calc(100vw-1.5rem)] sm:bottom-20 sm:right-6"
    >
      {expanded && (
        <div className="mb-2 w-64 rounded-sm border border-[#0E1525]/15 bg-white p-3.5 text-xs shadow-xl space-y-3">
          <div className="flex items-center gap-2.5 border-b border-[#0E1525]/10 pb-2.5">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.name}
                className="h-9 w-9 shrink-0 rounded-full border border-[#0E1525]/10 object-cover"
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0B1220] text-[11px] font-semibold text-[#F8F8F6]">
                {initials || <User className="h-4 w-4" />}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate font-semibold text-[#0B1220]">{user.name}</p>
              <p className="truncate text-[11px] text-[#64748B]">{user.email}</p>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-[#7A1F33]">
                {user.providerLabel || user.audience}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => {
                setExpanded(false);
                onOpenDashboard();
              }}
              className="flex min-h-[36px] w-full items-center justify-center gap-2 rounded-sm border border-[#0E1525]/15 bg-[#FAF9F6] px-3 py-1.5 font-semibold text-[#0B1220] hover:bg-[#F1F2F4]"
            >
              <User className="h-3.5 w-3.5" />
              <span>
                {user.audience === 'internal'
                  ? isId
                    ? 'Buka Workspace'
                    : 'Open Workspace'
                  : isId
                  ? 'Buka Portal Saya'
                  : 'Open My Portal'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setExpanded(false);
                onSwitchAccount();
              }}
              className="flex min-h-[36px] w-full items-center justify-center gap-2 rounded-sm border border-[#0E1525]/15 bg-white px-3 py-1.5 font-medium text-[#475569] hover:text-[#0B1220]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{isId ? 'Ganti / Tambah Akun' : 'Switch Account'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setExpanded(false);
                onSignOut();
              }}
              className="flex min-h-[38px] w-full items-center justify-center gap-2 rounded-sm bg-[#7A1F33] px-3 py-2 font-semibold text-white hover:bg-[#932A41]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{isId ? 'Keluar Akun' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Always-visible compact pill bar */}
      <div className="flex items-center gap-1 rounded-full border border-[#C5A25D]/45 bg-[#0B1220] p-1 pl-2 text-xs text-[#F8F8F6] shadow-xl">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="flex items-center gap-2 pr-1 text-left"
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" aria-hidden="true" />
          <span className="max-w-[110px] truncate text-[11px] font-medium sm:max-w-[150px]">
            {user.name}
          </span>
          {expanded ? (
            <ChevronDown className="h-3.5 w-3.5 text-[#DAC088]" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5 text-[#DAC088]" />
          )}
        </button>

        <span className="h-4 w-px bg-white/15" aria-hidden="true" />

        <button
          type="button"
          onClick={onSignOut}
          title={isId ? 'Keluar dari akun' : 'Sign out'}
          className="inline-flex min-h-[30px] items-center gap-1 rounded-full bg-[#7A1F33] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#932A41]"
        >
          <LogOut className="h-3 w-3" />
          <span>{isId ? 'Keluar' : 'Exit'}</span>
        </button>
      </div>
    </aside>
  );
};
