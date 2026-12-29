import { escapeRegExpSymbols, makeNamedRegExp, makeRegExp } from 'regexpert';
import {
  CmComAudioMarkPackTimeOne,
  CmComLinei,
  CmComLineText,
  CmComNewlinerRepeati,
  CmComNewlinerWordi,
  CmComNewlinerWordiZero,
  CmComOrderWid,
  CmComOrderWidNever,
  CmComTextSquareBracketsMode,
} from 'shared/api';
import { makeCmComAudioMarkTitleEmptySelector } from 'shared/const/cm/order/makeCmComAudioMarkTitleBySelector';
import { defaultTextCase } from 'shared/const/textCase';
import { CmBroadcastMonolineSlide, CmBroadcastSlideLine } from 'shared/model/cm/broadcast';
import { TextCase } from 'shared/model/common';
import { incrementNumber } from 'shared/utils';
import { comNbsp, makeSymbolFreeUpperCaseSlavicText } from 'shared/utils/cm/com/const';
import { makeCmBroadcastMonolineSlideOrdLineStrId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { applyCmComTextReplacements, CmComTextReplacementSurfaceContext } from 'shared/utils/cm/com/textReplacement';
import { makeCmComOrderRepeatedText, takeRepeatOccurrenceText } from 'shared/utils/cm/order';
import { takeCmComNewlinerLineSets } from 'shared/utils/cm/com/takeCmComNewlinerLineSets.utils';
import { CmComOrder } from '../../order/Order';
import { CmComChords } from './30-Chords';

export class CmComTexts extends CmComChords {
  ordersWithFinalChordedOrd() {
    const orders = this.orders;
    if (!orders) return [];

    const lastVisibleOrd = orders.findLast(ord => ord.isVisible);
    if (lastVisibleOrd?.isChBlock()) return orders;

    return orders.concat(
      new CmComOrder(
        {
          top: { w: CmComOrderWidNever, c: 0 },
          header: () =>
            makeCmComAudioMarkTitleEmptySelector(
              '',
              [0, CmComAudioMarkPackTimeOne],
              CmComAudioMarkPackTimeOne,
              this.langi,
            ),
        },
        this as never,
      ),
    );
  }

  private _el: Record<string, CmBroadcastSlideLine[]> = {};

  makeExpandLines = (textCase: TextCase | nil, rp?: CmComTextReplacementSurfaceContext) => {
    const cacheKey = `${textCase ?? defaultTextCase}:${rp ? `${rp.scope}:${rp.tail ?? ''}:${this.mod}${rp.extraRules?.length ? `:${JSON.stringify(rp.extraRules)}` : ''}` : ''}`;
    const cached = this._el[cacheKey];

    // Готовый разбор кома переиспользуется: за один рендер его запрашивают несколько виджетов
    if (cached) return cached;

    try {
      const comOrders = this.ordersWithFinalChordedOrd();
      let totalLinei = -1;
      let blocki = -1;
      const headSolidOrders: CmComOrder[] = [];

      const heapText = comOrders
        .map(ord => {
          if (ord.isDisplayNone) return '';

          const ordText = ord.isChBlock()
            ? ord.me.header()
            : ord.repeatedText(
                CmComTextSquareBracketsMode.Remove,
                undefined,
                textCase,
                rp && this.top.rp?.length
                  ? applyCmComTextReplacements(ord.text, this.top.rp, {
                      comw: this.wid,
                      m: this.mod,
                      scope: rp.scope,
                      tail: rp.tail,
                      extraRules: rp.extraRules,
                      ordw: ord.wid,
                    })
                  : undefined,
              );
          // если правило для трека, replace делается по сырому тексту блока до форматирования и формирования слайдов при трек-трансляции
          const ordLines = ordText.split('\n');

          blocki++;
          headSolidOrders.push(ord);

          return ordLines
            .map(
              (line, linei) => `\n${padStart(blocki)}${padStart(linei)}${padStart(0)}${padStart(++totalLinei)}${line}`,
            )
            .flat()
            .join('\n');
        })
        .join('\n');

      const allRepeatedLines = this._expandRepeats(heapText).split('\n');
      const slides: CmBroadcastSlideLine[] = [];

      for (let linei = 0; linei < allRepeatedLines.length; linei++) {
        const line = allRepeatedLines.at(linei)?.trim();
        if (!line) continue;
        const blocki = sliceDiapasoniNum(line, Diapasoni.Block);

        slides.push({
          line: sliceClearHeapLine(line),
          ord: headSolidOrders[blocki],
          totalLinei: sliceDiapasoniNum(line, Diapasoni.TotalLine),
          linei: sliceDiapasoniNum(line, Diapasoni.Line),
          repeati: sliceDiapasoniNum(line, Diapasoni.Repeat),
          blocki,
        });
      }

      return (this._el[cacheKey] = slides);
    } catch (_e) {
      return [];
    }
  };

  makeExpandSlides = (
    nameSpaceiVariants: number[],
    isShowInvisibleSlides: boolean,
    textCase?: TextCase | nil,
    expandLines: CmBroadcastSlideLine[] = this.makeExpandLines(textCase),
    originalExpandLines?: CmBroadcastSlideLine[] | nil,
  ) => {
    const holder = this.newlinerSetHolder;
    this.newlinerSetHolder = {};

    try {
      return this._expandSlides(nameSpaceiVariants, isShowInvisibleSlides, expandLines, originalExpandLines);
    } finally {
      this.newlinerSetHolder = holder;
    }
  };

  private _expandSlides = (
    nameSpaceiVariants: number[],
    isShowInvisibleSlides: boolean,
    expandLines: CmBroadcastSlideLine[],
    originalExpandLines?: CmBroadcastSlideLine[] | nil,
  ) => {
    let slides: CmBroadcastMonolineSlide[] = [];
    let prevSlide: CmBroadcastMonolineSlide | nil;
    let prevOrdLinei: number;
    let prevOrdw: CmComOrderWid;
    let prevInitWordi: number;
    let isPrevChordedSlide = false;

    const lineSets = takeCmComNewlinerLineSets(this, nameSpaceiVariants, expandLines, originalExpandLines);

    const filterFullSlides = () =>
      slides.filter(({ lines, ord }) => lines.length && (ord.isVisible || isShowInvisibleSlides));

    expandLines.forEach(expandLine => {
      const { line, ord, linei, totalLinei, repeati } = expandLine;
      const lineWords = line.split(' ');
      let prevWordi = 0;

      const fillSlide = (wordi: CmComNewlinerWordi = CmComNewlinerWordiZero) => {
        prevInitWordi = 0;
        const id = makeCmBroadcastMonolineSlideOrdLineStrId(ord.wid, linei, repeati, wordi);
        const bareId = makeCmBroadcastMonolineSlideOrdLineStrId(ord.wid, linei, repeati, null);

        prevSlide = {
          id,
          ids: new Set([id]),
          lines: [],
          ord,
          linei,
          repeati,
          wordi,
          fromLinei: totalLinei,
          toLinei: incrementNumber(totalLinei),
          text: '',
          _id: bareId,
        };

        slides.push(prevSlide);

        return prevSlide;
      };

      if (ord.isChBlock()) {
        fillSlide().lines = lineWords;
        isPrevChordedSlide = true;
        return;
      }

      if (
        //
        isPrevChordedSlide ||
        ((prevOrdLinei > linei || prevOrdw !== ord.wid) && !ord.isAnyInherited)
      )
        fillSlide();

      isPrevChordedSlide = false;
      prevOrdw = ord.wid;
      prevOrdLinei = linei;

      const resolvedSets = lineSets.get(expandLine);
      if (!resolvedSets) throw 'Newliner line sets are missing';

      const { currentSet } = resolvedSets;
      const sentinel = lineWords.length + 10;

      currentSet.union(new Set([sentinel])).forEach(initWordi => {
        if (prevInitWordi < 0 || !prevSlide) {
          const newSlideWordi =
            prevInitWordi < 0 && Math.abs(prevInitWordi) !== 1
              ? (Math.abs(prevInitWordi) as CmComNewlinerWordi)
              : CmComNewlinerWordiZero;
          prevSlide = fillSlide(newSlideWordi);
        }

        prevInitWordi = initWordi;

        const wordi = Math.abs(initWordi) - 1;
        if (!wordi) return;

        const line = lineWords.slice(prevWordi, wordi).join(' ').trim();
        prevWordi = wordi;

        if (line) {
          prevSlide.toLinei = incrementNumber(totalLinei);
          prevSlide.lines.push(line);

          const digit = initWordi === sentinel ? null : (Math.abs(initWordi) as CmComNewlinerWordi);
          prevSlide.ids.add(makeCmBroadcastMonolineSlideOrdLineStrId(ord.wid, linei, repeati, digit));
          if (digit) prevSlide.ids.add(makeCmBroadcastMonolineSlideOrdLineStrId(ord.wid, linei, repeati, null));
        }
      });
    });

    slides = filterFullSlides();

    for (let slidei = slides.length - 1; slidei >= 0; slidei--) {
      const slide = slides.at(slidei);

      if (slide) {
        slide.text = slide.lines.join('\n').trim();

        if (slide.ord.isVisible || isShowInvisibleSlides) {
          const nextSlide = slides.at(slidei + 1);

          if (nextSlide) nextSlide.minText ??= makeSymbolFreeUpperCaseSlavicText(nextSlide.text);
          slide.minText ??= makeSymbolFreeUpperCaseSlavicText(slide.text);

          if (nextSlide?.minText === slide.minText) {
            slide.rem = (nextSlide.rem ??= 1) + 1;
            slide.r = nextSlide.r ??= { r: 1 };
            slide.r.r++;
          }
        }
      }
    }

    for (let slidei = 0; slidei < slides.length; slidei++) {
      const slide = slides.at(slidei);

      if (slide?.r) {
        slide.text = makeCmComOrderRepeatedText(slide.text, slide.r.r, slide.rem);
      }
    }

    return filterFullSlides();
  };

  private _expandRepeats = (() => {
    const startFlagContent = '[*{' as const;
    const endFlagContent = ']*}' as const;

    const escapedStartFlagContent = escapeRegExpSymbols(startFlagContent);
    const escapedEndFlagContent = escapeRegExpSymbols(endFlagContent);

    const flagsReg = makeRegExp(
      `/(, ?)?((?:${escapedStartFlagContent})+)([\\w\\W]+?)((?:${escapedEndFlagContent})+)/g`,
    );
    const startEndFlagReg = makeRegExp(`/${escapedStartFlagContent}|${escapedEndFlagContent}/g`);

    return (text: string) => {
      let isReplaced = false;
      text = `${text}\n`;

      do {
        isReplaced = false;

        text = text.replace(repeatsRegBox.regExp, (...args) => {
          isReplaced = true;

          const {
            lead,
            before: beforeContent,
            content,
            end: endSlashes,
            start: startSlashes,
            endNl,
          } = repeatsRegBox.transform(args);
          const leadMark = lead.trim();

          if (startSlashes.length !== endSlashes.length) {
            const startRepeat = startSlashes.length + 1;

            return `\n${leadMark}${beforeContent}${startFlagContent.repeat(startRepeat)}${content}${endFlagContent.repeat(startRepeat)}${endSlashes}`;
          }

          let repeatedContent = '';
          let flagedContent = content;
          const isNlStart = (!beforeContent && endNl) || content.includes('\n');

          for (let i = startSlashes.length; i > 0; i--) {
            flagedContent = flagedContent.replace(flagsReg, (_all, comma, start, content, end) => {
              start = start.slice(0, -startFlagContent.length);

              return !start || !content
                ? ''
                : `${comma ?? ''}${start}${content}${end.slice(0, -endFlagContent.length)}`;
            });
            const repeati = sliceDiapasoniNum(leadMark, Diapasoni.Repeat) + Math.abs(i - startSlashes.length);

            flagedContent = flagedContent
              .split(makeRegExp('/\\n+/'))
              .map((line, linei) =>
                linei
                  ? setDiapasoniNum(line, Diapasoni.Repeat, repeati + sliceDiapasoniNum(line, Diapasoni.Repeat))
                  : line,
              )
              .join('\n');
            const before =
              i !== startSlashes.length && isNlStart ? `\n${setDiapasoniNum(leadMark, Diapasoni.Repeat, repeati)}` : '';

            // Пунктуация конца повторяемого фрагмента зависит от номера повторения: `.` во всех
            // повторениях, кроме последнего, становится `,`; `,` или `;` в последнем повторении
            // становятся `.`; `!`, `?` и любые другие символы не меняются.
            const occurrencei = startSlashes.length - i;
            const occurrenceText = makeRepeatOccurrenceText(flagedContent, occurrencei, startSlashes.length);

            repeatedContent += `${before}${occurrenceText} `;
          }

          repeatedContent = repeatedContent.replace(startEndFlagReg, '');

          return `\n${leadMark}${beforeContent}${repeatedContent.trim()}${endNl}`;
        });
      } while (isReplaced);

      return text;
    };
  })();
}

const enum Diapasoni {
  Block = 0,
  Line = 1,
  Repeat = 2,
  TotalLine = 3,
  Last,
}

const enum StartDigits {
  it = 5,
}

const digitDiapasons = [
  StartDigits.it * Diapasoni.Block,
  StartDigits.it * Diapasoni.Line,
  StartDigits.it * Diapasoni.Repeat,
  StartDigits.it * Diapasoni.TotalLine,
  StartDigits.it * Diapasoni.Last,
] as const;

const padStart = (num: number) => `${num}`.padStart(StartDigits.it, '0');
const allStartDigits = digitDiapasons[Diapasoni.Last];

/**
 * Исправляет пунктуацию повторяемого фрагмента в конкретном повторении: последняя непустая
 * строка фрагмента получает пунктуацию по номеру повторения. Служебные префиксы строк
 * и хвостовые пробелы сохраняются, пустые строки в конце фрагмента пропускаются.
 */
const makeRepeatOccurrenceText = (text: string, occurrencei: number, repeatsCount: number) => {
  // Пунктуация зависит от повторения только начиная со второго повторения
  if (repeatsCount < 2) return text;

  // Идём по строкам с конца без split: нужна только последняя непустая строка
  let lineEnd = text.length;

  while (lineEnd > 0) {
    const lineStart = text.lastIndexOf('\n', lineEnd - 1) + 1;
    // Служебный префикс есть у всех строк, кроме самой первой
    const contentStart = lineStart ? lineStart + allStartDigits : 0;
    const lineText = text.slice(contentStart, lineEnd);

    if (lineText.trim()) {
      const fixedLineText = takeRepeatOccurrenceText(lineText, occurrencei, repeatsCount);

      // Пунктуация не изменилась — сразу возвращаем исходный текст без сборки строки
      if (fixedLineText === lineText) return text;

      return `${text.slice(0, contentStart)}${fixedLineText}${text.slice(lineEnd)}`;
    }

    if (!lineStart) return text;
    lineEnd = lineStart - 1;
  }

  return text;
};

const sliceDiapasoniNum = <Dia extends Diapasoni>(
  line: string | nil,
  diapasoni: Dia,
): Dia extends Diapasoni.TotalLine | Diapasoni.Line
  ? CmComLinei
  : Dia extends Diapasoni.Repeat
    ? CmComNewlinerRepeati
    : number => +(line?.slice(digitDiapasons[diapasoni], digitDiapasons[diapasoni + 1]) || 0) as never;

const setDiapasoniNum = (line: string, diapasoni: Diapasoni, num: number) => {
  return `${line.slice(0, digitDiapasons[diapasoni])}${padStart(num)}${line.slice(digitDiapasons[diapasoni + 1])}`;
};

const sliceClearHeapLine = (line: string | nil) => (line?.slice(allStartDigits) || '') as CmComLineText;

const repeatsRegBox = makeNamedRegExp(
  // regexpert:
  // stringify $0
  `/(?<lead>(^|\\n)\\d{${allStartDigits}})(?<before>.*?)(?<start>/+)(?:${comNbsp})?(?<content>[^\\\\/]*?)(?:${comNbsp})?(?<end>\\\\+)(?<endNl>\\n?)/g`,
);
