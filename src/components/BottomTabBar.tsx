import {BookOpen, MessageCircle, User} from 'lucide-react';
import {LatinCrossIcon} from './LatinCrossIcon';

export type AppTab = 'julia' | 'biblia' | 'aprender' | 'perfil';

interface BottomTabBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const TABS: Array<{id: AppTab; label: string}> = [
  {id: 'julia', label: 'Júlia'},
  {id: 'biblia', label: 'Bíblia'},
  {id: 'aprender', label: 'Aprender'},
  {id: 'perfil', label: 'Perfil'},
];

export function BottomTabBar({activeTab, onSelectTab}: BottomTabBarProps) {
  return (
    <nav
      aria-label="Navegação principal"
      className="lg:hidden shrink-0 border-t border-[#D4AF37]/[0.14] bg-[#0B0B0D]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-4 items-center px-2">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37]/70 ${
                isActive
                  ? 'text-[#D4AF37]'
                  : 'text-[#8F8B80] hover:text-[#F4F1EA]'
              }`}
            >
              {tab.id === 'julia' && (
                <MessageCircle className="h-[20px] w-[20px]" strokeWidth={isActive ? 2 : 1.75} />
              )}
              {tab.id === 'biblia' && (
                <BookOpen className="h-[20px] w-[20px]" strokeWidth={isActive ? 2 : 1.75} />
              )}
              {tab.id === 'aprender' && (
                <LatinCrossIcon className="h-[20px] w-[20px]" />
              )}
              {tab.id === 'perfil' && (
                <User className="h-[20px] w-[20px]" strokeWidth={isActive ? 2 : 1.75} />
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
