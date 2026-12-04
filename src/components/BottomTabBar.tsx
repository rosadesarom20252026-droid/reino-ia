import {BookOpen, Home, Layers, User} from 'lucide-react';

export type AppTab = 'inicio' | 'biblioteca' | 'ferramentas' | 'perfil';

interface BottomTabBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const TABS: Array<{id: AppTab; label: string}> = [
  {id: 'inicio', label: 'Início'},
  {id: 'biblioteca', label: 'Biblioteca'},
  {id: 'ferramentas', label: 'Ferramentas'},
  {id: 'perfil', label: 'Perfil'},
];

export function BottomTabBar({activeTab, onSelectTab}: BottomTabBarProps) {
  return (
    <nav
      aria-label="Navegação principal"
      className="lg:hidden shrink-0 border-t border-white/[0.08] reino-glass-bar pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto grid h-[58px] max-w-lg grid-cols-4 items-center px-2">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#08BFC1] ${
                isActive
                  ? 'text-[#08BFC1]'
                  : 'text-[#9AA5B8] hover:text-white'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-[2px] w-8 rounded-full bg-[#08BFC1] shadow-[0_2px_10px_rgba(8,191,193,0.55)]"
                />
              )}
              {tab.id === 'inicio' && (
                <Home className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.1 : 1.75} />
              )}
              {tab.id === 'biblioteca' && (
                <BookOpen className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.1 : 1.75} />
              )}
              {tab.id === 'ferramentas' && (
                <Layers className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.1 : 1.75} />
              )}
              {tab.id === 'perfil' && (
                <User className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.1 : 1.75} />
              )}
              <span className="text-[11px] font-medium leading-none tracking-tight whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
