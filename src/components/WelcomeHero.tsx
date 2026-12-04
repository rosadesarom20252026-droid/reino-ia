import type {ReactNode} from 'react';
import {
  BookOpen,
  ChevronRight,
  HeartHandshake,
  Mic2,
  ScrollText,
  Shield,
} from 'lucide-react';
import {JULIA_PROFILE, QUICK_PROMPTS, REINO_KIDS_INFO} from '../config/persona';
import type {QuickPrompt} from '../types/chat';

interface WelcomeHeroProps {
  onSelectPrompt: (item: QuickPrompt) => void;
  onOpenReinoKids: () => void;
  composerSlot: ReactNode;
}

function renderShortcutIcon(id: string) {
  switch (id) {
    case 'estudar-biblia':
      return <BookOpen className="h-[18px] w-[18px]" strokeWidth={1.8} />;
    case 'preparar-pregacao':
      return <Mic2 className="h-[18px] w-[18px]" strokeWidth={1.8} />;
    case 'teologia':
      return <ScrollText className="h-[18px] w-[18px]" strokeWidth={1.8} />;
    case 'devocional':
    default:
      return <HeartHandshake className="h-[18px] w-[18px]" strokeWidth={1.8} />;
  }
}

export function WelcomeHero({
  onSelectPrompt,
  onOpenReinoKids,
  composerSlot,
}: WelcomeHeroProps) {
  return (
    <div className="reino-enter mx-auto flex w-full max-w-[700px] flex-1 flex-col items-center justify-start sm:justify-center px-4 sm:px-6 pt-6 pb-6 sm:py-9">
      {/* Greeting & Supporting Copy */}
      <div className="flex flex-col items-center text-center">
        <h2
          className="text-[26px] sm:text-[32px] font-bold leading-[1.18] tracking-[-0.02em] text-white"
          style={{textWrap: 'balance'}}
        >
          {JULIA_PROFILE.greetingHeadline}
        </h2>

        <p className="mt-2 max-w-[460px] text-[14px] sm:text-[15px] leading-relaxed text-[#B7C1D1]">
          {JULIA_PROFILE.greetingSubtext}
        </p>
      </div>

      {/* Primary Conversation Input */}
      <div className="mt-5 sm:mt-6 w-full">{composerSlot}</div>

      {/* 4 Functional Quick Accesses */}
      <div
        aria-label="Acessos rápidos"
        className="mt-5 grid w-full max-w-[640px] grid-cols-1 gap-2.5 sm:grid-cols-2"
      >
        {QUICK_PROMPTS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectPrompt(item)}
            className="group flex w-full items-center gap-3 rounded-2xl border border-white/[0.08] reino-glass-row px-3.5 py-3 text-left transition-all duration-200 hover:border-[#08BFC1]/40 active:scale-[0.992] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#08BFC1]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl reino-icon-tile-3d text-[#08BFC1] transition-colors duration-200 group-hover:border-[#08BFC1]/50 group-hover:text-[#33DCE0]">
              {renderShortcutIcon(item.id)}
            </span>

            <span className="min-w-0 flex-1">
              <span className="block text-[13.5px] font-semibold text-white transition-colors group-hover:text-[#33DCE0]">
                {item.title}
              </span>
              <span className="mt-0.5 block truncate text-[12px] text-[#9AA5B8]">
                {item.description}
              </span>
            </span>

            <ChevronRight
              className="h-4 w-4 shrink-0 text-[#8C97AB] transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-[#08BFC1]"
              strokeWidth={2}
            />
          </button>
        ))}
      </div>

      {/* Exclusive REINO KIDS Special Access Button */}
      <div className="mt-4 w-full max-w-[640px]">
        <button
          type="button"
          onClick={onOpenReinoKids}
          className="group flex w-full items-center gap-3.5 rounded-2xl border border-[#C7A653]/28 reino-glass-row px-4 py-3.5 text-left transition-all duration-200 hover:border-[#C7A653]/55 active:scale-[0.992] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C7A653]"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C7A653]/35 bg-[#1B212A] text-[#C7A653] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-colors group-hover:text-[#E2C679]">
            <Shield className="h-[19px] w-[19px]" strokeWidth={1.85} />
          </span>

          <span className="min-w-0 flex-1">
            <span
              className="block text-[12px] font-bold tracking-[0.14em] text-[#C7A653] uppercase group-hover:text-[#E2C679]"
              style={{fontFamily: 'var(--font-brand)'}}
            >
              {REINO_KIDS_INFO.title}
            </span>
            <span className="mt-0.5 block text-[12.5px] leading-snug text-[#D6DCE6]">
              {REINO_KIDS_INFO.description}
            </span>
          </span>

          <ChevronRight
            className="h-4 w-4 shrink-0 text-[#C7A653] transition-transform duration-150 group-hover:translate-x-0.5"
            strokeWidth={2}
          />
        </button>
      </div>
    </div>
  );
}
