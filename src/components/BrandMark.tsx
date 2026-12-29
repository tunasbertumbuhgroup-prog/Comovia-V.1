import React from 'react';

export const COMOVIA_LOGO_LIGHT_SRC = '/assets/branding/comovia-logo-transparent.png';
export const COMOVIA_LOGO_DARK_SRC = '/assets/branding/comovia-logo-dark.png';
export const COMOVIA_EMBLEM_SRC = '/assets/branding/comovia-emblem-transparent.png';
export const TBG_LOGO_SRC = '/assets/branding/tbg-logo-transparent.png';

// Backwards-compatible alias kept for any existing imports
export const COMOVIA_LOGO_SRC = COMOVIA_LOGO_LIGHT_SRC;

interface MarkProps {
  className?: string;
  surface?: 'auto' | 'light' | 'dark';
}

/**
 * True transparent-background C-globe + golden arrow emblem extracted from
 * the official COMOVIA® logo asset with crisp contrast edge separation.
 */
export const ComoviaEmblem: React.FC<MarkProps> = ({
  className = 'h-8',
  surface = 'auto',
}) => {
  const edgeClass =
    surface === 'dark'
      ? 'comovia-logo-edge-dark'
      : surface === 'light'
      ? 'comovia-logo-edge-light'
      : 'comovia-logo-edge';

  return (
    <img
      src={COMOVIA_EMBLEM_SRC}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`inline-block w-auto shrink-0 select-none object-contain ${edgeClass} ${className}`}
    />
  );
};

interface HeaderBrandProps {
  showSubtitle?: boolean;
  surface?: 'auto' | 'light' | 'dark';
}

export const ComoviaHeaderBrand: React.FC<HeaderBrandProps> = ({
  showSubtitle = false,
  surface = 'auto',
}) => {
  const textClass =
    surface === 'dark'
      ? 'text-[#F8F8F6] comovia-wordmark-edge-dark'
      : surface === 'light'
      ? 'text-[#1C1C1E] comovia-wordmark-edge-light'
      : 'text-[var(--text-primary)] comovia-wordmark-edge';

  const accentClass =
    surface === 'dark'
      ? 'text-[#E5B869]'
      : surface === 'light'
      ? 'text-[#6B1D2F]'
      : 'text-[var(--accent-primary)]';

  const subClass =
    surface === 'dark'
      ? 'text-[#CBD5E1]'
      : surface === 'light'
      ? 'text-[#5A5A60]'
      : 'text-[var(--text-secondary)]';

  return (
    <span
      dir="ltr"
      className="inline-flex items-center gap-1 sm:gap-2 whitespace-nowrap shrink-0 bg-transparent"
    >
      <ComoviaEmblem className="h-5 sm:h-7" surface={surface} />
      <span
        className={`inline-flex items-start font-display text-[15px] sm:text-[23px] font-semibold tracking-[0.04em] sm:tracking-[0.08em] leading-none ${textClass}`}
      >
        COMOVI<span className={accentClass}>A</span>
        <sup className={`ml-0.5 mt-0.5 font-sans text-[8px] sm:text-[9px] font-semibold ${subClass}`}>
          ®
        </sup>
      </span>
      {showSubtitle && (
        <span className="sr-only">Global Commodity Partner — PT TUNAS BERTUMBUH GROUP</span>
      )}
    </span>
  );
};

export const ComoviaFullLogo: React.FC<{ className?: string; surface?: 'auto' | 'light' | 'dark' }> = ({
  className = 'h-24 w-auto',
  surface = 'auto',
}) => {
  if (surface === 'dark') {
    return (
      <img
        src={COMOVIA_LOGO_DARK_SRC}
        alt="COMOVIA — A brand of PT TUNAS BERTUMBUH GROUP"
        draggable={false}
        className={`object-contain comovia-logo-edge-dark ${className}`}
      />
    );
  }
  if (surface === 'light') {
    return (
      <img
        src={COMOVIA_LOGO_LIGHT_SRC}
        alt="COMOVIA — A brand of PT TUNAS BERTUMBUH GROUP"
        draggable={false}
        className={`object-contain comovia-logo-edge-light ${className}`}
      />
    );
  }
  return (
    <>
      <img
        src={COMOVIA_LOGO_LIGHT_SRC}
        alt="COMOVIA — A brand of PT TUNAS BERTUMBUH GROUP"
        draggable={false}
        className={`object-contain comovia-logo-edge-light dark:hidden ${className}`}
      />
      <img
        src={COMOVIA_LOGO_DARK_SRC}
        alt="COMOVIA — A brand of PT TUNAS BERTUMBUH GROUP"
        draggable={false}
        className={`hidden object-contain comovia-logo-edge-dark dark:block ${className}`}
      />
    </>
  );
};

export const TbgFullLogo: React.FC<{ className?: string; surface?: 'auto' | 'light' | 'dark' }> = ({
  className = 'h-20 w-auto',
  surface = 'auto',
}) => {
  const edgeClass =
    surface === 'dark'
      ? 'comovia-logo-edge-dark'
      : surface === 'light'
      ? 'comovia-logo-edge-light'
      : 'comovia-logo-edge';

  return (
    <img
      src={TBG_LOGO_SRC}
      alt="PT TUNAS BERTUMBUH GROUP"
      draggable={false}
      className={`object-contain ${edgeClass} ${className}`}
    />
  );
};

export const TbgEmblemBadge: React.FC<{ className?: string; surface?: 'auto' | 'light' | 'dark' }> = ({
  className = 'h-8 w-8',
  surface = 'dark',
}) => {
  const edgeClass =
    surface === 'dark'
      ? 'comovia-logo-edge-dark'
      : surface === 'light'
      ? 'comovia-logo-edge-light'
      : 'comovia-logo-edge';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center bg-transparent ${className}`}
      aria-hidden="true"
    >
      <img
        src={TBG_LOGO_SRC}
        alt=""
        draggable={false}
        className={`h-full w-full object-contain ${edgeClass}`}
      />
    </span>
  );
};
