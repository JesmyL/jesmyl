import { lazyEnvJson } from 'back/envJson';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { checkIsEndsWith } from 'shared/utils/checkIs';
import type { AudioMd5SaveOptions } from './audioMd5Save/audioMd5Save.model';
import { downloadAudioToTemp } from './audioMd5Save/downloadAudioToTemp';
import { finalizeAudioTempFile } from './audioMd5Save/finalizeAudioTempFile';

export const downloadFileMd5Rename = async (
  saveDir: `${string}/`,
  url: string,
  options: AudioMd5SaveOptions = { removeTags: true },
): Promise<string> => {
  const { hostRootDir } = lazyEnvJson();

  const baseDir = path.resolve(hostRootDir, saveDir);

  const cleanDir = checkIsEndsWith(saveDir, '/') ? saveDir.slice(0, -1) : saveDir;
  const tempDir = path.resolve(hostRootDir, `${cleanDir}-tmp`);

  const tempPath = path.join(tempDir, `download_${crypto.randomUUID()}.tmp`);

  try {
    if (!fs.existsSync(baseDir)) fs.mkdirSync(baseDir, { recursive: true });
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

    const ext = await downloadAudioToTemp(url, tempPath);

    return await finalizeAudioTempFile({ tempPath, baseDir, ext, options });
  } catch (error) {
    fs.rmSync(tempPath, { force: true });

    throw `[downloadFileMd5Rename] ${error instanceof Error ? error.message : error}`;
  }
};
