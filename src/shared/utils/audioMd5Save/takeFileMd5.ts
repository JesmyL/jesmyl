import crypto from 'node:crypto';
import fs from 'node:fs';
import { pipeline } from 'node:stream';

export const takeFileMd5 = (filePath: string): Promise<string> =>
  new Promise<string>((resolve, reject) => {
    const hash = crypto.createHash('md5');
    const readStream = fs.createReadStream(filePath);

    pipeline(readStream, hash, err => {
      if (err) reject(err);
      else resolve(hash.digest('hex'));
    });
  });
