import React from 'react';

export const COMOVIA_LOGO_SRC = '/assets/aistudio/file_0000000058689211b4637673c8dda68a_26487e09.png';
export const TBG_LOGO_SRC = '/assets/aistudio/unnamed_508414a3.jpg';

interface MarkProps {
  className?: string;
  withPlate?: boolean;
}

/**
 * Cropped official C-globe + golden arrow emblem extracted via CSS framing
 * directly from the official COMOVIA® PNG asset (1536x1024).
 */
export const ComoviaEmblem: React.FC<MarkProps> = ({
  className = 'h-8',
  withPlate = true,
}) => {
  return (
    <span
      className={`${withPlate ? 'comovia-logo-plate' : ''} comovia-keep-static relative inline-block shrink-0 overflow-hidden select-none bg-[#FAF9F6] ${className}`}
      style={{ aspectRatio: '811 / 465' }}
      aria-hidden="true"
    >
      <img
        src={COMOVIA_LOGO_SRC}
        alt=""
        draggable={false}
        className="pointer-events-none absolute max-w-none mix-blend-multiply"
        style={{
          width: '190%',
          height: 'auto',
          left: '-44.5%',
          top: '-8.6%',
        }}
      />
    </span>
  );
};

interface HeaderBrandProps {
  showSubtitle?: boolean;
}

export const ComoviaHeaderBrand: React.FC<HeaderBrandProps> = ({
  showSubtitle = false,
}) => {
  return (
    <span
      dir="ltr"
      className="comovia-logo-plate comovia-brand-lockup inline-flex items-center gap-1 sm:gap-2 whitespace-nowrap shrink-0"
    >
      <ComoviaEmblem className="h-5 sm:h-7" withPlate={false} />
      <span className="inline-flex items-start font-display text-[15px] sm:text-2xl font-semibold tracking-[0.04em] sm:tracking-[0.07em] text-[var(--text-primary)] leading-none">
        COMOVI<span className="text-[var(--accent-primary)]">A</span>
        <sup className="ml-0.5 mt-0.5 font-sans text-[8px] sm:text-[9px] font-semibold text-[var(--text-secondary)]">
          ®
        </sup>
      </span>
      {showSubtitle && (
        <span className="sr-only">Global Commodity Partner — PT TUNAS BERTUMBUH GROUP</span>
      )}
    </span>
  );
};

export const ComoviaFullLogo: React.FC<{ className?: string }> = ({
  className = 'h-24 w-auto',
}) => (
  <span className="comovia-logo-plate inline-flex items-center justify-center rounded-sm bg-[#FAF9F6] px-2 py-1">
    <img
      src={COMOVIA_LOGO_SRC}
      alt="COMOVIA — A brand of PT TUNAS BERTUMBUH GROUP"
      className={`object-contain mix-blend-multiply ${className}`}
    />
  </span>
);

export const TbgFullLogo: React.FC<{ className?: string }> = ({
  className = 'h-20 w-auto',
}) => (
  <span className="comovia-logo-plate inline-flex items-center justify-center rounded-sm bg-[#FAF9F6] px-2 py-1">
    <img
      src={TBG_LOGO_SRC}
      alt="PT TUNAS BERTUMBUH GROUP"
      className={`object-contain mix-blend-multiply ${className}`}
    />
  </span>
);

export const TbgEmblemBadge: React.FC<{ className?: string }> = ({
  className = 'h-8 w-8',
}) => (
  <span
    className={`comovia-logo-plate inline-flex shrink-0 items-center justify-center overflow-hidden rounded-sm bg-[#FAF9F6] p-0.5 ring-1 ring-[#E5E2DC] ${className}`}
    aria-hidden="true"
  >
    <img
      src={TBG_LOGO_SRC}
      alt=""
      className="h-full w-full object-contain mix-blend-multiply"
    />
  </span>
);
