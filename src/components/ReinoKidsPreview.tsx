import {ArrowLeft, Shield} from 'lucide-react';
import {REINO_KIDS_INFO} from '../config/persona';

interface ReinoKidsPreviewProps {
  onBack: () => void;
}

export function ReinoKidsPreview({onBack}: ReinoKidsPreviewProps) {
  return (
    <div className="reino-enter mx-auto flex w-full max-w-[640px] flex-1 flex-col justify-center px-4 sm:px-6 py-8">
      <div className="rounded-3xl border border-[#C7A653]/28 reino-glass-vessel p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#C7A653]/40 bg-[#1B222C] text-[#C7A653] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
            <Shield className="h-6 w-6" strokeWidth={1.85} />
          </div>

          <div className="min-w-0">
            <span
              className="text-[11px] font-semibold tracking-[0.2em] text-[#C7A653] uppercase"
              style={{fontFamily: 'var(--font-brand)'}}
            >
              Acesso especial · Em preparação
            </span>
            <h2 className="mt-1 text-[24px] sm:text-[26px] font-bold tracking-[-0.02em] text-white">
              {REINO_KIDS_INFO.title}
            </h2>
          </div>
        </div>

        <p className="text-[15.5px] leading-relaxed text-[#E5EBF3]">
          {REINO_KIDS_INFO.description}
        </p>

        <div className="rounded-2xl border border-white/[0.08] reino-glass-row p-4 space-y-2">
          <p className="text-[13.5px] font-medium text-[#08BFC1]">
            Espaço reservado para a próxima etapa da plataforma
          </p>
          <p className="text-[13.5px] leading-relaxed text-[#B7C1D1]">
            A área infantil será desenvolvida posteriormente em uma etapa dedicada, com
            arquitetura, linguagem e recursos próprios antes de ser liberada para uso das
            crianças.
          </p>
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-11 items-center gap-2 rounded-xl reino-btn-3d px-4 text-[13.5px] font-medium text-white hover:text-[#33DCE0]"
          >
            <ArrowLeft className="h-4 w-4 text-[#08BFC1]" />
            <span>Voltar para o início</span>
          </button>
        </div>
      </div>
    </div>
  );
}
