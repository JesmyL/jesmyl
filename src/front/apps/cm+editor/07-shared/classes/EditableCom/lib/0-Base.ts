import { makeRegExp } from 'regexpert';
import { CmCom } from 'shared/const/cm/Com';
import { cmComChordsErrorDict, takeChordsErrorDictValue } from 'shared/model/cm/chords';
import { slavicLowerLettersStr } from 'shared/utils/cm/com/const';
import { comBlockKinds } from 'shared/values/cm/block-kinds/BlockKind';

// Приводит текст и теги к одному виду для сравнения: оставляет только славянские строчные буквы.
const normalizeBlockTitle = (text: string) =>
  text.toLowerCase().replace(makeRegExp(`/[^${slavicLowerLettersStr}]/g`), '');

export class EditableComBase extends CmCom {
  constructor(...args: ConstructorParameters<typeof CmCom>) {
    super(...args);
    this.chords = this.top.c;

    if (cmComChordsErrorDict[this.wid] == null)
      cmComChordsErrorDict[this.wid] = takeChordsErrorDictValue(this.top.c, this.top.c1);

    if (cmComChordsErrorDict[this.wid]) this.chords = [];
    else if (this.isHardChords && this.top.c1) {
      const hardBlocks = this.top.c1.map((block, i) => block || this.top.c[i] || '');
      const chordHeap = this.top.c.map(chords => chords.split('\n').map(line => line.split(' ')));

      this.chords = hardBlocks.some((chordBlock, chordBlocki) => {
        return chordBlock
          .split('\n')
          .some((line, linei) => line.split(' ').length !== chordHeap[chordBlocki]?.[linei]?.length);
      })
        ? []
        : hardBlocks;
    }
  }

  static takeStyleByTitle(text: string) {
    if (!text) return;
    const preparedText = normalizeBlockTitle(text);

    return comBlockKinds?.kinds.find(style =>
      style.tags?.().some(tag => {
        const preparedTag = normalizeBlockTitle(tag);
        return preparedTag !== '' && preparedText.startsWith(preparedTag);
      }),
    );
  }

  transposedHardChords = (delta?: number) => {
    return this.transposedBlocks(delta, this.top.c1?.map((block, i) => block || this.top.c[i] || '') ?? this.top.c);
  };

  transposedSimpleChords = (delta?: number) => {
    return this.top.c && this.transposedBlocks(delta, this.top.c);
  };
}
