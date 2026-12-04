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
      className="fixed bottom-24 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-[#D4AF37]/35 bg-[#13151A]/95 px-4 py-2 text-[12.5px] font-medium text-[#E8C872] shadow-[0_12px_32px_rgba(0,0,0,0.65)] backdrop-blur-md whitespace-nowrap"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
      <span>Modo offline — Histórico local disponível</span>
    </div>
  );
}
