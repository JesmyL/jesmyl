import { CmComOrderWidNever, IExportableCom } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';
import { eePackFileStore } from 'back/apps/cm/file-stores';
import { hasAwkwardLineBreaks } from 'back/apps/cm/smart-search/hasAwkwardLineBreaks';
import { hasChordsCountMismatch } from 'back/apps/cm/smart-search/hasChordsCountMismatch';
import { hasTextReplacementErrors } from 'back/apps/cm/smart-search/hasTextReplacementErrors';
import { takeChordsBlockIncorrects } from 'shared/utils/cm/com/chordsBlockIncorrectMessage';
import { takeTextBlockIncorrects } from 'shared/utils/cm/com/takeTextBlockIncorrects';

const countBoolean = (value: boolean) => (value ? 1 : 0);

export const countComTextErrors = (comRow: IExportableCom) =>
  comRow.t.reduce(
    (sum, text) => sum + (takeTextBlockIncorrects(text, eePackFileStore.getValue()).errors?.length ?? 0),
    0,
  );

export const countComChordsErrors = (comRow: IExportableCom) => {
  const countBlock = (block: string, isHard: Bool) => {
    const { incorrectChords, complexChords } = takeChordsBlockIncorrects(block, isHard);
    return incorrectChords.length + complexChords.length;
  };

  return (
    comRow.c.reduce((sum, block) => sum + countBlock(block, Bool.False), 0) +
    (comRow.c1?.reduce((sum, block) => sum + (block ? countBlock(block, Bool.True) : 0), 0) ?? 0)
  );
};

export const countComRpErrors = (comRow: IExportableCom) => countBoolean(hasTextReplacementErrors(comRow));

export const countComAwkwardLineBreaksErrors = (comRow: IExportableCom) =>
  countBoolean(hasAwkwardLineBreaks(new CmCom(comRow, null, null, Bool.False)));

export const countComChordsMismatchErrors = (comRow: IExportableCom) => countBoolean(hasChordsCountMismatch(comRow));

export const countComHiddenBlocksErrors = (comRow: IExportableCom) =>
  countBoolean(
    (new CmCom(comRow, null, null, Bool.False).setOrders() ?? []).some(
      ord => ord.wid !== CmComOrderWidNever && !ord.isVisible,
    ),
  );
