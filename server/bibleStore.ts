import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface BibleTranslationMeta {
  id: string;
  name: string;
  shortName: string;
  license: string;
  attribution: string;
  sourceUrl: string;
}

interface RawBibleVerse {
  n: number;
  t: string;
}

interface RawBibleChapter {
  c: number;
  v: RawBibleVerse[];
}

interface RawBibleBook {
  id: string;
  name: string;
  shortName: string;
  order: number;
  testament: 'AT' | 'NT';
  chapters: RawBibleChapter[];
}

interface RawBibleDataset {
  translation: BibleTranslationMeta;
  books: RawBibleBook[];
}

export interface BibleBookSummary {
  id: string;
  name: string;
  shortName: string;
  order: number;
  testament: 'AT' | 'NT';
  chaptersCount: number;
}

export interface BibleVerseItem {
  number: number;
  text: string;
}

export interface BibleChapterNavTarget {
  bookId: string;
  bookName: string;
  chapter: number;
}

export interface BibleChapterPayload {
  translation: BibleTranslationMeta;
  book: BibleBookSummary;
  chapter: number;
  verses: BibleVerseItem[];
  prev: BibleChapterNavTarget | null;
  next: BibleChapterNavTarget | null;
}

export interface BibleSearchHit {
  bookId: string;
  bookName: string;
  shortName: string;
  chapter: number;
  verse: number;
  text: string;
}

export interface BibleSearchPayload {
  query: string;
  mode: 'passage' | 'text';
  total: number;
  target: {
    bookId: string;
    bookName: string;
    chapter: number;
    verseStart?: number;
    verseEnd?: number;
  } | null;
  results: BibleSearchHit[];
}

interface IndexedVerse extends BibleSearchHit {
  normalizedText: string;
}

const BOOK_ALIASES: Record<string, string[]> = {
  GEN: ['gn', 'gen', 'genesis'],
  EXO: ['ex', 'exo', 'exodo'],
  LEV: ['lv', 'lev', 'levitico'],
  NUM: ['nm', 'num', 'numeros'],
  DEU: ['dt', 'deu', 'deuteronomio'],
  JOS: ['js', 'jos', 'josue'],
  JDG: ['jz', 'juizes'],
  RUT: ['rt', 'rute'],
  '1SA': ['1sm', '1 sm', '1samuel', '1 samuel'],
  '2SA': ['2sm', '2 sm', '2samuel', '2 samuel'],
  '1KI': ['1rs', '1 rs', '1reis', '1 reis'],
  '2KI': ['2rs', '2 rs', '2reis', '2 reis'],
  '1CH': ['1cr', '1 cr', '1cronicas', '1 cronicas'],
  '2CH': ['2cr', '2 cr', '2cronicas', '2 cronicas'],
  EZR: ['ed', 'esdras'],
  NEH: ['ne', 'neemias'],
  EST: ['et', 'ester'],
  JOB: ['jo'],
  PSA: ['sl', 'salmo', 'salmos'],
  PRO: ['pv', 'proverbios'],
  ECC: ['ec', 'eclesiastes'],
  SNG: ['ct', 'cantares', 'cantico', 'canticos'],
  ISA: ['is', 'isaias'],
  JER: ['jr', 'jeremias'],
  LAM: ['lm', 'lamentacoes'],
  EZK: ['ez', 'ezequiel'],
  DAN: ['dn', 'daniel'],
  HOS: ['os', 'oseias'],
  JOL: ['jl', 'joel'],
  AMO: ['am', 'amos'],
  OBA: ['ob', 'obadias'],
  JON: ['jn', 'jonas'],
  MIC: ['mq', 'miqueias'],
  NAM: ['na', 'naum'],
  HAB: ['hc', 'habacuque'],
  ZEP: ['sf', 'sofonias'],
  HAG: ['ag', 'ageu'],
  ZEC: ['zc', 'zacarias'],
  MAL: ['ml', 'malaquias'],
  MAT: ['mt', 'mateus'],
  MRK: ['mc', 'marcos'],
  LUK: ['lc', 'lucas'],
  JHN: ['jo', 'joao'],
  ACT: ['at', 'atos'],
  ROM: ['rm', 'romanos'],
  '1CO': ['1co', '1 co', '1corintios', '1 corintios'],
  '2CO': ['2co', '2 co', '2corintios', '2 corintios'],
  GAL: ['gl', 'galatas'],
  EPH: ['ef', 'efesios'],
  PHP: ['fp', 'filipenses'],
  COL: ['cl', 'colossenses'],
  '1TH': ['1ts', '1 ts', '1tessalonicenses', '1 tessalonicenses'],
  '2TH': ['2ts', '2 ts', '2tessalonicenses', '2 tessalonicenses'],
  '1TI': ['1tm', '1 tm', '1timoteo', '1 timoteo'],
  '2TI': ['2tm', '2 tm', '2timoteo', '2 timoteo'],
  TIT: ['tt', 'tito'],
  PHM: ['fm', 'filemom', 'filemon'],
  HEB: ['hb', 'hebreus'],
  JAS: ['tg', 'tiago'],
  '1PE': ['1pe', '1 pe', '1pedro', '1 pedro'],
  '2PE': ['2pe', '2 pe', '2pedro', '2 pedro'],
  '1JN': ['1jo', '1 jo', '1joao', '1 joao'],
  '2JN': ['2jo', '2 jo', '2joao', '2 joao'],
  '3JN': ['3jo', '3 jo', '3joao', '3 joao'],
  JUD: ['jd', 'judas'],
  REV: ['ap', 'apocalipse'],
};

function normalizeText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

interface LoadedBibleStore {
  translation: BibleTranslationMeta;
  books: RawBibleBook[];
  bookSummaries: BibleBookSummary[];
  bookById: Map<string, RawBibleBook>;
  bookIndexById: Map<string, number>;
  aliasToBookId: Map<string, string>;
  verseIndex: IndexedVerse[];
}

let cachedStore: LoadedBibleStore | null = null;

function getBibleStore(): LoadedBibleStore {
  if (cachedStore) return cachedStore;

  const dataPath = path.resolve(__dirname, '../data/biblia-blj.json');
  const rawJson = fs.readFileSync(dataPath, 'utf8');
  const parsed = JSON.parse(rawJson) as RawBibleDataset;

  const books = parsed.books.slice().sort((a, b) => a.order - b.order);
  const bookById = new Map<string, RawBibleBook>();
  const bookIndexById = new Map<string, number>();
  const aliasToBookId = new Map<string, string>();
  const verseIndex: IndexedVerse[] = [];

  const bookSummaries: BibleBookSummary[] = books.map((book, idx) => {
    bookById.set(book.id, book);
    bookIndexById.set(book.id, idx);

    aliasToBookId.set(normalizeText(book.id), book.id);
    aliasToBookId.set(normalizeText(book.name), book.id);
    aliasToBookId.set(normalizeText(book.shortName), book.id);

    const extraAliases = BOOK_ALIASES[book.id] ?? [];
    for (const alias of extraAliases) {
      // Avoid overriding "Jó" vs "João" ambiguously: prefer João for plain "jo" unless exact "jó"
      const normAlias = normalizeText(alias);
      if (book.id === 'JOB' && normAlias === 'jo') {
        continue;
      }
      aliasToBookId.set(normAlias, book.id);
    }

    for (const ch of book.chapters) {
      for (const verse of ch.v) {
        verseIndex.push({
          bookId: book.id,
          bookName: book.name,
          shortName: book.shortName,
          chapter: ch.c,
          verse: verse.n,
          text: verse.t,
          normalizedText: normalizeText(verse.t),
        });
      }
    }

    return {
      id: book.id,
      name: book.name,
      shortName: book.shortName,
      order: book.order,
      testament: book.testament,
      chaptersCount: book.chapters.length,
    };
  });

  cachedStore = {
    translation: parsed.translation,
    books,
    bookSummaries,
    bookById,
    bookIndexById,
    aliasToBookId,
    verseIndex,
  };

  return cachedStore;
}

export function getBibleMetaAndBooks(): {
  translation: BibleTranslationMeta;
  books: BibleBookSummary[];
} {
  const store = getBibleStore();
  return {
    translation: store.translation,
    books: store.bookSummaries,
  };
}

export function getBibleChapter(
  rawBookId: string,
  chapterNum: number,
): BibleChapterPayload | null {
  const store = getBibleStore();
  const normalizedQuery = normalizeText(rawBookId);
  const resolvedId =
    store.bookById.has(rawBookId.toUpperCase())
      ? rawBookId.toUpperCase()
      : store.aliasToBookId.get(normalizedQuery);

  if (!resolvedId) return null;
  const book = store.bookById.get(resolvedId);
  const bookIdx = store.bookIndexById.get(resolvedId);
  if (!book || bookIdx === undefined) return null;

  const chIndex = chapterNum - 1;
  if (!Number.isInteger(chapterNum) || chIndex < 0 || chIndex >= book.chapters.length) {
    return null;
  }

  const chapterObj = book.chapters[chIndex];
  const summary = store.bookSummaries[bookIdx];

  let prev: BibleChapterNavTarget | null = null;
  if (chIndex > 0) {
    prev = {bookId: book.id, bookName: book.name, chapter: chapterNum - 1};
  } else if (bookIdx > 0) {
    const prevBook = store.books[bookIdx - 1];
    prev = {
      bookId: prevBook.id,
      bookName: prevBook.name,
      chapter: prevBook.chapters.length,
    };
  }

  let next: BibleChapterNavTarget | null = null;
  if (chIndex < book.chapters.length - 1) {
    next = {bookId: book.id, bookName: book.name, chapter: chapterNum + 1};
  } else if (bookIdx < store.books.length - 1) {
    const nextBook = store.books[bookIdx + 1];
    next = {
      bookId: nextBook.id,
      bookName: nextBook.name,
      chapter: 1,
    };
  }

  return {
    translation: store.translation,
    book: summary,
    chapter: chapterObj.c,
    verses: chapterObj.v.map((v) => ({number: v.n, text: v.t})),
    prev,
    next,
  };
}

function resolveBookByFuzzyPrefix(store: LoadedBibleStore, rawBookName: string): RawBibleBook | null {
  const norm = normalizeText(rawBookName);
  if (!norm) return null;

  // Special exact check for "Jó" with accent before accent stripping
  if (rawBookName.trim().toLowerCase() === 'jó') {
    return store.bookById.get('JOB') ?? null;
  }

  const directId = store.aliasToBookId.get(norm);
  if (directId) {
    return store.bookById.get(directId) ?? null;
  }

  // Prefix match against book names (e.g. "rom" -> "Romanos", "filip" -> "Filipenses")
  if (norm.length >= 2) {
    const found = store.books.find(
      (b) =>
        normalizeText(b.name).startsWith(norm) ||
        normalizeText(b.shortName) === norm,
    );
    if (found) return found;
  }

  return null;
}

export function searchBible(rawQuery: string, maxResults = 80): BibleSearchPayload {
  const store = getBibleStore();
  const query = rawQuery.trim();

  if (!query) {
    return {
      query: '',
      mode: 'text',
      total: 0,
      target: null,
      results: [],
    };
  }

  // 1. Try parsing a Bible passage reference: e.g. "João 3:16", "1 Coríntios 13:4-7", "Salmos 23", "Gn 1.1"
  const passageMatch = query.match(
    /^((?:[1-3]\s*)?[A-Za-zÀ-ÿ]+(?:\s+[A-Za-zÀ-ÿ]+)*)\s+(\d{1,3})(?:\s*[:.,]\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?)?$/,
  );

  if (passageMatch) {
    const [, rawBookPart, chStr, vStartStr, vEndStr] = passageMatch;
    const book = resolveBookByFuzzyPrefix(store, rawBookPart);
    const chapterNum = Number(chStr);

    if (book && chapterNum >= 1 && chapterNum <= book.chapters.length) {
      const ch = book.chapters[chapterNum - 1];
      const verseStart = vStartStr ? Number(vStartStr) : undefined;
      const verseEnd = vEndStr ? Number(vEndStr) : verseStart;

      const filteredVerses = verseStart
        ? ch.v.filter(
            (v) => v.n >= verseStart && v.n <= (verseEnd ?? verseStart),
          )
        : ch.v.slice(0, maxResults);

      return {
        query,
        mode: 'passage',
        total: filteredVerses.length,
        target: {
          bookId: book.id,
          bookName: book.name,
          chapter: chapterNum,
          verseStart,
          verseEnd,
        },
        results: filteredVerses.map((v) => ({
          bookId: book.id,
          bookName: book.name,
          shortName: book.shortName,
          chapter: chapterNum,
          verse: v.n,
          text: v.t,
        })),
      };
    }
  }

  // 2. Check if query is solely a book name (e.g. "Salmos", "Apocalipse") -> jump to chapter 1
  const singleBook = resolveBookByFuzzyPrefix(store, query);
  if (singleBook && normalizeText(query).length >= 3) {
    const firstChapter = singleBook.chapters[0];
    return {
      query,
      mode: 'passage',
      total: firstChapter.v.length,
      target: {
        bookId: singleBook.id,
        bookName: singleBook.name,
        chapter: 1,
      },
      results: firstChapter.v.slice(0, 12).map((v) => ({
        bookId: singleBook.id,
        bookName: singleBook.name,
        shortName: singleBook.shortName,
        chapter: 1,
        verse: v.n,
        text: v.t,
      })),
    };
  }

  // 3. Full-text accent-insensitive search across all 31,102 verses
  const normQuery = normalizeText(query);
  const terms = normQuery.split(' ').filter((t) => t.length >= 2);
  const effectiveTerms = terms.length > 0 ? terms : [normQuery];

  const matches: BibleSearchHit[] = [];
  let totalMatches = 0;

  for (const entry of store.verseIndex) {
    let matched = entry.normalizedText.includes(normQuery);
    if (!matched && effectiveTerms.length > 1) {
      matched = effectiveTerms.every((term) => entry.normalizedText.includes(term));
    }
    if (matched) {
      totalMatches += 1;
      if (matches.length < maxResults) {
        matches.push({
          bookId: entry.bookId,
          bookName: entry.bookName,
          shortName: entry.shortName,
          chapter: entry.chapter,
          verse: entry.verse,
          text: entry.text,
        });
      }
    }
  }

  return {
    query,
    mode: 'text',
    total: totalMatches,
    target: null,
    results: matches,
  };
}
