import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { makeRegExp } from 'regexpert';
import { CmComBlockKindKey } from 'shared/values/cm/block-kinds/BlockKind.model';

export const takeCmEditorComTabAudioGoogleSearch = (ccom: EditableCom) => [
  () => {
    const ord = ccom.orders?.find(ord => ord.kind === CmComBlockKindKey.Two);
    return `"${ccom.name}" ${ord?.text.replace(makeRegExp('/\\n+/g'), ' ') ?? ''}`;
  },
  () => {
    const ord = ccom.orders?.find(ord => ord.kind === CmComBlockKindKey.One);
    return `"${ccom.name}" ${ord?.text.replace(makeRegExp('/\\n+/g'), ' ') ?? ''}`;
  },
  () => `"${ccom.name}"`,
];
