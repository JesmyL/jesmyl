import fs from 'node:fs';
import path from 'node:path';
import type { AudioMd5SaveOptions } from './audioMd5Save.model';
import { stripMp3Tags } from './stripMp3Tags';
import { takeFileMd5 } from './takeFileMd5';
import { writeMp3Tags } from './writeMp3Tags';

export const finalizeAudioTempFile = async ({
  tempPath,
  baseDir,
  ext,
  options = { removeTags: true },
}: {
  tempPath: string;
  baseDir: string;
  ext: string;
  options?: AudioMd5SaveOptions;
}): Promise<string> => {
  const { removeTags = true, title, artist } = options;
  const isMp3Tagged = ext.toLowerCase() === 'mp3' && removeTags;
  let targetArtist = artist;
  let targetTitle = title;

  if (isMp3Tagged) {
    const tags = await stripMp3Tags(tempPath);
    if (!targetArtist) targetArtist = tags.artist;
    if (!targetTitle) targetTitle = tags.title;
  }

  const fileMd5 = await takeFileMd5(tempPath);

  if (isMp3Tagged) writeMp3Tags(tempPath, { artist: targetArtist, title: targetTitle });

  const finalFileName = `${fileMd5}.${ext}`;
  const finalPath = path.join(baseDir, finalFileName);

  if (fs.existsSync(finalPath)) fs.unlinkSync(tempPath);
  else fs.renameSync(tempPath, finalPath);

  return finalFileName;
};
