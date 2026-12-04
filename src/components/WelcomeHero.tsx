import type {ReactNode} from 'react';
import {BookOpen, ChevronRight, MessageCircle} from 'lucide-react';
import {JULIA_PROFILE, QUICK_PROMPTS} from '../config/persona';
import type {QuickPrompt} from '../types/chat';
import {LatinCrossIcon} from './LatinCrossIcon';

interface WelcomeHeroProps {
  onSelectPrompt: (item: QuickPrompt) => void;
  composerSlot: ReactNode;
}

function renderShortcutIcon(id: string) {
  if (id === 'biblia') {
    return <BookOpen className="h-[19px] w-[19px]" strokeWidth={1.75} />;
  }
  if (id === 'conhecimento-cristao') {
    return <LatinCrossIcon className="h-[19px] w-[19px]" />;
  }
  return <MessageCircle className="h-[19px] w-[19px]" strokeWidth={1.75} />;
}

export function WelcomeHero({onSelectPrompt, composerSlot}: WelcomeHeroProps) {
  return (
    <div className="mx-auto flex w-full max-w-[700px] flex-1 flex-col items-center justify-center px-4 sm:px-6 py-6 sm:py-10">
      {/* Minimalist Christian AI Presentation */}
      <div className="flex flex-col items-center text-center">
        <span
          className="text-[12px] sm:text-[13px] font-semibold tracking-[0.26em] text-[#D4AF37] uppercase"
          style={{fontFamily: 'var(--font-brand)'}}
        >
          {JULIA_PROFILE.brand}
        </span>

        <p className="mt-2 max-w-[460px] text-[13.5px] sm:text-[14px] leading-relaxed text-[#B8B4AA]">
          {JULIA_PROFILE.brandSubtitle}
        </p>

        <div
          aria-hidden="true"
          className="my-4 h-px w-20 bg-gradient-to-r from-transparent via-[#D4AF37]/80 to-transparent"
        />

        <h2
          className="text-[28px] sm:text-[32px] font-bold leading-[1.2] tracking-[-0.02em] text-[#F7F4EC]"
          style={{textWrap: 'balance'}}
        >
          {JULIA_PROFILE.greetingHeadline}
        </h2>

        <p className="mt-1.5 text-[16px] sm:text-[17px] text-[#A8A49B]">
          {JULIA_PROFILE.greetingSubtext}
        </p>
      </div>

      {/* Primary Conversation Box (Centerpiece) */}
      <div className="mt-7 w-full">{composerSlot}</div>

      {/* Three Stacked Christian Knowledge Shortcuts */}
      <div
        aria-label="Sugestões iniciais"
        className="mt-6 flex w-full max-w-[640px] flex-col gap-3"
      >
        {QUICK_PROMPTS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectPrompt(item)}
            className="group flex w-full items-center gap-3.5 rounded-2xl border border-[#D4AF37]/[0.18] bg-[#121210]/90 px-3.5 py-3 text-left transition-all duration-150 hover:border-[#D4AF37]/45 hover:bg-[#191712] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37]/70"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/20 bg-[#1B1810] text-[#D4AF37] transition-colors group-hover:border-[#D4AF37]/40 group-hover:text-[#E8C872]">
              {renderShortcutIcon(item.id)}
            </span>

            <span className="min-w-0 flex-1">
              <span
                className="block text-[11px] font-semibold tracking-[0.12em] text-[#D4AF37] group-hover:text-[#E8C872] transition-colors"
                style={{fontFamily: 'var(--font-brand)'}}
              >
                {item.title}
              </span>
              <span className="mt-0.5 block text-[13.5px] leading-snug text-[#EAE6DC]/90">
                {item.description}
              </span>
            </span>

            <ChevronRight
              className="h-4 w-4 shrink-0 text-[#D4AF37]/80 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#E8C872]"
              strokeWidth={2}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
