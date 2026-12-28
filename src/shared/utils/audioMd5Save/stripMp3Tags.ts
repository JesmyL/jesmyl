import fs from 'node:fs';
import nodeID3 from 'node-id3';
import { cleanText } from './cleanText';

const id3v1 = { signature: 'TAG', size: 128 } as const;

export const stripMp3Tags = async (tempPath: string): Promise<{ artist: string; title: string }> => {
  const currentTags = nodeID3.read(tempPath);

  const stripResult = nodeID3.removeTags(tempPath);
  if (stripResult !== true) throw `ID3v2 strip failed: ${stripResult}`;

  const fileHandle = await fs.promises.open(tempPath, 'r+');
  try {
    const { size } = await fileHandle.stat();
    if (size > id3v1.size) {
      const tail = Buffer.alloc(id3v1.size);
      await fileHandle.read(tail, 0, id3v1.size, size - id3v1.size);
      if (tail.toString('latin1', 0, id3v1.signature.length) === id3v1.signature) {
        await fileHandle.truncate(size - id3v1.size);
      }
    }
  } finally {
    await fileHandle.close();
  }

  return { artist: cleanText(currentTags.artist), title: cleanText(currentTags.title) };
};
