import {useState} from 'react';
import {
  ArrowRight,
  BookOpen,
  BookText,
  ChevronRight,
  MessageSquarePlus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {JULIA_PROFILE} from '../config/persona';
import {BibleReader} from './BibleReader';
import {JuliaAvatar} from './JuliaAvatar';
import {LatinCrossIcon} from './LatinCrossIcon';
import {PWAInstallButton} from './PWAInstallButton';

interface BibleTabViewProps {
  onAskJulia: (prompt: string) => void;
}

type BibleViewMode = 'ler' | 'estudar';

const BIBLE_SUGGESTIONS = [
  {
    ref: 'Salmos 23',
    subtitle: 'O Senhor é o meu pastor',
    prompt: 'Júlia, leia e explique de forma clara e edificante o Salmo 23.',
  },
  {
    ref: 'João 3:16',
    subtitle: 'O amor de Deus e a vida eterna',
    prompt: 'Júlia, explique o contexto e a aplicação prática de João 3:16.',
  },
  {
    ref: 'Romanos 8:28-39',
    subtitle: 'Mais que vencedores em Cristo',
    prompt: 'Júlia, faça um resumo claro de Romanos 8:28-39 para meu devocional.',
  },
  {
    ref: 'Filipenses 4:6-7',
    subtitle: 'Paz diante da ansiedade',
    prompt: 'Júlia, como aplicar Filipenses 4:6-7 quando enfrentamos ansiedade?',
  },
  {
    ref: 'Provérbios 3:5-6',
    subtitle: 'Confiança e direção de Deus',
    prompt: 'Júlia, explique o ensinamento de Provérbios 3:5-6 para decisões do dia a dia.',
  },
  {
    ref: '1 Coríntios 13',
    subtitle: 'O caminho do amor cristão',
    prompt: 'Júlia, resuma os pontos principais de 1 Coríntios 13 sobre o amor.',
  },
];

export function BibleTabView({onAskJulia}: BibleTabViewProps) {
  const [mode, setMode] = useState<BibleViewMode>('ler');
  const [query, setQuery] = useState('');

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = query.trim();
    if (!cleaned) return;
    setQuery('');
    onAskJulia(
      `Júlia, pesquise e explique nas Escrituras sobre: "${cleaned}". Traga os principais versículos e uma aplicação prática clara.`,
    );
  };

  return (
    <div className="mx-auto w-full max-w-[780px] flex-1 px-4 sm:px-6 py-6 sm:py-7 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span
            className="text-[11.5px] font-semibold tracking-[0.22em] text-[#D4AF37] uppercase"
            style={{fontFamily: 'var(--font-brand)'}}
          >
            ESCRITURAS
          </span>
          <h2 className="mt-1.5 text-[24px] font-bold tracking-[-0.02em] text-[#F7F4EC]">
            Bíblia Sagrada
          </h2>
          <p className="mt-1 text-[13.5px] text-[#A8A49B]">
            {mode === 'ler'
              ? 'Leia os 66 livros completos, pesquise passagens e salve seus versículos favoritos.'
              : 'Digite um livro, capítulo, versículo ou tema para estudar com a Júlia.'}
          </p>
        </div>

        {/* 2-Mode Switcher inside the single BÍBLIA section */}
        <div
          role="tablist"
          aria-label="Modo da Bíblia"
          className="inline-grid grid-cols-2 rounded-xl border border-[#D4AF37]/25 bg-[#121210] p-1 self-start sm:self-auto shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'ler'}
            onClick={() => setMode('ler')}
            className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3.5 text-[13px] font-medium transition-all whitespace-nowrap ${
              mode === 'ler'
                ? 'reino-gold-gradient text-[#0A0B0E] font-semibold shadow-sm'
                : 'text-[#B8B4AA] hover:text-[#F4F1EA]'
            }`}
          >
            <BookText className="h-3.5 w-3.5" />
            <span>Ler a Bíblia</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'estudar'}
            onClick={() => setMode('estudar')}
            className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3.5 text-[13px] font-medium transition-all whitespace-nowrap ${
              mode === 'estudar'
                ? 'reino-gold-gradient text-[#0A0B0E] font-semibold shadow-sm'
                : 'text-[#B8B4AA] hover:text-[#F4F1EA]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Estudar a Bíblia</span>
          </button>
        </div>
      </div>

      {mode === 'ler' ? (
        <BibleReader onAskJulia={onAskJulia} />
      ) : (
        <div className="space-y-6">
          <form onSubmit={handleSearch} className="flex gap-2.5">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A968E]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ex.: Salmos 91, perdão, fé..."
                aria-label="Pesquisar na Bíblia"
                className="h-12 w-full rounded-xl border border-[#D4AF37]/25 bg-[#121210] pl-10 pr-4 text-[14.5px] text-[#F4F1EA] placeholder:text-[#9A968E]/75 focus:border-[#D4AF37]/60 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={!query.trim()}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl reino-gold-gradient px-4 text-[13.5px] font-semibold text-[#0A0B0E] transition-all hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <span>Buscar</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="space-y-2.5">
            <p className="text-[12px] font-medium tracking-[0.06em] text-[#9A968E] uppercase">
              Leituras e temas frequentes
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {BIBLE_SUGGESTIONS.map((item) => (
                <button
                  key={item.ref}
                  type="button"
                  onClick={() => onAskJulia(item.prompt)}
                  className="group flex items-center gap-3 rounded-2xl border border-[#D4AF37]/[0.18] bg-[#121210]/90 px-3.5 py-3 text-left transition-all hover:border-[#D4AF37]/45 hover:bg-[#191712]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/20 bg-[#1B1810] text-[#D4AF37]">
                    <BookOpen className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-semibold text-[#F4F1EA] group-hover:text-[#E8C872] transition-colors">
                      {item.ref}
                    </span>
                    <span className="block truncate text-[12.5px] text-[#9A968E]">
                      {item.subtitle}
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#D4AF37]/75" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface LearnTabViewProps {
  onAskJulia: (prompt: string) => void;
}

const CHRISTIAN_TOPICS = [
  {
    title: 'Quem é Jesus Cristo',
    description: 'Sua vida, ensinamentos, propósito e obra redentora.',
    prompt:
      'Júlia, explique de forma clara e bíblica quem é Jesus Cristo e por que Ele é o centro da fé cristã.',
  },
  {
    title: 'Pecado e Arrependimento',
    description: 'O que a Bíblia ensina sobre pecado, perdão e mudança de vida.',
    prompt:
      'Júlia, explique o significado bíblico de pecado e arrependimento genuíno de maneira prática.',
  },
  {
    title: 'Graça e Salvação',
    description: 'Como funciona a salvação pela graça mediante a fé.',
    prompt:
      'Júlia, explique o que a Bíblia ensina sobre graça e salvação em Cristo, citando referências.',
  },
  {
    title: 'Fé na Prática Diária',
    description: 'Como viver a fé cristã no trabalho, família e decisões.',
    prompt:
      'Júlia, me dê orientações práticas e bíblicas para fortalecer e viver a fé no dia a dia.',
  },
  {
    title: 'Oração e Vida Devocional',
    description: 'Passos simples para criar constância na oração e leitura.',
    prompt:
      'Júlia, como estruturar um momento diário simples e verdadeiro de oração e leitura bíblica?',
  },
  {
    title: 'Igreja, Ministérios e Serviço',
    description: 'Comunhão, dons espirituais e apoio à comunidade cristã.',
    prompt:
      'Júlia, o que a Bíblia ensina sobre comunhão na igreja e servir nos ministérios?',
  },
];

export function LearnTabView({onAskJulia}: LearnTabViewProps) {
  return (
    <div className="mx-auto w-full max-w-[720px] flex-1 px-4 sm:px-6 py-7 space-y-6">
      <div>
        <span
          className="text-[11.5px] font-semibold tracking-[0.22em] text-[#D4AF37] uppercase"
          style={{fontFamily: 'var(--font-brand)'}}
        >
          CONHECIMENTO CRISTÃO
        </span>
        <h2 className="mt-1.5 text-[24px] font-bold tracking-[-0.02em] text-[#F7F4EC]">
          Aprender os Fundamentos
        </h2>
        <p className="mt-1 text-[14px] text-[#A8A49B]">
          Escolha um tema abaixo para iniciar um estudo direto com a Júlia.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {CHRISTIAN_TOPICS.map((topic) => (
          <button
            key={topic.title}
            type="button"
            onClick={() => onAskJulia(topic.prompt)}
            className="group flex w-full items-center gap-3.5 rounded-2xl border border-[#D4AF37]/[0.18] bg-[#121210]/90 px-3.5 py-3.5 text-left transition-all hover:border-[#D4AF37]/45 hover:bg-[#191712]"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/20 bg-[#1B1810] text-[#D4AF37]">
              <LatinCrossIcon className="h-[19px] w-[19px]" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[14.5px] font-semibold text-[#F4F1EA] group-hover:text-[#E8C872] transition-colors">
                {topic.title}
              </span>
              <span className="mt-0.5 block text-[13px] leading-snug text-[#9A968E]">
                {topic.description}
              </span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#D4AF37]/80" />
          </button>
        ))}
      </div>
    </div>
  );
}

interface ProfileTabViewProps {
  conversationsCount: number;
  onStartNewChat: () => void;
  onClearHistory: () => void;
}

export function ProfileTabView({
  conversationsCount,
  onStartNewChat,
  onClearHistory,
}: ProfileTabViewProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="mx-auto w-full max-w-[720px] flex-1 px-4 sm:px-6 py-7 space-y-6">
      <div>
        <span
          className="text-[11.5px] font-semibold tracking-[0.22em] text-[#D4AF37] uppercase"
          style={{fontFamily: 'var(--font-brand)'}}
        >
          PERFIL & APP
        </span>
        <h2 className="mt-1.5 text-[24px] font-bold tracking-[-0.02em] text-[#F7F4EC]">
          {JULIA_PROFILE.brand}
        </h2>
        <p className="mt-1 text-[14px] text-[#A8A49B]">
          {JULIA_PROFILE.brandSubtitle}
        </p>
      </div>

      {/* Assistant Card */}
      <div className="flex items-center gap-4 rounded-2xl border border-[#D4AF37]/20 bg-[#121210]/95 p-4">
        <JuliaAvatar size="md" />
        <div className="min-w-0 flex-1">
          <p className="text-[15.5px] font-semibold text-[#F4F1EA]">
            {JULIA_PROFILE.name}
          </p>
          <p className="text-[13px] text-[#9A968E]">
            Assistente cristã · {conversationsCount}{' '}
            {conversationsCount === 1 ? 'conversa salva neste aparelho' : 'conversas salvas neste aparelho'}
          </p>
        </div>
      </div>

      {/* Install App / Shortcuts */}
      <div className="space-y-3 rounded-2xl border border-[#D4AF37]/[0.16] bg-[#121210]/90 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[14.5px] font-semibold text-[#F4F1EA]">
              Usar como aplicativo
            </p>
            <p className="text-[13px] text-[#9A968E]">
              Instale o ícone da Reino IA direto na tela inicial do celular ou PC.
            </p>
          </div>
          <PWAInstallButton />
        </div>
      </div>

      {/* Conversation Actions */}
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onStartNewChat}
          className="flex w-full items-center justify-between rounded-2xl border border-[#D4AF37]/25 bg-[#121210] px-4 py-3.5 text-left transition-colors hover:border-[#D4AF37]/50 hover:bg-[#191712]"
        >
          <span className="flex items-center gap-3 text-[14px] font-medium text-[#F4F1EA]">
            <MessageSquarePlus className="h-4 w-4 text-[#D4AF37]" />
            <span>Iniciar nova conversa com a Júlia</span>
          </span>
          <ChevronRight className="h-4 w-4 text-[#D4AF37]/80" />
        </button>

        {conversationsCount > 0 && (
          <div className="rounded-2xl border border-[#F4F1EA]/[0.08] bg-[#121210] px-4 py-3.5">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="flex w-full items-center justify-between text-left text-[14px] font-medium text-[#9A968E] transition-colors hover:text-red-300"
              >
                <span className="flex items-center gap-3">
                  <Trash2 className="h-4 w-4" />
                  <span>Apagar histórico salvo neste aparelho</span>
                </span>
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[13.5px] text-[#F4F1EA]">
                  Confirmar exclusão de todas as conversas locais?
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmClear(false);
                      onClearHistory();
                    }}
                    className="rounded-lg bg-red-500/20 px-3 py-1.5 text-[12.5px] font-medium text-red-200 hover:bg-red-500/30 transition-colors"
                  >
                    Apagar tudo
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-lg px-3 py-1.5 text-[12.5px] text-[#9A968E] hover:text-[#F4F1EA]"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
