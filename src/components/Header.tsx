import {Menu, SquarePen} from 'lucide-react';
import {JULIA_PROFILE} from '../config/persona';
import {JuliaAvatar} from './JuliaAvatar';

interface HeaderProps {
  isSidebarOpen: boolean;
  isStreaming: boolean;
  onToggleSidebar: () => void;
  onNewChat: () => void;
}

export function Header({
  isSidebarOpen,
  isStreaming,
  onToggleSidebar,
  onNewChat,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#D4AF37]/[0.12] bg-[#0B0B0D]/90 px-3 sm:px-5 backdrop-blur-md">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
        <button
          type="button"
          onClick={onToggleSidebar}
          className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#F4F1EA] transition-colors duration-150 hover:bg-[#171612] hover:text-[#E8C872] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37]/70 ${
            isSidebarOpen ? 'lg:hidden' : 'inline-flex'
          }`}
          title={isSidebarOpen ? 'Ocultar conversas' : 'Abrir conversas'}
          aria-label={isSidebarOpen ? 'Ocultar menu lateral' : 'Abrir menu lateral'}
        >
          <Menu className="h-[21px] w-[21px]" strokeWidth={1.85} />
        </button>

        <div className="flex min-w-0 items-center gap-3">
          <JuliaAvatar size="md" isStreaming={isStreaming} />
          <div className="min-w-0">
            <h1 className="truncate text-[15.5px] font-semibold leading-tight text-[#F4F1EA]">
              {JULIA_PROFILE.name}
            </h1>
            <p className="mt-0.5 truncate text-[12px] leading-tight text-[#9A968E]">
              {isStreaming ? (
                <span className="text-[#E8C872]">{JULIA_PROFILE.statusStreaming}...</span>
              ) : (
                <>
                  <span>{JULIA_PROFILE.role}</span>
                  <span className="mx-1.5 text-[#9A968E]/70" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#D4AF37] font-medium">{JULIA_PROFILE.brand}</span>
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onNewChat}
        title="Nova conversa"
        aria-label="Iniciar nova conversa"
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#E8C872] transition-colors duration-150 hover:bg-[#171612] hover:text-[#F4F1EA] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37]/70"
      >
        <SquarePen className="h-[19px] w-[19px]" strokeWidth={1.85} />
      </button>
    </header>
  );
}
