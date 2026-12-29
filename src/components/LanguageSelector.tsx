import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Globe, Search, Check, ChevronDown } from 'lucide-react';
import {
  ANCHOR_LANGUAGES,
  MOTHER_TONGUE_BRIDGES,
  type LanguageOption,
} from '../i18n/resolver';
import { useLanguage } from '../i18n/LanguageContext';

interface Props {
  variant?: 'dark' | 'light' | 'transparent-dark';
  align?: 'auto' | 'left' | 'right';
}

interface PopoverCoords {
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  listMaxHeight: number;
}

export const LanguageSelector: React.FC<Props> = ({
  variant = 'dark',
  align = 'auto',
}) => {
  const { activeLanguage, selectLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [coords, setCoords] = useState<PopoverCoords>({
    left: 16,
    width: 320,
    top: 72,
    listMaxHeight: 288,
  });

  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const updatePosition = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn || typeof window === 'undefined') return;
    const rect = btn.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 8;
    const width = Math.min(340, vw - margin * 2);

    let targetLeft: number;
    if (align === 'left') {
      targetLeft = rect.left;
    } else if (align === 'right') {
      targetLeft = rect.right - width;
    } else {
      // Auto: align right edge with button if button sits on right half of screen
      targetLeft = rect.left + rect.width / 2 > vw / 2 ? rect.right - width : rect.left;
    }
    const left = Math.max(margin, Math.min(targetLeft, vw - width - margin));

    const spaceBelow = vh - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    const openUpward = spaceBelow < 250 && spaceAbove > spaceBelow;
    const availableSpace = Math.max(180, (openUpward ? spaceAbove : spaceBelow) - 8);
    // Reserve ~92px for search header inside dialog
    const listMaxHeight = Math.max(120, Math.min(310, availableSpace - 92));

    if (openUpward) {
      setCoords({
        left,
        width,
        bottom: Math.max(margin, vh - rect.top + 6),
        listMaxHeight,
      });
    } else {
      setCoords({
        left,
        width,
        top: Math.max(margin, rect.bottom + 6),
        listMaxHeight,
      });
    }
  }, [align]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const onResizeOrScroll = () => updatePosition();
    window.addEventListener('resize', onResizeOrScroll);
    window.addEventListener('scroll', onResizeOrScroll, { passive: true, capture: true });
    return () => {
      window.removeEventListener('resize', onResizeOrScroll);
      window.removeEventListener('scroll', onResizeOrScroll, { capture: true });
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      const inWrapper = wrapperRef.current?.contains(target);
      const inPopover = popoverRef.current?.contains(target);
      if (!inWrapper && !inPopover) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    // Slight defer so portal mounts before focus
    const t = window.setTimeout(() => searchInputRef.current?.focus(), 20);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const filteredAnchors = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ANCHOR_LANGUAGES;
    return ANCHOR_LANGUAGES.filter(
      (l) =>
        l.label.toLowerCase().includes(q) ||
        l.nativeLabel.toLowerCase().includes(q) ||
        l.region.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    );
  }, [query]);

  const filteredBridges = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return MOTHER_TONGUE_BRIDGES;
    return MOTHER_TONGUE_BRIDGES.filter(
      (l) =>
        l.label.toLowerCase().includes(q) ||
        l.nativeLabel.toLowerCase().includes(q) ||
        l.region.toLowerCase().includes(q) ||
        l.baseCode.toLowerCase().includes(q) ||
        (l.bridgeNote ?? '').toLowerCase().includes(q)
    );
  }, [query]);

  const handlePick = (opt: LanguageOption) => {
    selectLanguage(opt.code);
    setOpen(false);
    setQuery('');
  };

  const buttonClass =
    variant === 'dark' || variant === 'transparent-dark'
      ? 'comovia-keep-static border-white/25 bg-white/[0.04] text-[#FAF9F6] hover:border-[#C5A25D]/70 hover:bg-white/[0.08]'
      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]';

  const popoverNode =
    open && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={popoverRef}
            data-testid="language-selector-popover"
            role="dialog"
            aria-label="Global Language and Mother-Tongue Selector"
            style={{
              position: 'fixed',
              left: `${coords.left}px`,
              width: `${coords.width}px`,
              top: coords.top !== undefined ? `${coords.top}px` : undefined,
              bottom: coords.bottom !== undefined ? `${coords.bottom}px` : undefined,
              zIndex: 9999,
            }}
            className="comovia-ambient-popup rounded-sm border text-[var(--text-primary)]"
          >
            <div className="border-b border-[var(--border-subtle)]/70 p-3">
              <label htmlFor="lang-search-global" className="sr-only">
                Search language or mother tongue
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  id="lang-search-global"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="English, Indonesia, Melayu, Jawa, 中文, العربية..."
                  className="w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1.5 pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
              {activeLanguage.isRegionalBridge && activeLanguage.bridgeNote && (
                <p className="mt-2 text-[11px] leading-snug text-[var(--accent-primary)]">
                  {activeLanguage.nativeLabel}: {activeLanguage.bridgeNote}
                </p>
              )}
            </div>

            <div
              className="clean-scroll overflow-y-auto p-2"
              style={{ maxHeight: `${coords.listMaxHeight}px` }}
            >
              {filteredAnchors.length > 0 && (
                <div>
                  <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    Primary Trade Languages
                  </p>
                  {filteredAnchors.map((opt) => {
                    const isActive = activeLanguage.code === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        data-lang-option={opt.code}
                        onClick={() => handlePick(opt)}
                        className={`flex w-full items-center justify-between rounded-sm px-2.5 py-2 text-left text-xs transition-colors ${
                          isActive
                            ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                            : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]'
                        }`}
                      >
                        <span className="min-w-0 truncate">
                          <span className="font-medium">{opt.nativeLabel}</span>
                          <span
                            className={`ml-1.5 ${
                              isActive ? 'opacity-80' : 'text-[var(--text-secondary)]'
                            }`}
                          >
                            · {opt.label}
                          </span>
                        </span>
                        {isActive && <Check className="h-3.5 w-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {filteredBridges.length > 0 && (
                <div className="mt-2 border-t border-[var(--border-subtle)] pt-2">
                  <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    Mother Tongues &amp; Regional Dialects
                  </p>
                  {filteredBridges.map((opt) => {
                    const isActive = activeLanguage.code === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        data-lang-option={opt.code}
                        onClick={() => handlePick(opt)}
                        className={`flex w-full flex-col rounded-sm px-2.5 py-2 text-left text-xs transition-colors ${
                          isActive
                            ? 'bg-[var(--accent-primary)]/15 text-[var(--text-primary)]'
                            : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="truncate font-medium">
                            {opt.nativeLabel}{' '}
                            <span className="font-normal text-[var(--text-secondary)]">({opt.label})</span>
                          </span>
                          <span className="shrink-0 font-mono text-[10px] uppercase text-[var(--accent-primary)]">
                            → {opt.baseCode}
                          </span>
                        </div>
                        <span className="mt-0.5 text-[11px] text-[var(--text-muted)]">{opt.region}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {filteredAnchors.length === 0 && filteredBridges.length === 0 && (
                <p className="px-3 py-6 text-center text-xs text-[var(--text-muted)]">
                  No matching language found. Selecting English or Bahasa Indonesia works worldwide.
                </p>
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div ref={wrapperRef} className="relative inline-block">
      <button
        ref={buttonRef}
        type="button"
        data-testid="language-selector-trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`Select language (current: ${activeLanguage.nativeLabel})`}
        className={`inline-flex h-9 items-center gap-1 sm:gap-1.5 rounded-sm border px-1.5 sm:px-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${buttonClass}`}
      >
        <Globe className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
        <span className="uppercase">{activeLanguage.baseCode}</span>
        <ChevronDown
          className={`h-3 w-3 opacity-70 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {popoverNode}
    </div>
  );
};
