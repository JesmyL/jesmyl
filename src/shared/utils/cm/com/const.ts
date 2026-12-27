import { escapeRegExpNames, makeNamedRegExp, makeRegExp } from 'regexpert';
import { lazyInit } from 'shared/utils/lazyInit';
import { forEachObjectEntries, objectKeys } from 'shared/utils/object.utils';
import { textToUpperCase } from 'shared/utils/string.utils';

export const hardModificators =
  `(?<hardModificators>(?:(?:[#b]5)?(?:[#b]7)?(?:[#b]9)?(?:[#b]11)?(?:[#b]13)?))` as const;
// Суффиксы `min`/`maj` валидны и без цифр (`Cmaj`, `Cmin`); 7/9/11/13 после них опциональны.
export const lightModificators = `(?<lightModificators>\\+|aug|(?:alt7|7alt)|\\d{0,2}maj(?:7|9)sus4|(?:mb6|\\d{0,2}m(?:7|9)?b6)|(?:[279]|1[13])no5|\\d{0,2}(?:min|maj)(?:[79]|1[13])?|\\d{0,2}dim7?|\\d{0,2}add(?:[2469]|1[13])|\\d{0,2}sus(?:24|4add9|4/6|2|4)?|(?:[2-79]|1[13])(?:/\\d{1,2})?)?`;
export const chordLeadLetter = `(?:[ACDFG]#?|[EH])`;
// Простые модификаторы аккорда: после основы допускаются `m`, `2`, `4` и `7`,
// поэтому `Dm7`, `D2` и `D4` — простые аккорды, а `Dsus2` и `Dadd9` остаются сложными.
const simpleChordModificators = `(?:m(?!(?:[279]|1[13])no5))?[247]?` as const;

export const chordLikeStr =
  `(?<simpleChord>(?:${chordLeadLetter})${simpleChordModificators})${lightModificators}${hardModificators}?` as const;
export const chordInterpretedLikeStr =
  `(?<simpleChord>(?:${chordLeadLetter}|B)${simpleChordModificators})${lightModificators}${hardModificators}?` as const;

export const doubleQuotesStr = '«»„“”' as const;
export const singleQuotesStr = '’`‘’' as const;
export const anyQuotesStr = `${doubleQuotesStr}${singleQuotesStr}'"` as const;
export const replacableAvailableCharsStr = '…' as const;
export const ruSingLettersStr = 'аеёиоуыэюя' as const;
export const ruUaSingLettersStr = `${ruSingLettersStr}іїє` as const;
export const ruUaSingLettersAndSpaceStr = `${ruUaSingLettersStr} ` as const;
export const ruDifferentLowerLettersStr = 'ъыэё' as const;
export const uaDifferentLowerLettersStr = 'іґїє' as const;
export const ruLowerLettersStr = `а-яё` as const;
export const ruConsonantLettersStr = 'йцкнгшщзхъфвпрлджчсмтьб';
export const slavicLowerLettersStr = `${ruLowerLettersStr}${uaDifferentLowerLettersStr}` as const;
export const kzLowerLettersStr = `іғқңүұһәө` as const;
export const displayableTextBlockSingleWritedSymbolsStr = `(),":;'?` as const;
export const displayableTextBlockSymbolsStr = `-_.!${displayableTextBlockSingleWritedSymbolsStr}` as const;
export const allDisplayableTextBlockSymbolsStr = `${displayableTextBlockSymbolsStr}@#$%^&*+={}[\\]<>\\\\ʼ` as const;
export const displayableTextBlockCharsStr = `${displayableTextBlockSymbolsStr}${slavicLowerLettersStr}\\s` as const;
export const textBlockAvailSymbolsStr = `${doubleQuotesStr}${singleQuotesStr}${replacableAvailableCharsStr}` as const;
// Допустимое только в названии кома, но запрещённое в текстовых блоках: длинное тире
export const comNameExtraSymbolsStr = '—' as const;

export const nbsp = '&nbsp;';
export const comNbsp = `_` as const;
export const comNbspReg = makeRegExp(`/${comNbsp}/g`);

export const makeCmComTextInnerHtmlProp = (text: string | nil) => ({
  dangerouslySetInnerHTML: text ? { __html: makeCmComNbspHtmlText(text) } : undefined,
});

const reg = makeRegExp(`/[^- \\n${slavicLowerLettersStr}]/gi`);
export const makeSymbolFreeUpperCaseSlavicText = <Str extends string>(line: Str) =>
  `_${textToUpperCase(line.replace(reg, '') as Str)}` as const;

export const makeCmComClearLineText = <Str extends string>(line: Str) =>
  `_${textToUpperCase(line.replace(makeRegExp(`/[^${slavicLowerLettersStr}]/gi`), '') as Str)}` as const;

export const makeCmComNbspHtmlText = (text: string | nil): string => text?.replace(comNbspReg, nbsp) ?? '';

export const textedChordRegsLazy = lazyInit(() =>
  makeNamedRegExp(
    // regexpert:
    // stringify $0 U1
    `/^(?:\\|?\\.*-?${chordLikeStr}(?<bassChord>/${
      //
      escapeRegExpNames(chordLeadLetter, '_bass')
    })?(?<repeats>(?:(?:\\.+-?|-)${escapeRegExpNames(chordLikeStr, '_lastRepeat')}(?:/${
      //
      escapeRegExpNames(chordLeadLetter, `_lastRepeatBass`)
    })?|\\.?-\\.)*)\\|?|\\.)$/`,
  ),
);

export const correctChordRegsLazy = lazyInit(() =>
  makeNamedRegExp(
    // regexpert:
    // stringify $0
    `/^${chordLikeStr}(?:/${escapeRegExpNames(chordLikeStr, '_bass')})?$/`,
  ),
);

const bemoleChordLikeStr =
  `(?<simpleChord>(?:[A-H][#b]?)${simpleChordModificators})${lightModificators}${hardModificators}?` as const;

/** `correctChordRegsLazy`, но с бемолями в основе (`Bb`, `Dbm7`) — для ввода аккордов пользователем. */
export const correctBemoleChordRegsLazy = lazyInit(() =>
  makeNamedRegExp(
    // regexpert:
    // stringify $0
    `/^${bemoleChordLikeStr}(?:/${escapeRegExpNames(bemoleChordLikeStr, '_bass')})?$/`,
  ),
);

export const chordInterpretedRegsLazy = lazyInit(() =>
  makeNamedRegExp(
    // regexpert:
    // stringify $0
    `/^${chordInterpretedLikeStr}(?:/${escapeRegExpNames(chordInterpretedLikeStr, '_bass')})?$/`,
  ),
);

export const correctNotSlavicNameReg_i = makeRegExp(`/([^${slavicLowerLettersStr} !?]+\\s*)+$/i`);

export const ruUaReg_i = makeRegExp(`/[${ruUaSingLettersAndSpaceStr}]/i`);
export const simpleHashChordReg_g = makeRegExp('/[ACDEFGH]#?/g');
export const simpleBemoleChordReg_g = makeRegExp('/[A-H]b?/g');
export const simpleHashedEachLetterChordReg_g = makeRegExp('/[A-H]#/g');

export const openAndClosedQuotes = ['«»', '„“', '""', "''"];

const ASharp = 'A#';

export const aSharpToBChord: Record<string, string> = {
  [ASharp]: 'B',
};

export const bToASharpChord: Record<string, string> = {
  B: ASharp,
};

export const chordBemoleEquivalent: Record<string, string> = {
  C: '',
  'C#': 'Db',
  D: '',
  'D#': 'Eb',
  E: '',
  F: '',
  'F#': 'Gb',
  G: '',
  'G#': 'Ab',
  A: '',
  ...aSharpToBChord,
  H: '',
};

export const chordDiezEquivalent = lazyInit(() => {
  const it = {
    Bb: ASharp,
    Hb: ASharp,
  } as Record<string, string>;

  forEachObjectEntries(chordBemoleEquivalent, (key, val) => {
    if (val) it[val] = key;
  });

  return it;
});

export const simpleHashChords = objectKeys(chordBemoleEquivalent);

export const cmComLanguages = ['русский', 'украинский', 'казахский', 'английский'];
