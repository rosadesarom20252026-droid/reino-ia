import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  MessageCircle,
  Search,
  Share2,
  X,
} from 'lucide-react';
import {useBibleStorage} from '../hooks/useBibleFavorites';
import {
  fetchBibleBooks,
  fetchBibleChapter,
  searchBiblePassagesOrWords,
} from '../services/bibleService';
import type {
  BibleBookSummary,
  BibleChapterData,
  BibleSearchResponse,
  BibleTranslationMeta,
} from '../types/bible';

interface BibleReaderProps {
  onAskJulia: (prompt: string) => void;
}

type ReaderOverlay = 'none' | 'picker' | 'search' | 'favorites';
type TestamentFilter = 'ALL' | 'AT' | 'NT';

export function BibleReader({onAskJulia}: BibleReaderProps) {
  const {favorites, position, setPosition, isFavorite, toggleFavorite} = useBibleStorage();

  const [books, setBooks] = useState<BibleBookSummary[]>([]);
  const [translation, setTranslation] = useState<BibleTranslationMeta | null>(null);
  const [chapterData, setChapterData] = useState<BibleChapterData | null>(null);
  const [loadingChapter, setLoadingChapter] = useState(true);
  const [chapterError, setChapterError] = useState<string | null>(null);

  const [overlay, setOverlay] = useState<ReaderOverlay>('none');
  const [pickerBook, setPickerBook] = useState<BibleBookSummary | null>(null);
  const [testamentFilter, setTestamentFilter] = useState<TestamentFilter>('ALL');
  const [bookFilterQuery, setBookFilterQuery] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState<BibleSearchResponse | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [selectedVerseNum, setSelectedVerseNum] = useState<number | null>(null);
  const [highlightedVerse, setHighlightedVerse] = useState<number | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const verseRefs = useRef<Map<number, HTMLElement>>(new Map());
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((text: string) => {
    setToastMsg(text);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchBibleBooks()
      .then((res) => {
        if (!active) return;
        setBooks(res.books);
        setTranslation(res.translation);
      })
      .catch(() => {
        // Handled cleanly if chapter fetch fails
      });
    return () => {
      active = false;
    };
  }, []);

  const loadChapter = useCallback(
    async (bookId: string, chapter: number, focusVerse?: number) => {
      setLoadingChapter(true);
      setChapterError(null);
      setSelectedVerseNum(focusVerse ?? null);
      setHighlightedVerse(focusVerse ?? null);
      try {
        const data = await fetchBibleChapter(bookId, chapter);
        setChapterData(data);
        setPosition(data.book.id, data.chapter);
      } catch (err) {
        setChapterError(
          err instanceof Error
            ? err.message
            : 'Não foi possível carregar este capítulo.',
        );
      } finally {
        setLoadingChapter(false);
      }
    },
    [setPosition],
  );

  useEffect(() => {
    void loadChapter(position.bookId, position.chapter);
    // Load initial saved position on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!highlightedVerse || loadingChapter) return;
    const targetEl = verseRefs.current.get(highlightedVerse);
    if (targetEl) {
      targetEl.scrollIntoView({behavior: 'smooth', block: 'center'});
    }
  }, [highlightedVerse, loadingChapter, chapterData]);

  const filteredBooks = useMemo(() => {
    const norm = bookFilterQuery
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

    return books.filter((b) => {
      if (testamentFilter !== 'ALL' && b.testament !== testamentFilter) {
        return false;
      }
      if (!norm) return true;
      const bNorm = b.name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
      return bNorm.includes(norm) || b.shortName.toLowerCase().includes(norm);
    });
  }, [books, bookFilterQuery, testamentFilter]);

  const openBookPicker = (preselectCurrentChapters = false) => {
    setBookFilterQuery('');
    if (preselectCurrentChapters && chapterData) {
      setPickerBook(chapterData.book);
    } else {
      setPickerBook(null);
    }
    setOverlay('picker');
  };

  const handleCopyVerse = async (
    bookName: string,
    chapter: number,
    verse: number,
    text: string,
  ) => {
    const formatted = `"${text}" — ${bookName} ${chapter}:${verse} (Bíblia Livre)`;
    try {
      await navigator.clipboard.writeText(formatted);
      showToast(`${bookName} ${chapter}:${verse} copiado`);
    } catch {
      showToast('Não foi possível copiar automaticamente');
    }
  };

  const handleShareVerse = async (
    bookName: string,
    chapter: number,
    verse: number,
    text: string,
  ) => {
    const formatted = `"${text}"\n— ${bookName} ${chapter}:${verse} (Bíblia Livre · Reino IA)`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${bookName} ${chapter}:${verse}`,
          text: formatted,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }
    try {
      await navigator.clipboard.writeText(formatted);
      showToast('Versículo copiado para compartilhar');
    } catch {
      showToast('Compartilhamento indisponível neste navegador');
    }
  };

  const handleSearchSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchLoading(true);
    setSearchError(null);
    try {
      const res = await searchBiblePassagesOrWords(q);
      setSearchResult(res);
    } catch (err) {
      setSearchError(
        err instanceof Error ? err.message : 'Erro ao pesquisar na Bíblia.',
      );
    } finally {
      setSearchLoading(false);
    }
  };

  const jumpToPassage = (bookId: string, chapter: number, verse?: number) => {
    setOverlay('none');
    void loadChapter(bookId, chapter, verse);
  };

  return (
    <div className="space-y-4">
      {/* Reader Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.09] reino-glass-row p-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openBookPicker(false)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl reino-btn-3d px-3.5 text-[13.5px] font-semibold text-white hover:text-[#33DCE0]"
          >
            <BookOpen className="h-4 w-4 text-[#08BFC1]" />
            <span>{chapterData?.book.name ?? 'Livros'}</span>
            <ChevronDown className="h-3.5 w-3.5 text-[#08BFC1]/80" />
          </button>

          <button
            type="button"
            onClick={() => openBookPicker(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl reino-btn-3d-gold px-3 text-[13.5px] font-medium text-[#C7A653] hover:text-[#E2C679]"
          >
            <span>Cap. {chapterData?.chapter ?? position.chapter}</span>
            <ChevronDown className="h-3.5 w-3.5 text-[#C7A653]/85" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setOverlay((prev) => (prev === 'search' ? 'none' : 'search'))}
            aria-pressed={overlay === 'search'}
            className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-[13px] font-medium transition-colors ${
              overlay === 'search'
                ? 'border-[#08BFC1]/45 bg-[#08BFC1]/14 text-[#33DCE0]'
                : 'border-transparent text-[#B7C1D1] hover:bg-white/[0.05] hover:text-white'
            }`}
          >
            <Search className="h-4 w-4" />
            <span>Buscar</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setOverlay((prev) => (prev === 'favorites' ? 'none' : 'favorites'))
            }
            aria-pressed={overlay === 'favorites'}
            className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-[13px] font-medium transition-colors ${
              overlay === 'favorites'
                ? 'border-[#08BFC1]/45 bg-[#08BFC1]/14 text-[#33DCE0]'
                : 'border-transparent text-[#B7C1D1] hover:bg-white/[0.05] hover:text-white'
            }`}
          >
            <Bookmark className="h-4 w-4" />
            <span>Favoritos</span>
            {favorites.length > 0 && (
              <span className="text-[11.5px] font-semibold tabular-nums text-[#C7A653]">
                ({favorites.length})
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Inline Toast Feedback */}
      {toastMsg && (
        <div
          role="status"
          className="flex items-center justify-center gap-2 rounded-xl border border-[#08BFC1]/30 bg-[#14232C] px-3.5 py-2 text-[13px] font-medium text-[#33DCE0]"
        >
          <Check className="h-3.5 w-3.5" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Book & Chapter Picker Panel */}
      {overlay === 'picker' && (
        <section
          aria-label="Selecionar livro e capítulo"
          className="rounded-2xl border border-white/[0.12] reino-glass-panel p-4 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            {pickerBook ? (
              <button
                type="button"
                onClick={() => setPickerBook(null)}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#08BFC1] hover:text-[#33DCE0]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Voltar aos 66 livros</span>
              </button>
            ) : (
              <h3 className="text-[15px] font-semibold text-white">
                Escolha o livro bíblico
              </h3>
            )}

            <button
              type="button"
              onClick={() => setOverlay('none')}
              aria-label="Fechar seletor"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#9AA5B8] hover:bg-white/[0.07] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {pickerBook ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[14.5px] font-semibold text-[#C7A653]">
                  {pickerBook.name} · {pickerBook.chaptersCount}{' '}
                  {pickerBook.chaptersCount === 1 ? 'capítulo' : 'capítulos'}
                </p>
                <span className="text-[12px] text-[#9AA5B8]">
                  {pickerBook.testament === 'AT'
                    ? 'Antigo Testamento'
                    : 'Novo Testamento'}
                </span>
              </div>

              <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2 max-h-[320px] overflow-y-auto pr-1">
                {Array.from({length: pickerBook.chaptersCount}, (_, i) => i + 1).map(
                  (num) => {
                    const isCurrent =
                      chapterData?.book.id === pickerBook.id &&
                      chapterData?.chapter === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => jumpToPassage(pickerBook.id, num)}
                        className={`flex h-11 items-center justify-center rounded-xl text-[13.5px] font-medium tabular-nums transition-all ${
                          isCurrent
                            ? 'reino-btn-3d-turquoise text-[#091216] font-semibold'
                            : 'reino-btn-3d text-white hover:text-[#33DCE0]'
                        }`}
                      >
                        {num}
                      </button>
                    );
                  },
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9AA5B8]" />
                  <input
                    type="text"
                    value={bookFilterQuery}
                    onChange={(e) => setBookFilterQuery(e.target.value)}
                    placeholder="Filtrar livro (ex.: Salmos, João...)"
                    aria-label="Filtrar livros da Bíblia"
                    className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#121720] pl-9 pr-3 text-[13.5px] text-white placeholder:text-[#9AA5B8]/75 focus:border-[#08BFC1]/65 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1 rounded-xl border border-white/[0.1] bg-[#121720] p-1">
                  {(
                    [
                      {id: 'ALL', label: 'Todos (66)'},
                      {id: 'AT', label: 'Antigo (39)'},
                      {id: 'NT', label: 'Novo (27)'},
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTestamentFilter(item.id)}
                      className={`rounded-lg px-2.5 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap ${
                        testamentFilter === item.id
                          ? 'reino-btn-3d-turquoise text-[#091216] font-semibold'
                          : 'text-[#B7C1D1] hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[340px] overflow-y-auto pr-1">
                {filteredBooks.map((book) => {
                  const isCurrent = chapterData?.book.id === book.id;
                  return (
                    <button
                      key={book.id}
                      type="button"
                      onClick={() => setPickerBook(book)}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                        isCurrent
                          ? 'border-[#08BFC1]/55 bg-[#08BFC1]/14 text-[#33DCE0]'
                          : 'border-white/[0.08] bg-[#161C27]/85 text-white hover:border-[#08BFC1]/35 hover:bg-[#1B2331]'
                      }`}
                    >
                      <span className="truncate text-[13.5px] font-medium">
                        {book.name}
                      </span>
                      <span className="shrink-0 text-[11.5px] tabular-nums text-[#9AA5B8]">
                        {book.chaptersCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Search Panel */}
      {overlay === 'search' && (
        <section
          aria-label="Pesquisar na Bíblia Sagrada"
          className="rounded-2xl border border-white/[0.12] reino-glass-panel p-4 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[15px] font-semibold text-white">
              Pesquisar palavras ou passagens
            </h3>
            <button
              type="button"
              onClick={() => setOverlay('none')}
              aria-label="Fechar busca"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#9AA5B8] hover:bg-white/[0.07] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={(e) => void handleSearchSubmit(e)} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9AA5B8]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ex.: João 3:16, Salmos 23, misericórdia..."
                aria-label="Buscar palavra ou passagem bíblica"
                className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#121720] pl-9 pr-3 text-[14px] text-white placeholder:text-[#9AA5B8]/75 focus:border-[#08BFC1]/65 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={!searchQuery.trim() || searchLoading}
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl reino-btn-3d-turquoise px-4 text-[13.5px] font-semibold text-[#091216] disabled:opacity-50"
            >
              {searchLoading ? 'Buscando...' : 'Buscar'}
            </button>
          </form>

          {searchError && (
            <p className="text-[13px] text-red-300">{searchError}</p>
          )}

          {searchResult && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#9AA5B8]">
                <span>
                  {searchResult.total === 0
                    ? `Nenhum versículo encontrado para "${searchResult.query}".`
                    : `${searchResult.total} ${
                        searchResult.total === 1 ? 'resultado encontrado' : 'resultados encontrados'
                      }${searchResult.total > searchResult.results.length ? ` (mostrando os primeiros ${searchResult.results.length})` : ''}`}
                </span>

                {searchResult.target && (
                  <button
                    type="button"
                    onClick={() =>
                      jumpToPassage(
                        searchResult.target!.bookId,
                        searchResult.target!.chapter,
                        searchResult.target!.verseStart,
                      )
                    }
                    className="inline-flex items-center gap-1 text-[#08BFC1] font-medium hover:text-[#33DCE0]"
                  >
                    <span>
                      Abrir {searchResult.target.bookName} {searchResult.target.chapter}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {searchResult.results.length > 0 && (
                <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                  {searchResult.results.map((hit) => (
                    <button
                      key={`${hit.bookId}-${hit.chapter}-${hit.verse}`}
                      type="button"
                      onClick={() =>
                        jumpToPassage(hit.bookId, hit.chapter, hit.verse)
                      }
                      className="w-full rounded-xl border border-white/[0.08] bg-[#161C27]/85 p-3 text-left transition-colors hover:border-[#08BFC1]/40 hover:bg-[#1B2331]"
                    >
                      <span className="block text-[12.5px] font-semibold text-[#C7A653]">
                        {hit.bookName} {hit.chapter}:{hit.verse}
                      </span>
                      <span className="mt-1 block text-[13.5px] leading-relaxed text-[#EDF2F9]">
                        {hit.text}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Favorites Panel */}
      {overlay === 'favorites' && (
        <section
          aria-label="Versículos favoritos"
          className="rounded-2xl border border-white/[0.12] reino-glass-panel p-4 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[15px] font-semibold text-white">
              Versículos favoritos ({favorites.length})
            </h3>
            <button
              type="button"
              onClick={() => setOverlay('none')}
              aria-label="Fechar favoritos"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#9AA5B8] hover:bg-white/[0.07] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {favorites.length === 0 ? (
            <p className="py-4 text-center text-[13.5px] text-[#9AA5B8]">
              Toque em qualquer versículo durante a leitura para salvar seus favoritos aqui.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
              {favorites.map((fav) => (
                <div
                  key={fav.key}
                  className="rounded-xl border border-white/[0.08] bg-[#161C27]/85 p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => jumpToPassage(fav.bookId, fav.chapter, fav.verse)}
                      className="text-[13px] font-semibold text-[#C7A653] hover:text-[#E2C679]"
                    >
                      {fav.bookName} {fav.chapter}:{fav.verse}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopyVerse(fav.bookName, fav.chapter, fav.verse, fav.text)
                        }
                        aria-label="Copiar versículo favorito"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9AA5B8] hover:bg-white/[0.07] hover:text-[#33DCE0]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleShareVerse(fav.bookName, fav.chapter, fav.verse, fav.text)
                        }
                        aria-label="Compartilhar versículo favorito"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9AA5B8] hover:bg-white/[0.07] hover:text-[#33DCE0]"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          toggleFavorite({
                            bookId: fav.bookId,
                            bookName: fav.bookName,
                            chapter: fav.chapter,
                            verse: fav.verse,
                            text: fav.text,
                          })
                        }
                        aria-label="Remover dos favoritos"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#C7A653] hover:bg-white/[0.07]"
                      >
                        <Bookmark className="h-3.5 w-3.5 fill-current" />
                      </button>
                    </div>
                  </div>
                  <p className="text-[14px] leading-relaxed text-[#EDF2F9]">
                    {fav.text}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Chapter Verses Reading Vessel */}
      {loadingChapter ? (
        <div className="rounded-2xl border border-white/[0.09] reino-glass-vessel p-8 text-center">
          <p className="text-[14px] text-[#B7C1D1]">Carregando capítulo...</p>
        </div>
      ) : chapterError ? (
        <div className="rounded-2xl border border-red-400/30 bg-[#22161B]/90 p-5 text-center space-y-3">
          <p className="text-[14px] text-red-100">{chapterError}</p>
          <button
            type="button"
            onClick={() => void loadChapter(position.bookId, position.chapter)}
            className="inline-flex items-center rounded-xl reino-btn-3d px-4 py-2 text-[13px] font-medium text-[#33DCE0]"
          >
            Tentar novamente
          </button>
        </div>
      ) : chapterData ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-white/[0.09] reino-glass-vessel p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4 mb-4">
              <div>
                <p className="text-[11.5px] font-semibold tracking-[0.16em] text-[#C7A653] uppercase">
                  {chapterData.book.testament === 'AT'
                    ? 'Antigo Testamento'
                    : 'Novo Testamento'}
                </p>
                <h3 className="mt-0.5 text-[22px] sm:text-[25px] font-bold text-white">
                  {chapterData.book.name} {chapterData.chapter}
                </h3>
              </div>

              <button
                type="button"
                onClick={() =>
                  onAskJulia(
                    `Júlia, acabei de ler ${chapterData.book.name} capítulo ${chapterData.chapter}. Pode me ajudar a compreender o contexto e a aplicação prática desse capítulo?`,
                  )
                }
                className="inline-flex h-9 items-center gap-1.5 rounded-xl reino-btn-3d px-3 text-[12.5px] font-medium text-[#33DCE0] hover:text-white whitespace-nowrap"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#08BFC1]" />
                <span>Estudar capítulo com a Júlia</span>
              </button>
            </div>

            <div className="space-y-2">
              {chapterData.verses.map((verse) => {
                const fav = isFavorite(
                  chapterData.book.id,
                  chapterData.chapter,
                  verse.number,
                );
                const isSelected = selectedVerseNum === verse.number;
                const isHighlighted = highlightedVerse === verse.number;

                return (
                  <article
                    key={verse.number}
                    ref={(el) => {
                      if (el) {
                        verseRefs.current.set(verse.number, el);
                      } else {
                        verseRefs.current.delete(verse.number);
                      }
                    }}
                    className={`rounded-xl border transition-colors ${
                      isSelected || isHighlighted
                        ? 'border-[#08BFC1]/40 bg-[#162530]/70'
                        : 'border-transparent hover:bg-white/[0.03]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedVerseNum((prev) =>
                          prev === verse.number ? null : verse.number,
                        )
                      }
                      className="flex w-full items-start gap-2.5 px-2.5 py-2 text-left"
                    >
                      <span
                        className={`mt-1 w-6 shrink-0 text-right text-[12px] font-semibold tabular-nums ${
                          fav
                            ? 'text-[#C7A653]'
                            : isSelected
                              ? 'text-[#08BFC1]'
                              : 'text-[#8C97AB]'
                        }`}
                      >
                        {verse.number}
                      </span>
                      <span className="flex-1 text-[15.5px] leading-[1.76] text-[#F1F5F9]">
                        {verse.text}
                      </span>
                      {fav && (
                        <Bookmark className="mt-1.5 h-3.5 w-3.5 shrink-0 text-[#C7A653] fill-current" />
                      )}
                    </button>

                    {isSelected && (
                      <div className="flex flex-wrap items-center gap-1.5 px-3 pb-2.5 pt-0.5 pl-10">
                        <button
                          type="button"
                          onClick={() =>
                            toggleFavorite({
                              bookId: chapterData.book.id,
                              bookName: chapterData.book.name,
                              chapter: chapterData.chapter,
                              verse: verse.number,
                              text: verse.text,
                            })
                          }
                          className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-medium ${
                            fav
                              ? 'reino-btn-3d-gold border-[#C7A653]/60 text-[#E2C679]'
                              : 'reino-btn-3d-gold text-[#C7A653]'
                          }`}
                        >
                          <Bookmark
                            className={`h-3.5 w-3.5 ${fav ? 'fill-current' : ''}`}
                          />
                          <span>{fav ? 'Favoritado' : 'Favoritar'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void handleCopyVerse(
                              chapterData.book.name,
                              chapterData.chapter,
                              verse.number,
                              verse.text,
                            )
                          }
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg reino-btn-3d px-2.5 text-[12px] font-medium text-[#E5EBF3] hover:text-[#33DCE0]"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copiar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void handleShareVerse(
                              chapterData.book.name,
                              chapterData.chapter,
                              verse.number,
                              verse.text,
                            )
                          }
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg reino-btn-3d px-2.5 text-[12px] font-medium text-[#E5EBF3] hover:text-[#33DCE0]"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                          <span>Compartilhar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onAskJulia(
                              `Júlia, explique ${chapterData.book.name} ${chapterData.chapter}:${verse.number}: "${verse.text}"`,
                            )
                          }
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg reino-btn-3d px-2.5 text-[12px] font-medium text-[#33DCE0]"
                        >
                          <MessageCircle className="h-3.5 w-3.5 text-[#08BFC1]" />
                          <span>Explicar</span>
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            {/* Bottom Chapter Prev/Next 3D Controls */}
            <div className="mt-6 flex items-center justify-between gap-2 border-t border-white/[0.08] pt-4">
              <button
                type="button"
                disabled={!chapterData.prev}
                onClick={() =>
                  chapterData.prev &&
                  jumpToPassage(chapterData.prev.bookId, chapterData.prev.chapter)
                }
                className="inline-flex h-10 items-center gap-1.5 rounded-xl reino-btn-3d px-3.5 text-[13px] font-medium text-white hover:text-[#33DCE0] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="h-4 w-4 text-[#08BFC1]" />
                <span className="truncate max-w-[125px] sm:max-w-none">
                  {chapterData.prev
                    ? `${chapterData.prev.bookName} ${chapterData.prev.chapter}`
                    : 'Início'}
                </span>
              </button>

              <span className="text-[12.5px] font-medium tabular-nums text-[#B7C1D1] whitespace-nowrap">
                {chapterData.chapter} / {chapterData.book.chaptersCount}
              </span>

              <button
                type="button"
                disabled={!chapterData.next}
                onClick={() =>
                  chapterData.next &&
                  jumpToPassage(chapterData.next.bookId, chapterData.next.chapter)
                }
                className="inline-flex h-10 items-center gap-1.5 rounded-xl reino-btn-3d px-3.5 text-[13px] font-medium text-white hover:text-[#33DCE0] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span className="truncate max-w-[125px] sm:max-w-none">
                  {chapterData.next
                    ? `${chapterData.next.bookName} ${chapterData.next.chapter}`
                    : 'Fim'}
                </span>
                <ArrowRight className="h-4 w-4 text-[#08BFC1]" />
              </button>
            </div>
          </div>

          {/* Respectful Attribution Footer for CC BY 4.0 Bíblia Livre */}
          <p className="px-1 text-center text-[11.5px] leading-relaxed text-[#9AA5B8]">
            {translation?.attribution ??
              'Bíblia Livre (BLIVRE) — Diego Santos, Mario Sérgio e Marco Teles (CC BY 4.0)'}
          </p>
        </div>
      ) : null}
    </div>
  );
}
