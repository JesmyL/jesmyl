import path from 'node:path';
import { audioExtensionsStr } from './audio.const';

export const takeAudioExtension = (fileName: string): string | nil => {
  const ext = path.extname(fileName).slice(1).toLowerCase();

  return audioExtensionsStr.split(' ').includes(ext) ? ext : null;
};
