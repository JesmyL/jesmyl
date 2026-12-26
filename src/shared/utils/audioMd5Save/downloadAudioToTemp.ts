import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';

const extAliases: Record<string, string> = { mpeg: 'mp3', mpga: 'mp3' };

export const downloadAudioToTemp = async (url: string, tempPath: string): Promise<string> => {
  let fileStream: fs.WriteStream | null = null;

  try {
    const response = await fetch(url);
    if (!response.ok) throw `Ошибка сети: ${response.status} ${response.statusText}`;
    if (!response.body) throw 'Тело ответа пустое или отсутствует.';

    let ext = path.extname(new URL(url).pathname).replace('.', '');
    if (!ext) {
      const contentType = response.headers.get('content-type') || '';
      ext = contentType.split('/')?.[1] || 'bin';
      ext = ext.split(';', 1)[0].trim();
    }
    ext = extAliases[ext.toLowerCase()] ?? ext;

    fileStream = fs.createWriteStream(tempPath);
    const nodeReadable = Readable.fromWeb(response.body as never);
    for await (const chunk of nodeReadable) {
      fileStream.write(Buffer.from(chunk));
    }

    await new Promise<void>(resolve => {
      if (fileStream) fileStream.end(resolve);
      else resolve();
    });
    fileStream = null;

    return ext;
  } catch (error) {
    if (fileStream) fileStream.destroy();
    throw error;
  }
};
