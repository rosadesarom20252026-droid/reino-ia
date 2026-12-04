export interface BibleTranslationMeta {
  id: string;
  name: string;
  shortName: string;
  license: string;
  attribution: string;
  sourceUrl: string;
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

export interface BibleChapterData {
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

export interface BibleSearchResponse {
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

export interface BibleFavoriteVerse {
  key: string; // e.g. "JHN:3:16"
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  savedAt: number;
}
