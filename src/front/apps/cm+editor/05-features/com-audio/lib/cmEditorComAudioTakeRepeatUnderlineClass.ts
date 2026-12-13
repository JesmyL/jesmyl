import { CmComNewlinerRepeati } from 'shared/api';

export const cmEditorComAudioTakeRepeatUnderlineClass = (
  repeati: CmComNewlinerRepeati,
  realRepeatis: Set<CmComNewlinerRepeati>,
) => (realRepeatis.has(repeati) ? (repeati > 1 ? 'underline decoration-double' : 'underline') : undefined);
