import zlib from 'zlib';

export const maxMp3PageBytes = 5 * 1024 * 1024;

export const decodeMp3PageBody = (body: Buffer, encoding?: string) =>
  (encoding === 'gzip' ? zlib.gunzipSync(body, { maxOutputLength: maxMp3PageBytes }) : body).toString('utf8');
