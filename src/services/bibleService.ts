import type {
  BibleBookSummary,
  BibleChapterData,
  BibleSearchResponse,
  BibleTranslationMeta,
} from '../types/bible';

const booksCache: {
  data: {translation: BibleTranslationMeta; books: BibleBookSummary[]} | null;
} = {data: null};

const chapterCache = new Map<string, BibleChapterData>();

export async function fetchBibleBooks(): Promise<{
  translation: BibleTranslationMeta;
  books: BibleBookSummary[];
}> {
  if (booksCache.data) {
    return booksCache.data;
  }

  const response = await fetch('/api/bible/books');
  if (!response.ok) {
    throw new Error('Não foi possível carregar os livros da Bíblia.');
  }
  const data = (await response.json()) as {
    translation: BibleTranslationMeta;
    books: BibleBookSummary[];
  };
  booksCache.data = data;
  return data;
}

export async function fetchBibleChapter(
  bookId: string,
  chapter: number,
): Promise<BibleChapterData> {
  const key = `${bookId.toUpperCase()}:${chapter}`;
  const cached = chapterCache.get(key);
  if (cached) {
    return cached;
  }

  const response = await fetch(
    `/api/bible/chapter/${encodeURIComponent(bookId)}/${chapter}`,
  );
  if (!response.ok) {
    throw new Error('Não foi possível carregar este capítulo da Bíblia.');
  }
  const data = (await response.json()) as BibleChapterData;
  chapterCache.set(key, data);
  return data;
}

export async function searchBiblePassagesOrWords(
  query: string,
  signal?: AbortSignal,
): Promise<BibleSearchResponse> {
  const response = await fetch(
    `/api/bible/search?q=${encodeURIComponent(query)}`,
    {signal},
  );
  if (!response.ok) {
    throw new Error('Não foi possível realizar a busca na Bíblia.');
  }
  return (await response.json()) as BibleSearchResponse;
}
