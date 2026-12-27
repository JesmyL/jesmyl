import { audioExtensionsStr } from 'shared/const/cm/audio.const';

const audioExtensions = new Set(audioExtensionsStr.split(' '));

export const isAudioFilePath = (pathname: string) => {
  const dot = pathname.lastIndexOf('.');
  if (dot < 0) return false;

  return audioExtensions.has(pathname.slice(dot + 1).toLowerCase());
};
