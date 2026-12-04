import {useEffect, useState} from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  BookText,
  ChevronRight,
  Compass,
  HeartHandshake,
  History,
  Landmark,
  MessageSquare,
  MessageSquarePlus,
  Mic2,
  ScrollText,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {JULIA_PROFILE} from '../config/persona';
import {useBibleStorage} from '../hooks/useBibleFavorites';
import {searchBiblePassagesOrWords} from '../services/bibleService';
import type {BibleSearchResponse} from '../types/bible';
import type {Conversation} from '../types/chat';
import {BibleReader} from './BibleReader';
import {PWAInstallButton} from './PWAInstallButton';

export type LibrarySection = 'biblia' | 'estudos' | 'concordancia' | 'acervo';

interface LibraryTabViewProps {
  initialSection?: LibrarySection;
  onAskJulia: (prompt: string) => void;
}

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

export function LibraryTabView({
  initialSection = 'biblia',
  onAskJulia,
}: LibraryTabViewProps) {
  const {setPosition} = useBibleStorage();
  const [section, setSection] = useState<LibrarySection>(initialSection);

  // Study mode state
  const [studyQuery, setStudyQuery] = useState('');

  // Concordance mode state (reuses real /api/bible/search across 31,102 verses)
  const [concordanceQuery, setConcordanceQuery] = useState('');
  const [concordanceLoading, setConcordanceLoading] = useState(false);
  const [concordanceError, setConcordanceError] = useState<string | null>(null);
  const [concordanceResult, setConcordanceResult] = useState<BibleSearchResponse | null>(null);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  const handleStudySearch = (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = studyQuery.trim();
    if (!cleaned) return;
    setStudyQuery('');
    onAskJulia(
      `Júlia, pesquise e explique nas Escrituras sobre: "${cleaned}". Traga os principais versículos e uma aplicação prática clara.`,
    );
  };

  const handleConcordanceSearch = async (event: React.FormEvent) => {
    event.preventDefault();
    const q = concordanceQuery.trim();
    if (!q) return;
    setConcordanceLoading(true);
    setConcordanceError(null);
    try {
      const res = await searchBiblePassagesOrWords(q);
      setConcordanceResult(res);
    } catch (err) {
      setConcordanceError(
        err instanceof Error ? err.message : 'Erro ao consultar a concordância.',
      );
    } finally {
      setConcordanceLoading(false);
    }
  };

  const handleOpenConcordanceVerse = (bookId: string, chapter: number) => {
    setPosition(bookId, chapter);
    setSection('biblia');
  };

  return (
    <div className="reino-enter mx-auto w-full max-w-[820px] flex-1 px-4 sm:px-6 py-5 sm:py-7 space-y-5">
      <div className="space-y-3">
        <div>
          <span
            className="text-[11.5px] font-semibold tracking-[0.22em] text-[#C7A653] uppercase"
            style={{fontFamily: 'var(--font-brand)'}}
          >
            BIBLIOTECA CRISTÃ
          </span>
          <h2 className="mt-1 text-[23px] sm:text-[26px] font-bold tracking-[-0.02em] text-white">
            Escrituras & Conhecimento
          </h2>
          <p className="mt-1 text-[13.5px] text-[#B7C1D1]">
            Acesse a Bíblia completa, estudos bíblicos, concordância e o acervo da plataforma.
          </p>
        </div>

        {/* Biblioteca Sub-navigation */}
        <div
          role="tablist"
          aria-label="Seções da Biblioteca"
          className="flex flex-wrap gap-1.5 rounded-xl border border-white/[0.1] reino-glass-row p-1"
        >
          {(
            [
              {id: 'biblia', label: 'Bíblia', Icon: BookText},
              {id: 'estudos', label: 'Estudos bíblicos', Icon: Sparkles},
              {id: 'concordancia', label: 'Concordância', Icon: Search},
              {id: 'acervo', label: 'Atlas & História', Icon: Compass},
            ] as const
          ).map(({id, label, Icon}) => {
            const active = section === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSection(id)}
                className={`inline-flex h-9 flex-1 min-w-[110px] items-center justify-center gap-1.5 rounded-lg px-3 text-[12.5px] font-medium transition-all whitespace-nowrap ${
                  active
                    ? 'reino-btn-3d-turquoise text-[#091216] font-semibold'
                    : 'text-[#B7C1D1] hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {section === 'biblia' && <BibleReader onAskJulia={onAskJulia} />}

      {section === 'estudos' && (
        <div className="space-y-6">
          <form onSubmit={handleStudySearch} className="flex gap-2.5">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9AA5B8]" />
              <input
                type="text"
                value={studyQuery}
                onChange={(e) => setStudyQuery(e.target.value)}
                placeholder="Ex.: Salmos 91, perdão, fé..."
                aria-label="Estudar passagem ou tema com a Júlia"
                className="h-12 w-full rounded-xl border border-white/[0.12] reino-glass-vessel pl-10 pr-4 text-[14.5px] text-white placeholder:text-[#9AA5B8]/80 focus:border-[#08BFC1]/65 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={!studyQuery.trim()}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl reino-btn-3d-turquoise px-4 text-[13.5px] font-semibold text-[#091216] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <span>Estudar</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="space-y-2.5">
            <p className="text-[12px] font-medium tracking-[0.06em] text-[#9AA5B8] uppercase">
              Estudos bíblicos guiados
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {BIBLE_SUGGESTIONS.map((item) => (
                <button
                  key={item.ref}
                  type="button"
                  onClick={() => onAskJulia(item.prompt)}
                  className="group flex items-center gap-3 rounded-2xl border border-white/[0.08] reino-glass-row px-3.5 py-3 text-left transition-all hover:border-[#08BFC1]/40 active:scale-[0.992]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl reino-icon-tile-3d text-[#08BFC1] group-hover:text-[#33DCE0]">
                    <BookOpen className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-semibold text-[#C7A653] group-hover:text-[#E2C679] transition-colors">
                      {item.ref}
                    </span>
                    <span className="block truncate text-[12.5px] text-[#C4CCD8]">
                      {item.subtitle}
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#9AA5B8] transition-all group-hover:translate-x-0.5 group-hover:text-[#C7A653]" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {section === 'concordancia' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-white/[0.09] reino-glass-vessel p-4 sm:p-5 space-y-4">
            <div>
              <h3 className="text-[15.5px] font-semibold text-white">
                Concordância bíblica
              </h3>
              <p className="mt-0.5 text-[13px] text-[#B7C1D1]">
                Encontre palavras, expressões e referências em todos os 66 livros da Bíblia
                integrada.
              </p>
            </div>

            <form onSubmit={(e) => void handleConcordanceSearch(e)} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9AA5B8]" />
                <input
                  type="text"
                  value={concordanceQuery}
                  onChange={(e) => setConcordanceQuery(e.target.value)}
                  placeholder="Ex.: graça, pastor, aliança, João 3:16..."
                  aria-label="Pesquisar palavra na concordância bíblica"
                  className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#121720] pl-10 pr-3 text-[14px] text-white placeholder:text-[#9AA5B8]/75 focus:border-[#08BFC1]/65 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={!concordanceQuery.trim() || concordanceLoading}
                className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl reino-btn-3d-turquoise px-4 text-[13.5px] font-semibold text-[#091216] disabled:opacity-50"
              >
                {concordanceLoading ? 'Buscando...' : 'Pesquisar'}
              </button>
            </form>

            {concordanceError && (
              <p className="text-[13px] text-red-300">{concordanceError}</p>
            )}

            {concordanceResult && (
              <div className="space-y-3 pt-1">
                <p className="text-[12.5px] text-[#9AA5B8] tabular-nums">
                  {concordanceResult.total === 0
                    ? `Nenhuma ocorrência encontrada para "${concordanceResult.query}".`
                    : `${concordanceResult.total} ${
                        concordanceResult.total === 1
                          ? 'ocorrência encontrada'
                          : 'ocorrências encontradas'
                      }${concordanceResult.total > concordanceResult.results.length ? ` (exibindo as ${concordanceResult.results.length} primeiras)` : ''}`}
                </p>

                {concordanceResult.results.length > 0 && (
                  <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                    {concordanceResult.results.map((hit) => (
                      <button
                        key={`${hit.bookId}-${hit.chapter}-${hit.verse}`}
                        type="button"
                        onClick={() => handleOpenConcordanceVerse(hit.bookId, hit.chapter)}
                        className="w-full rounded-xl border border-white/[0.08] bg-[#161C27]/85 p-3.5 text-left transition-colors hover:border-[#08BFC1]/40 hover:bg-[#1B2331]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-semibold text-[#C7A653]">
                            {hit.bookName} {hit.chapter}:{hit.verse}
                          </span>
                          <span className="text-[11.5px] text-[#08BFC1]">
                            Abrir capítulo
                          </span>
                        </div>
                        <p className="mt-1 text-[13.5px] leading-relaxed text-[#EDF2F9]">
                          {hit.text}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {section === 'acervo' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.08] reino-glass-row p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl reino-icon-tile-3d text-[#08BFC1]">
                <Compass className="h-[19px] w-[19px]" strokeWidth={1.8} />
              </span>
              <span className="text-[11.5px] font-medium text-[#C7A653]">
                Em preparação
              </span>
            </div>
            <h3 className="text-[15.5px] font-semibold text-white">
              Atlas Bíblico
            </h3>
            <p className="text-[13px] leading-relaxed text-[#B7C1D1]">
              Mapas interativos, rotas de Israel, viagens missionárias e geografia dos
              acontecimentos bíblicos em estruturação para a próxima etapa.
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] reino-glass-row p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl reino-icon-tile-3d text-[#08BFC1]">
                <Landmark className="h-[19px] w-[19px]" strokeWidth={1.8} />
              </span>
              <span className="text-[11.5px] font-medium text-[#C7A653]">
                Em preparação
              </span>
            </div>
            <h3 className="text-[15.5px] font-semibold text-white">
              História da Igreja
            </h3>
            <p className="text-[13px] leading-relaxed text-[#B7C1D1]">
              Linha do tempo da Igreja primitiva, concílios, Reforma e movimentos
              cristãos históricos organizada para implementação futura.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

interface ToolsTabViewProps {
  onAskJulia: (prompt: string) => void;
}

const ACTIVE_AI_TOOLS = [
  {
    title: 'Preparador de pregações',
    description: 'Estruture tema, texto-base, esboço e aplicação com apoio da IA.',
    Icon: Mic2,
    prompt:
      'Olá! Quero usar o Preparador de Pregações. Ajude-me a construir um esboço bíblico claro com introdução, pontos principais, referências e aplicação prática. Qual tema ou texto devemos trabalhar?',
  },
  {
    title: 'Estudos teológicos',
    description: 'Aprofunde doutrinas cristãs e fundamentos bíblicos com clareza.',
    Icon: ScrollText,
    prompt:
      'Olá! Gostaria de iniciar um estudo teológico estruturado com base nas Escrituras. Qual doutrina ou tema bíblico podemos analisar?',
  },
  {
    title: 'Exegese bíblica',
    description: 'Analise contexto histórico, estrutura e sentido original do texto.',
    Icon: BookOpen,
    prompt:
      'Olá! Quero fazer uma análise exegética de uma passagem bíblica, observando contexto histórico, literário, termos-chave e aplicação fiel. Qual passagem deseja examinar?',
  },
  {
    title: 'Devocionais',
    description: 'Gere reflexões diárias objetivas com leitura bíblica e oração.',
    Icon: HeartHandshake,
    prompt:
      'Olá! Prepare um devocional cristão edificante com leitura bíblica, reflexão prática e um direcionamento de oração para hoje.',
  },
];

const UPCOMING_MINISTRY_MODULES = [
  {
    title: 'Discipulado',
    description: 'Trilhas estruturadas para acompanhamento de novos convertidos e grupos.',
  },
  {
    title: 'Preparação de cultos',
    description: 'Organização de liturgia, leituras e momentos ministeriais da igreja.',
  },
  {
    title: 'Evangelismo',
    description: 'Materiais e roteiros práticos para compartilhamento do Evangelho.',
  },
  {
    title: 'Formação de líderes',
    description: 'Capacitação bíblica e prática para liderança e serviço cristão.',
  },
  {
    title: 'Escola Bíblica',
    description: 'Planos de aula e apoio didático para turmas e professores.',
  },
];

export function ToolsTabView({onAskJulia}: ToolsTabViewProps) {
  return (
    <div className="reino-enter mx-auto w-full max-w-[820px] flex-1 px-4 sm:px-6 py-6 sm:py-7 space-y-6">
      <div>
        <span
          className="text-[11.5px] font-semibold tracking-[0.22em] text-[#C7A653] uppercase"
          style={{fontFamily: 'var(--font-brand)'}}
        >
          FERRAMENTAS MINISTERIAIS
        </span>
        <h2 className="mt-1 text-[23px] sm:text-[26px] font-bold tracking-[-0.02em] text-white">
          Recursos para o Ministério
        </h2>
        <p className="mt-1 text-[14px] text-[#B7C1D1]">
          Utilize os assistentes ativos com a IA ou acompanhe os módulos em preparação.
        </p>
      </div>

      {/* Active AI-powered tools */}
      <section className="space-y-3" aria-label="Recursos ativos com IA">
        <p className="text-[12px] font-medium tracking-[0.06em] text-[#08BFC1] uppercase">
          Ativos via conversa com a IA
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {ACTIVE_AI_TOOLS.map(({title, description, Icon, prompt}) => (
            <button
              key={title}
              type="button"
              onClick={() => onAskJulia(prompt)}
              className="group flex w-full items-center gap-3.5 rounded-2xl border border-white/[0.08] reino-glass-row px-4 py-3.5 text-left transition-all hover:border-[#08BFC1]/45 active:scale-[0.992]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl reino-icon-tile-3d text-[#08BFC1] group-hover:text-[#33DCE0]">
                <Icon className="h-[19px] w-[19px]" strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-semibold text-white group-hover:text-[#33DCE0] transition-colors">
                  {title}
                </span>
                <span className="mt-0.5 block text-[12.5px] leading-snug text-[#B7C1D1]">
                  {description}
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#8C97AB] transition-all group-hover:translate-x-0.5 group-hover:text-[#08BFC1]" />
            </button>
          ))}
        </div>
      </section>

      {/* Upcoming dedicated ministry modules (honest roadmap layout, no fake launch buttons) */}
      <section className="space-y-3" aria-label="Módulos em preparação">
        <p className="text-[12px] font-medium tracking-[0.06em] text-[#9AA5B8] uppercase">
          Módulos dedicados em preparação
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {UPCOMING_MINISTRY_MODULES.map((mod) => (
            <div
              key={mod.title}
              className="rounded-2xl border border-white/[0.07] bg-[#141922]/70 px-4 py-3.5 space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14px] font-semibold text-white/90">
                  {mod.title}
                </span>
                <span className="text-[11px] font-medium text-[#C7A653]">
                  Em preparação
                </span>
              </div>
              <p className="text-[12.5px] leading-snug text-[#9AA5B8]">
                {mod.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

interface ProfileTabViewProps {
  conversations: Conversation[];
  onSelectConversation: (id: string) => void;
  onOpenBibleFavorite: (bookId: string, chapter: number) => void;
  onStartNewChat: () => void;
  onClearHistory: () => void;
}

export function ProfileTabView({
  conversations,
  onSelectConversation,
  onOpenBibleFavorite,
  onStartNewChat,
  onClearHistory,
}: ProfileTabViewProps) {
  const {favorites} = useBibleStorage();
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="reino-enter mx-auto w-full max-w-[780px] flex-1 px-4 sm:px-6 py-6 sm:py-7 space-y-6">
      <div>
        <span
          className="text-[11.5px] font-semibold tracking-[0.22em] text-[#C7A653] uppercase"
          style={{fontFamily: 'var(--font-brand)'}}
        >
          PERFIL & ÁREA PESSOAL
        </span>
        <h2 className="mt-1 text-[23px] sm:text-[26px] font-bold tracking-[-0.02em] text-white">
          {JULIA_PROFILE.brand}
        </h2>
        <p className="mt-1 text-[14px] text-[#B7C1D1]">
          Gerencie suas conversas, versículos favoritos e configurações deste aparelho.
        </p>
      </div>

      {/* Real Personal Storage: Histórico de conversas */}
      <section className="rounded-2xl border border-white/[0.09] reino-glass-vessel p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <History className="h-4 w-4 text-[#08BFC1]" />
            <h3 className="text-[15px] font-semibold text-white">
              Histórico de conversas
            </h3>
          </div>
          <span className="text-[12.5px] font-medium tabular-nums text-[#C7A653]">
            {conversations.length}{' '}
            {conversations.length === 1 ? 'salva' : 'salvas'}
          </span>
        </div>

        {conversations.length === 0 ? (
          <p className="text-[13px] text-[#9AA5B8]">
            Nenhuma conversa salva neste aparelho ainda.
          </p>
        ) : (
          <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
            {conversations.slice(0, 6).map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => onSelectConversation(conv.id)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#151B25]/85 px-3 py-2.5 text-left transition-colors hover:border-[#08BFC1]/40 hover:bg-[#192130]"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <MessageSquare className="h-3.5 w-3.5 shrink-0 text-[#08BFC1]" />
                  <span className="truncate text-[13px] text-white">
                    {conv.title}
                  </span>
                </span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#8C97AB]" />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Real Personal Storage: Versículos Favoritos */}
      <section className="rounded-2xl border border-white/[0.09] reino-glass-vessel p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Bookmark className="h-4 w-4 text-[#C7A653]" />
            <h3 className="text-[15px] font-semibold text-white">
              Favoritos
            </h3>
          </div>
          <span className="text-[12.5px] font-medium tabular-nums text-[#C7A653]">
            {favorites.length}{' '}
            {favorites.length === 1 ? 'versículo' : 'versículos'}
          </span>
        </div>

        {favorites.length === 0 ? (
          <p className="text-[13px] text-[#9AA5B8]">
            Marque versículos na Biblioteca para acessá-los rapidamente aqui.
          </p>
        ) : (
          <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
            {favorites.slice(0, 6).map((fav) => (
              <button
                key={fav.key}
                type="button"
                onClick={() => onOpenBibleFavorite(fav.bookId, fav.chapter)}
                className="w-full rounded-xl border border-white/[0.06] bg-[#151B25]/85 p-3 text-left transition-colors hover:border-[#08BFC1]/40 hover:bg-[#192130]"
              >
                <span className="block text-[12.5px] font-semibold text-[#C7A653]">
                  {fav.bookName} {fav.chapter}:{fav.verse}
                </span>
                <span className="mt-1 block line-clamp-2 text-[13px] text-[#E2E8F0]">
                  {fav.text}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Honest roadmap sections for not-yet-implemented personal storage */}
      <section className="space-y-2.5" aria-label="Recursos pessoais em preparação">
        <p className="text-[12px] font-medium tracking-[0.06em] text-[#9AA5B8] uppercase">
          Em preparação para futuras atualizações
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {[
            {
              title: 'Estudos salvos',
              desc: 'Biblioteca pessoal de estudos anotados.',
            },
            {
              title: 'Pregações salvas',
              desc: 'Arquivo organizado de sermões e esboços.',
            },
            {
              title: 'Planos de leitura',
              desc: 'Acompanhamento de planos bíblicos anuais.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-white/[0.07] bg-[#141922]/70 p-3.5 space-y-1"
            >
              <p className="text-[13.5px] font-semibold text-white/90">{item.title}</p>
              <p className="text-[12px] text-[#9AA5B8]">{item.desc}</p>
              <p className="pt-0.5 text-[11px] font-medium text-[#C7A653]">
                Em preparação
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Preferências & Configurações (Real Device Controls) */}
      <section className="space-y-3" aria-label="Preferências e configurações">
        <p className="text-[12px] font-medium tracking-[0.06em] text-[#9AA5B8] uppercase">
          Preferências e configurações
        </p>

        <div className="space-y-2 rounded-2xl border border-white/[0.08] reino-glass-row p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[14px] font-semibold text-white">
                Aplicativo no aparelho
              </p>
              <p className="text-[12.5px] text-[#B7C1D1]">
                Armazenamento local ativo neste navegador · sem coleta em nuvem.
              </p>
            </div>
            <PWAInstallButton />
          </div>
        </div>

        <button
          type="button"
          onClick={onStartNewChat}
          className="group flex w-full items-center justify-between rounded-2xl border border-white/[0.08] reino-glass-row px-4 py-3.5 text-left transition-all hover:border-[#08BFC1]/40 active:scale-[0.992]"
        >
          <span className="flex items-center gap-3 text-[14px] font-medium text-white">
            <MessageSquarePlus className="h-4 w-4 text-[#08BFC1]" />
            <span>Iniciar nova conversa</span>
          </span>
          <ChevronRight className="h-4 w-4 text-[#9AA5B8] group-hover:text-[#C7A653]" />
        </button>

        {conversations.length > 0 && (
          <div className="rounded-2xl border border-white/[0.08] reino-glass-row px-4 py-3.5">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="flex w-full items-center justify-between text-left text-[14px] font-medium text-[#B7C1D1] transition-colors hover:text-red-300"
              >
                <span className="flex items-center gap-3">
                  <Trash2 className="h-4 w-4" />
                  <span>Apagar histórico salvo neste aparelho</span>
                </span>
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[13.5px] text-white">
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
                    className="rounded-lg px-3 py-1.5 text-[12.5px] text-[#9AA5B8] hover:text-white"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
