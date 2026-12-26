import { audioSaveDir } from 'back/audio/lib/audio.const';
import { registerLocalAudioLink } from 'back/audio/lib/md5LinkRedirectDict';
import { saveAudioBufferMd5Rename } from 'back/audio/lib/saveAudioBufferMd5Rename';
import { takeAudioFilePath } from 'back/audio/lib/takeAudioFileDuration';
import fs from 'node:fs';
import path from 'node:path';
import { CmAudioTail } from 'shared/api';
import { emptyFunc } from 'shared/utils';

export const saveAndRegisterLocalAudio = async (data: string, ext: string): Promise<CmAudioTail> => {
  const md5FileName = await saveAudioBufferMd5Rename(audioSaveDir, Buffer.from(data, 'base64'), ext);
  const md5 = path.parse(md5FileName).name;

  try {
    return (await registerLocalAudioLink(md5)).key;
  } catch (error) {
    const filePath = takeAudioFilePath(md5);
    if (filePath) await fs.promises.unlink(filePath).catch(emptyFunc);
    throw error;
  }
};
