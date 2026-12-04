import {Menu, SquarePen} from 'lucide-react';
import {JULIA_PROFILE} from '../config/persona';
import {ReinoLogo} from './ReinoLogo';

interface HeaderProps {
  isSidebarOpen: boolean;
  isStreaming: boolean;
  onToggleSidebar: () => void;
  onNewChat: () => void;
  onGoHome?: () => void;
}

export function Header({
  isSidebarOpen,
  isStreaming,
  onToggleSidebar,
  onNewChat,
  onGoHome,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 shrink-0 border-b border-white/[0.08] reino-glass-bar">
      <div className="mx-auto flex h-14 max-w-[980px] items-center justify-between gap-3 px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            className={`inline-flex h-10 w-10 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl reino-btn-3d text-white hover:text-[#08BFC1] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#08BFC1] ${
              isSidebarOpen ? 'lg:hidden' : 'inline-flex'
            }`}
            title={isSidebarOpen ? 'Ocultar conversas' : 'Abrir conversas'}
            aria-label={isSidebarOpen ? 'Ocultar menu lateral' : 'Abrir menu lateral'}
          >
            <Menu className="h-[19px] w-[19px]" strokeWidth={1.85} />
          </button>

          <button
            type="button"
            onClick={onGoHome ?? onNewChat}
            className={`inline-flex min-h-[44px] min-w-0 items-center gap-2.5 rounded-lg px-1 py-1 text-center focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#08BFC1] ${
              isSidebarOpen ? 'lg:pl-1' : ''
            }`}
            aria-label="Reino IA — Ir para início"
          >
            <ReinoLogo compact />
            {isStreaming && (
              <span className="hidden sm:inline text-[11.5px] font-medium text-[#08BFC1] whitespace-nowrap">
                · {JULIA_PROFILE.statusStreaming}...
              </span>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={onNewChat}
          title="Nova conversa"
          aria-label="Iniciar nova conversa"
          className="inline-flex h-10 w-10 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl reino-btn-3d-gold text-[#C7A653] hover:text-[#E2C679] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#08BFC1]"
        >
          <SquarePen className="h-[18px] w-[18px]" strokeWidth={1.85} />
        </button>
      </div>
    </header>
  );
}
