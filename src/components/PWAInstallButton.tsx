import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface Props {
  label?: string;
  variant?: 'dark' | 'light';
}

export const PWAInstallButton: React.FC<Props> = ({
  label = 'Install App',
  variant = 'dark',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const baseClass =
    variant === 'dark'
      ? 'border-white/20 text-[#F8F8F6] hover:bg-white/10'
      : 'border-[#0E1525]/15 text-[#0E1525] hover:bg-[#0E1525]/5';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center gap-2 rounded-sm border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${baseClass}`}
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{label}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-2 rounded-sm border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${baseClass}`}
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#070C16]/75 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Install COMOVIA on iPhone or iPad"
          >
            <div className="w-full max-w-sm rounded-sm border border-[#C5A25D]/30 bg-white p-6 text-[#0E1525] shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-display text-2xl font-semibold text-[#0B1220]">
                  Install COMOVIA
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close installation guide"
                  className="p-1 text-[#0E1525]/60 hover:text-[#0E1525]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#334155]">
                1. Tap the <strong>Share</strong> button in Safari.
                <br />
                2. Scroll down and select <strong>Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-sm bg-[#0B1220] py-2.5 text-xs font-semibold text-[#F8F8F6] hover:bg-[#131D31]"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
