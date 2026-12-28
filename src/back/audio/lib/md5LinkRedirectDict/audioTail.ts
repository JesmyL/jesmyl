import { makeRegExp } from 'regexpert';
import { parseCmAudioTail } from 'shared/api';
import { audioExtensionsStr } from '../audio.const';

export const makeAudioExtensionReg = () => makeRegExp(`/\\.(?:${audioExtensionsStr.split(' ').join('|')})$/i`);

export const takeMd5FromFileName = (fileName: string) => fileName.replace(makeAudioExtensionReg(), '');

/** Значение трека из URL запроса `/track/...`: query-строка отбрасывается, расширение — только у md5-хвоста. */
export const takeAudioTailFromRequestPath = (requestPath: string) => {
  const [pathValue] = requestPath.split('?');
  const extensionlessPathValue = pathValue.replace(makeAudioExtensionReg(), '');

  return parseCmAudioTail(extensionlessPathValue) ? extensionlessPathValue : pathValue;
};
