import { lazyEnvJson } from 'back/envJson';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { checkIsEndsWith } from 'shared/utils/checkIs';
import { finalizeAudioTempFile } from 'shared/utils/audioMd5Save/finalizeAudioTempFile';

export const saveAudioBufferMd5Rename = async (saveDir: `${string}/`, buffer: Buffer, ext: string): Promise<string> => {
  const { hostRootDir } = lazyEnvJson();

  const baseDir = path.resolve(hostRootDir, saveDir);

  const cleanDir = checkIsEndsWith(saveDir, '/') ? saveDir.slice(0, -1) : saveDir;
  const tempDir = path.resolve(hostRootDir, `${cleanDir}-tmp`);

  const tempPath = path.join(tempDir, `upload_${crypto.randomUUID()}.tmp`);

  try {
    if (!fs.existsSync(baseDir)) fs.mkdirSync(baseDir, { recursive: true });
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

    await fs.promises.writeFile(tempPath, buffer);

    return await finalizeAudioTempFile({ tempPath, baseDir, ext });
  } catch (error) {
    fs.rmSync(tempPath, { force: true });

    throw `[saveAudioBufferMd5Rename] ${error instanceof Error ? error.message : error}`;
  }
};
