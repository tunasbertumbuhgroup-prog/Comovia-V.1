import React from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface Props {
  pendingOutboxCount: number;
  onSyncNow?: () => void;
}

export const OfflineBanner: React.FC<Props> = ({ pendingOutboxCount, onSyncNow }) => {
  const isOnline = useOnlineStatus();

  if (isOnline && pendingOutboxCount === 0) return null;

  return (
    <div
      className="fixed bottom-4 left-4 z-50 flex max-w-sm items-center gap-3 rounded-sm border border-[#C5A25D]/40 bg-[#0B1220] px-4 py-2.5 text-xs text-[#F8F8F6] shadow-lg"
      role="status"
      aria-live="polite"
    >
      {!isOnline ? (
        <>
          <WifiOff className="h-4 w-4 shrink-0 text-[#DAC088]" aria-hidden="true" />
          <span>Offline mode active. Drafts are saved locally in IndexedDB.</span>
        </>
      ) : (
        <>
          <RefreshCw className="h-4 w-4 shrink-0 text-[#DAC088]" aria-hidden="true" />
          <span>
            {pendingOutboxCount} offline RFQ{pendingOutboxCount > 1 ? 's' : ''} ready to sync.
          </span>
          {onSyncNow && (
            <button
              type="button"
              onClick={onSyncNow}
              className="ml-1 underline decoration-[#C5A25D] underline-offset-2 whitespace-nowrap font-medium text-[#DAC088]"
            >
              Sync now
            </button>
          )}
        </>
      )}
    </div>
  );
};
