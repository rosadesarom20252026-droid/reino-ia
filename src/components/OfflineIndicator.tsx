import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-[#08BFC1]/40 reino-glass-panel px-4 py-2 text-[12.5px] font-medium text-[#34E2E4] shadow-[0_12px_32px_rgba(4,7,14,0.75)] whitespace-nowrap"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-[#C7A653]" />
      <span>Modo offline — Histórico local disponível</span>
    </div>
  );
}
