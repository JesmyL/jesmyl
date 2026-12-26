import { eePackFileStore } from 'back/apps/cm/file-stores';
import { getBibleTranslateTexts } from 'back/complect/lib/make-bible-texts';
import { catDB, comDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { and, eq } from 'drizzle-orm';
import { makeRegExp } from 'regexpert';
import { Langi } from 'shared/api';
import { Bool } from 'shared/enums';
import { BibleTranslateName } from 'shared/model/bible';
import { slavicLowerLettersStr } from 'shared/utils/cm/com/const';

const cacheTtl = 5 * 60 * 1000;
const ruBibleTranslateNames = [BibleTranslateName.rst, BibleTranslateName.nrt, BibleTranslateName.kas];
type EeWordsCache = { words: string[]; isCheckBible: boolean; lastUsedAt: number };
let bibleWordsCache: string[] | nil;
let eeWordsCache: EeWordsCache | nil = null;

const takeBibleWords = () =>
  (bibleWordsCache ??= ruBibleTranslateNames.flatMap(tName => {
    try {
      return getBibleTranslateTexts(tName).chapters.flat(2);
    } catch (_error) {
      return [];
    }
  }));

const computeEeWords = async (isCheckBible: boolean) => {
  const [catRows, comRows] = await Promise.all([
    db.select({ n: catDB.n }).from(catDB).where(eq(catDB.isRemoved, Bool.False)),
    db
      .select({ n: comDB.n, t: comDB.t })
      .from(comDB)
      .where(and(eq(comDB.isRemoved, Bool.False), eq(comDB.l, Langi.Ru), eq(comDB.hidden, Bool.False))),
  ]);
  const texts = [
    ...catRows.map(row => row.n),
    ...comRows.map(row => row.n + ' ' + (row.t ?? []).join(' ')),
    ...(isCheckBible ? takeBibleWords() : []),
  ];
  const uniqueWords = [
    ...new Set(
      texts
        .join(' ')
        .toLowerCase()
        .replace(makeRegExp(`/[^${slavicLowerLettersStr}]+/gi`), ' ')
        .replace(makeRegExp('/ё/g'), 'е')
        .split(' '),
    ),
  ];
  const pack = eePackFileStore.getValue();
  const words = uniqueWords
    .filter(word => word.search(makeRegExp('/[іїєґ]/')) < 0 && word.search(makeRegExp('/е/')) > -1)
    .reverse();

  return [...words.filter(word => pack[word] == null), ...words.filter(word => pack[word] != null)];
};

const takeEeWords = async (isCheckBible: boolean) => {
  const now = Date.now();

  if (eeWordsCache && eeWordsCache.isCheckBible === isCheckBible && now - eeWordsCache.lastUsedAt < cacheTtl) {
    eeWordsCache.lastUsedAt = now;
    return eeWordsCache.words;
  }

  const words = await computeEeWords(isCheckBible);
  eeWordsCache = { words, isCheckBible, lastUsedAt: now };
  return words;
};

export const invalidateEeWordsCache = () => (eeWordsCache = null);

export const prepareEeWordsList = async (args: { isCheckBible: boolean; pageSize: number }) => {
  const size = Math.trunc(args.pageSize);
  if (size < 1) throw 'pageSize must be positive';

  const words = await takeEeWords(args.isCheckBible);

  const total = words.length;
  const pageFirstWords: string[] = [];

  for (let pageIndex = 0; pageIndex < Math.ceil(total / size); pageIndex++) {
    const word = words[pageIndex * size];
    if (word != null) pageFirstWords.push(word);
  }

  return { total, pageFirstWords };
};

export const takeEeWordsPage = async (args: { page: number; pageSize: number; isCheckBible: boolean }) => {
  const words = await takeEeWords(args.isCheckBible);
  const pageIndex = Math.trunc(args.page);
  const size = Math.trunc(args.pageSize);

  if (
    !Number.isFinite(pageIndex) ||
    !Number.isFinite(size) ||
    pageIndex < 0 ||
    size < 1 ||
    pageIndex * size >= words.length
  )
    return { words: [] };

  return { words: words.slice(pageIndex * size, pageIndex * size + size) };
};
