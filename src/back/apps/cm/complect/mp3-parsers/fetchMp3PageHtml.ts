import { backLocaleError } from 'back/locales/back';
import https from 'https';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { decodeMp3PageBody, maxMp3PageBytes } from './decodeMp3PageBody.utils';
import { takeBrowserHeaders } from './takeBrowserHeaders.utils';

const pageFetchInactivityTimeout = 15000;
const pageFetchDeadline = 15000;

export const fetchMp3PageHtml = (url: string) => {
  let deadline: NodeJS.Timeout;

  return new Promise<string>((resolve, reject) => {
    const request = https.get(url, { headers: takeBrowserHeaders() }, res => {
      if (res.statusCode !== 200) {
        res.resume();
        reject(backLocaleError(BackLocaleKey.ErrorWithNumber, { n: res.statusCode ?? 0 }));
        return;
      }
      const chunks: Buffer[] = [];
      let size = 0;
      res.on('data', (chunk: Buffer | string) => {
        const buffer = Buffer.from(chunk);
        size += buffer.length;
        if (size > maxMp3PageBytes) return fail();
        chunks.push(buffer);
      });
      res.on('end', () => {
        try {
          resolve(decodeMp3PageBody(Buffer.concat(chunks), res.headers['content-encoding']));
        } catch {
          fail();
        }
      });
    });

    function fail() {
      request.destroy();
      reject(backLocaleError(BackLocaleKey.CmMp3PageFetchFailed));
    }

    deadline = setTimeout(fail, pageFetchDeadline);
    request.setTimeout(pageFetchInactivityTimeout, fail);
    request.on('error', fail);
  }).finally(() => clearTimeout(deadline));
};
