import { makeRegExp } from 'regexpert';
import { CmComOrderWidZero, IExportableOrder, Langi } from 'shared/api';
import { enRuLetterVisualEquivalentLazy } from 'shared/const/letter-eqs';
import { incrementNumber } from 'shared/utils';
import { checkIsNil, checkIsNotNil, checkIsString } from 'shared/utils/checkIs';
import { checkIsChordLine } from 'shared/utils/cm/com/chordLine.utils';
import { slavicLowerLettersStr } from 'shared/utils/cm/com/const';
import { objectLength } from 'shared/utils/object.utils';
import { comBlockKinds } from 'shared/values/cm/block-kinds/BlockKind';
import { KindBlock } from 'shared/values/cm/block-kinds/KindBlock';
import { EditableComBlocks } from './30-Blocks';

export class EditableComParseBlocks extends EditableComBlocks {
  static async parseBlocksFromClipboard(value: string, cb?: (blocks: string[]) => boolean) {
    const blocks = value.trim().split(makeRegExp('/\\n\\s*\\n/'));

    if ((cb && cb(blocks)) !== false) this.parseBlocks(blocks);
  }

  static parseBlocks(blocks: string[] | string) {
    type Unit = {
      kind?: KindBlock;
      chords?: string;
      text?: string;
      texti?: number;
      chordsi?: number;
      cleanText?: string;
      firstLineSlogs?: number;
    };

    const units: Unit[] = [];
    let wid = CmComOrderWidZero;
    const errors: string[] = [];
    const slogUnits: Record<number, Unit[]> = {};

    (checkIsString(blocks) ? blocks.split(makeRegExp('/\\n+\\s*\\n+/')) : blocks).forEach(block => {
      if (!block) return;
      const unit: Unit = {};
      const textLines: string[] = [];
      const chordLines: string[] = [];
      units.push(unit);

      block.split('\n').forEach((line, linei) => {
        const freeLine = line.replace(makeRegExp('/\\s+/g'), ' ').trim();

        if (!linei) {
          unit.kind = this.takeStyleByTitle(freeLine);
          if (unit.kind) return;
        }

        if (checkIsChordLine(freeLine)) {
          chordLines.push(freeLine);
        } else {
          if (!objectLength(textLines)) {
            const slogsCount = objectLength(freeLine.match(makeRegExp('/[аеёиоуэыяюaeouiіїє]/gi')));
            unit.firstLineSlogs = slogsCount;
            (slogUnits[slogsCount] ??= []).push(unit);
          }

          textLines.push(freeLine);
        }
      });

      let chords: string | und;

      if (chordLines.length) {
        chords = chordLines.join('\n');
      } else if (textLines.length && unit.kind) {
        const sameUnit = units.find(u => unit.kind === u.kind && unit !== u);
        if (sameUnit) chords = sameUnit.chords;
      }

      if (textLines.length) {
        unit.text = textLines.join('\n');
        unit.cleanText = unit.text.replace(makeRegExp(`/[^${slavicLowerLettersStr} \\n]/gi`), '');
      }

      unit.chords = chords;
    });

    // Если во всём разборе нет ни одного аккордного блока, блокам без аккордных строк записывается один аккорд `A`.
    if (units.every(unit => !unit.chords)) {
      units.forEach(unit => {
        if (unit.text) unit.chords = 'A';
      });
    }

    const texts: string[] = [];
    const chords: string[] = [];
    const unitSlogGroups = Object.values(slogUnits).sort((a, b) => b.length - a.length);

    const orders: IExportableOrder[] = [];

    units.forEach((unit, uniti) => {
      if (checkIsNil(unit.kind) && comBlockKinds) {
        if (!unit.text) {
          if (!uniti) unit.kind = comBlockKinds.forChordedBlock[0];
          else unit.kind = comBlockKinds.forChordedBlock[1];
        }
        const prevUnit = units[uniti - 1];
        if (prevUnit?.kind && prevUnit.text && unit.firstLineSlogs === prevUnit.firstLineSlogs) {
          const style = comBlockKinds.getNextLevelSortedStyle(prevUnit.kind);
          if (style) unit.kind = style;
        } else {
          const uniti = unitSlogGroups.findIndex(units => units.includes(unit));
          if (uniti > -1) {
            const style = comBlockKinds.getNextLevelSortedStyle(uniti);
            if (style) unit.kind = style;
          }
        }
      }

      if (unit.text) {
        let texti: number;
        const sameTextUnit = units.find(u => u.cleanText === unit.cleanText && checkIsNotNil(u.texti));

        if (checkIsNotNil(sameTextUnit?.texti)) texti = sameTextUnit.texti;
        else texti = texts.push(unit.text) - 1;

        unit.texti = texti;
      }

      if (unit.chords) {
        let chordsi: number;
        const sameChordsUnit = units.find(u => u.chords === unit.chords && checkIsNotNil(u.chordsi));

        if (checkIsNotNil(sameChordsUnit?.chordsi)) chordsi = sameChordsUnit.chordsi;
        else chordsi = chords.push(unit.chords) - 1;

        unit.chordsi = chordsi;
      }

      const ord: IExportableOrder = { w: (wid = incrementNumber(wid, 1)) };

      const similarOrd = orders.find(ord => ord.c === unit.chordsi && ord.t === unit.texti && ord.k === unit.kind?.key);
      if (similarOrd) {
        ord.a = similarOrd.w;
      } else {
        if (checkIsNotNil(unit.chordsi)) ord.c = unit.chordsi;
        if (checkIsNotNil(unit.texti)) ord.t = unit.texti;
        if (checkIsNotNil(unit.kind)) ord.k = unit.kind.key;
      }

      orders.push(ord);
    });

    return {
      com: {
        l: Langi.Ru,
        c: objectLength(chords) ? chords : [''],
        t: objectLength(texts) ? texts.map(text => enRuLetterVisualEquivalentLazy().repl(text)) : [''],
        o: orders.filter(ord => checkIsNotNil(ord.t) || checkIsNotNil(ord.c) || checkIsNotNil(ord.a)),
      },
      errors,
    };
  }
}
