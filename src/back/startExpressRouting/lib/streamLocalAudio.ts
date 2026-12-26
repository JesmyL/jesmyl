import { Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { pipeline } from 'node:stream';
import { emptyFunc } from 'shared/utils';

const audioMimeByExt: Record<string, string> = {
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  ogg: 'audio/ogg',
  wav: 'audio/wav',
};

export const streamLocalAudio = (res: Response, filePath: string) => {
  const ext = path.extname(filePath).slice(1).toLowerCase();
  res.setHeader('Content-Type', audioMimeByExt[ext] ?? 'audio/mpeg');
  pipeline(fs.createReadStream(filePath), res, emptyFunc);
};
