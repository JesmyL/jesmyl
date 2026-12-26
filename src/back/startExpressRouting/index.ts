import { checkIsScheduleUserAllowed } from 'back/apps/index/schedules/schedule-modificators';
import { takeScheduleWidgetTiny } from 'back/apps/index/schedules/schedule.tiny';
import { takeUserTiny } from 'back/apps/index/tinies/userTiny';
import { tokenSecretFileStore } from 'back/complect/soki/file-stores';
import { translateBackTexts } from 'back/locales/back';
import { makeCertBotFilePath } from 'back/utils';
import { eq } from 'drizzle-orm';
import express, { Request, Response } from 'express';
import fs from 'fs';
import http from 'http';
import https from 'https';
import jwt from 'jsonwebtoken';
import md5 from 'md5';
import net from 'net';
import { Readable, pipeline, type Duplex } from 'node:stream';
import path from 'path';
import { makeRegExp } from 'regexpert';
import {
  CmComWid,
  HttpLink,
  HttpNumLeadLink,
  Langi,
  ScheduleWidgetWid,
  UserAuth,
  hostConfig,
  remoteAuthCheckRoutePath,
} from 'shared/api';
import { pullCmAudiosExpressRoutePath, pullFilesExpressSecretQueryName } from 'shared/api/pullFiles.utils';
import { Bool } from 'shared/enums';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { emptyFunc, extractNumber, itIt } from 'shared/utils';
import { checkIsString } from 'shared/utils/checkIs';
import { createSecureContext, type SecureContext } from 'tls';
import { WebSocketServer } from 'ws';
import * as secret from '../../../do/secret.md5.json';
import { vitePWAOptions } from '../../../vite-pwa.options';
import { takeComwTiny } from '../apps/cm/com.tiny';
import {
  takeAudioHttpLink,
  takeAudioLinkRowByTail,
  takeAudioTailFromRequestPath,
} from '../audio/lib/md5LinkRedirectDict';
import { takeAudioFilePath } from '../audio/lib/takeAudioFileDuration';
import { backConfig } from '../config/backConfig';
import { catDB, comDB } from '../drizzle.schema';
import { db } from '../drizzle/drizzle.db';
import { hostRootDir, lazyEnvJson } from '../envJson';
import { pullFilesExpressRoute } from './pullFiles';
import { pushFilesExpressRoute } from './pushFiles';
import { streamLocalAudio } from './lib/streamLocalAudio';

export const startExpressRouting = async (wsServer: WebSocketServer) => {
  const app = express();

  const isSearchBotReg = /(google|bing|yandex|duckduck|telegram|twitter)bot|slurp|vk\.com/;

  app.get('/sw.js', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Content-Type', 'application/javascript');
    res.sendFile(`${hostRootDir}/sw.js`, (err: Error) => {
      if (err && !res.headersSent) {
        res.status(404).send('File not found');
      }
    });
  });

  app.get('/pult.html', (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(hostRootDir, 'pult.html'), (err: Error) => {
      if (err && !res.headersSent) res.status(404).send('File not found');
    });
  });

  app.get('/pult-assets.json', (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.sendFile(path.join(hostRootDir, 'pult-assets.json'), (err: Error) => {
      if (err && !res.headersSent) res.status(404).send('File not found');
    });
  });

  app.use(express.json());
  app.use('/assets', express.static(`${hostRootDir}/assets`));
  app.use('/sounds', express.static(`${hostRootDir}/sounds`));
  app.use('/resource', express.static(`${hostRootDir}/resource`));
  app.use('/resource', (_req, res) => res.sendStatus(404));

  const makeDownRoute = <Route extends `/down${string}`>(route: Route) => {
    app.use(route, async (req, res, next) => {
      const rangeHeader = req.headers.range;

      if (!rangeHeader || !rangeHeader.includes(',')) {
        return next();
      }

      const filePath = path.join(`${hostRootDir}${route}`, req.path);

      if (!fs.existsSync(filePath)) {
        return res.status(404).end();
      }

      const stat = fs.statSync(filePath);
      const fileSize = stat.size;

      const ranges = rangeHeader.replace(/bytes=/, '').split(',');
      const boundary = 'ELECTRON_UPDATER_BOUNDARY';

      res.status(206);
      res.setHeader('Content-Type', `multipart/byteranges; boundary=${boundary}`);

      const sendRange = (r: string) => {
        return new Promise((resolve, reject) => {
          const [startStr, endStr] = r.split('-');
          const start = parseInt(startStr, 10);
          const end = endStr ? parseInt(endStr, 10) : fileSize - 1;

          let head = `\r\n--${boundary}\r\n`;
          head += `Content-Type: application/octet-stream\r\n`;
          head += `Content-Range: bytes ${start}-${end}/${fileSize}\r\n\r\n`;

          res.write(head);

          const fileStream = fs.createReadStream(filePath, { start, end });
          fileStream.pipe(res, { end: false });

          fileStream.on('end', () => resolve(1));
          fileStream.on('error', err => reject(err));
        });
      };

      try {
        for (const r of ranges) {
          await sendRange(r);
        }
        res.write(`\r\n--${boundary}--\r\n`);
        res.end();
      } catch (err) {
        console.error('Ошибка отправки блоков:', err);
        if (!res.writableEnded) {
          res.status(500).end();
        }
      }
    });

    app.use(route, express.static(`${hostRootDir}${route}`));
  };

  makeDownRoute('/down');
  makeDownRoute('/down1');

  pullFilesExpressRoute(app);
  pushFilesExpressRoute(app);

  app.options(remoteAuthCheckRoutePath, (_req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Cache-Control', 'no-store');
    res.sendStatus(204);
  });

  app.post(remoteAuthCheckRoutePath, async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'no-store');

    const body = req.body as { token?: unknown; schw?: unknown } | nil;
    const token = body?.token;
    if (!checkIsString(token)) {
      res.json({ ok: false });
      return;
    }

    const schwScalar = body?.schw;
    const schw =
      typeof schwScalar === 'number' && Number.isInteger(schwScalar) && schwScalar > 0
        ? (schwScalar as ScheduleWidgetWid)
        : null;

    try {
      jwt.verify(token, tokenSecretFileStore.getValue().token, { algorithms: ['HS256'] });

      const auth = jwt.decode(token) as UserAuth | nil;
      if (!auth?.login) {
        res.json({ ok: false });
        return;
      }

      const user = await takeUserTiny({ l: auth.login });
      if (!user) {
        res.json({ ok: false });
        return;
      }

      const sch = schw == null ? null : await takeScheduleWidgetTiny({ w: schw }, false);
      const isScheduleAllowed = sch != null && (await checkIsScheduleUserAllowed(sch, auth));

      res.json({
        ok: true,
        user: {
          login: user.l,
          fio: user.uauth?.fio,
          nick: user.uauth?.nick,
          email: user.uauth?.email,
        },
        isScheduleAllowed,
      });
    } catch {
      res.json({ ok: false });
    }
  });

  app.get(pullCmAudiosExpressRoutePath, async (req, res) => {
    if (
      !checkIsString(req.query[pullFilesExpressSecretQueryName]) ||
      md5(req.query[pullFilesExpressSecretQueryName]) !== secret.md5ecret
    ) {
      res.status(401).send('Secret Error');
      return;
    }

    try {
      const coms = await db.select({ al: comDB.al, n: comDB.n }).from(comDB);
      const audios: Record<HttpLink | HttpNumLeadLink, string> = {};

      for (const { al, n } of coms) {
        for (const audioValue of al ?? []) {
          const row = await takeAudioLinkRowByTail(audioValue);

          if (!row) {
            console.warn(`Пропущено аудио "${audioValue}" песни "${n}": ссылка не найдена в словаре`);
            continue;
          }

          if (row.local === Bool.True) continue;
          if (!row.link) continue;

          audios[row.link] = n;
        }
      }

      res.json(audios);
    } catch (error) {
      console.error(error);
      res.status(500).send('ERROR');
    }
  });

  const isRequestFromSearchBot = (req: Request) => {
    const ua = (req.get('User-Agent') || '').toLowerCase();
    return isSearchBotReg.test(ua);
  };

  const langiByLangCode: Record<string, Langi> = {
    ru: Langi.Ru,
    ua: Langi.Ua,
    uk: Langi.Ua,
    kz: Langi.Kz,
    kk: Langi.Kz,
    en: Langi.En,
  };

  const takeRequestLangi = (req: Request): Langi | nil => {
    const acceptLanguage = req.get('accept-language');
    if (!acceptLanguage) return null;

    const langCode = acceptLanguage.split(',', 1)[0].split(makeRegExp('/[-_]/'), 1)[0].toLowerCase();

    return langiByLangCode[langCode];
  };

  const makeOgMeta = (ogProperty: string, content: string) =>
    `<meta property="og:${ogProperty}" content="${content.replace(makeRegExp('/"/g'), "'")}" />`;

  const audioPathPrefix = '/audio/';
  const trackPathPrefix = '/track/';

  const makePage = ({
    bodyContent = '',
    title = 'JesmyL',
    langi,
    ogDescription,
    ogAudio,
  }: {
    bodyContent?: string;
    title?: string;
    langi?: Langi;
    ogDescription?: string;
    ogAudio?: {
      url: string;
      title: string;
    };
  }) => {
    const description = ogDescription || translateBackTexts(langi, BackLocaleKey.OgAppDescription);

    return `<!DOCTYPE html>
<html>
  <head>
    <title>${title}</title>

    <meta name="description" content="${description}" />
    <meta charset="UTF-8" />

    ${makeOgMeta('title', title)}
    ${makeOgMeta('description', description)}
    ${makeOgMeta('image', `${hostConfig.url}/android-chrome-512x512.png`)}
    ${makeOgMeta('image:width', '512')}
    ${makeOgMeta('image:height', '512')}
    ${makeOgMeta('url', hostConfig.url)}
    ${makeOgMeta('type', 'website')}
    ${
      ogAudio
        ? `
          ${makeOgMeta('audio', ogAudio.url)}
          ${makeOgMeta('audio:title', ogAudio.title)}
          ${makeOgMeta('audio:type', 'audio/mpeg')}`
        : ''
    }
  </head>
  <body>${bodyContent}</body>
</html>`;
  };

  app.get(/^\/track\//, async (req: Request, res: Response) => {
    const langi = takeRequestLangi(req) ?? undefined;
    const requestedValue = takeAudioTailFromRequestPath(req.url.slice(trackPathPrefix.length));
    const audioRow = await takeAudioLinkRowByTail(requestedValue);

    if (audioRow?.local === Bool.True) {
      const filePath = takeAudioFilePath(audioRow.md5);

      if (!filePath) {
        res.sendStatus(404);
        return;
      }

      if (isRequestFromSearchBot(req)) {
        res
          .status(200)
          .contentType('text/html')
          .send(
            makePage({
              langi,
              ogDescription: translateBackTexts(langi, BackLocaleKey.OgAudioTrack),
              ogAudio: {
                title: translateBackTexts(langi, BackLocaleKey.OgAudioTrack),
                url: `${hostConfig.url}${trackPathPrefix}${requestedValue}`,
              },
            }),
          );
        return;
      }

      res.setHeader('Access-Control-Allow-Origin', '*');
      streamLocalAudio(res, filePath);
      return;
    }

    const upstreamUrl = await takeAudioHttpLink(requestedValue);
    if (!upstreamUrl) {
      res.sendStatus(404);
      return;
    }

    if (isRequestFromSearchBot(req)) {
      res
        .status(200)
        .contentType('text/html')
        .send(
          makePage({
            langi,
            ogDescription: translateBackTexts(langi, BackLocaleKey.OgAudioTrack),
            ogAudio: { title: translateBackTexts(langi, BackLocaleKey.OgAudioTrack), url: upstreamUrl },
          }),
        );
      return;
    }

    res.setHeader('Access-Control-Allow-Origin', '*');

    try {
      const upstream = await fetch(upstreamUrl);

      if (!upstream.body) {
        res.status(502).end();
        return;
      }

      res.status(upstream.status);
      res.setHeader('Content-Type', upstream.headers.get('content-type') || 'audio/mpeg');

      // With content-encoding present undici already decoded the body, so upstream content-length is wrong.
      const contentLength = upstream.headers.get('content-length');
      if (contentLength && !upstream.headers.get('content-encoding')) res.setHeader('Content-Length', contentLength);

      req.on('close', () => upstream.body?.cancel().catch(emptyFunc));
      pipeline(Readable.fromWeb(upstream.body as never), res, emptyFunc);
    } catch (error) {
      console.error('Track proxy error:', error);
      if (!res.headersSent) res.status(502).end();
    }
  });

  app.get(/^[^?#]+\.(js|png|json|mp3)($|[?#])/, async (req: Request, res: Response) => {
    const langi = takeRequestLangi(req) ?? undefined;

    if (req.params[0] === 'mp3') {
      try {
        let externalUrl = req.url;
        let ogDescription = translateBackTexts(langi, BackLocaleKey.OgAudioTrack);
        let localFilePath: string | nil = null;

        if (req.url.startsWith(audioPathPrefix)) {
          const [comwStr, num] = req.url.slice(audioPathPrefix.length).split(makeRegExp('/\\.mp3|_/')) as [
            `${CmComWid}`,
            `${number}`,
          ];
          const com = await takeComwTiny({ w: extractNumber(comwStr) }, false);

          if (!com?.al?.length) {
            res.sendStatus(404);
            return;
          }

          const audioValue = [com.al].flat()[+num || 0];
          const audioRow = await takeAudioLinkRowByTail(audioValue);

          if (audioRow?.local === Bool.True) {
            const filePath = takeAudioFilePath(audioRow.md5);

            if (!filePath) {
              res.sendStatus(404);
              return;
            }

            localFilePath = filePath;
            externalUrl = `${hostConfig.url}${trackPathPrefix}${audioValue}`;
          } else {
            const externalLink = await takeAudioHttpLink(audioValue);

            if (!externalLink) {
              res.sendStatus(404);
              return;
            }

            externalUrl = externalLink;
          }

          ogDescription = `${com.i + 1}. ${com.n}\n`;

          const cats = await db.select().from(catDB).where(eq(catDB.isRemoved, Bool.False));

          cats.forEach(cat => {
            if (cat.d?.[com.w]) ogDescription += `\n${cat.n} ${cat.d[com.w]}`;
            if (cat.s?.includes(com.w)) ogDescription += `\n${cat.n}`;
          });
        }

        if (isRequestFromSearchBot(req)) {
          const customPage = makePage({
            langi,
            ogDescription,
            ogAudio: { title: ogDescription, url: externalUrl },
          });
          return res.status(200).contentType('text/html').send(customPage);
        }

        if (localFilePath) {
          streamLocalAudio(res, localFilePath);
          return;
        }

        res.setHeader('Referrer-Policy', 'no-referrer');
        res.redirect(302, externalUrl);
      } catch (error) {
        console.error('Proxy error:', error);
        res.status(500).send('Stream failed');
      }

      return;
    }

    if (req.params[0] === 'png')
      res.set({
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=3600',
      });

    res.sendFile(`${hostRootDir}${req.url}`, (err: Error) => {
      if (err && !res.headersSent) {
        res.status(404).send('File not found');
      }
    });
  });

  app.get(`/${vitePWAOptions.manifestFilename}`, (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Content-Type', 'application/manifest+json');

    res.sendFile(path.join(__dirname, 'build', vitePWAOptions.manifestFilename), (err: Error) => {
      if (err && !res.headersSent) {
        res.status(404).send('File not found');
      }
    });
  });

  app.use(async (req: Request, res: Response) => {
    if (isRequestFromSearchBot(req)) {
      const langi = takeRequestLangi(req) ?? undefined;
      let descriptionFromSearchParams = '';

      try {
        const schwMatch = req.url.match(makeRegExp('/\\bschw=(\\d+(?:\\.\\d+)?)/'));

        if (schwMatch && +schwMatch[1]) {
          const schedule = await takeScheduleWidgetTiny({ w: +schwMatch[1] as ScheduleWidgetWid }, false);

          if (schedule) {
            descriptionFromSearchParams += `\n\n${translateBackTexts(langi, BackLocaleKey.OgSchedule, {
              t: `${schedule.title}${schedule.topic ? `: ${schedule.topic}` : ''}`,
            })}`;
          }
        }
      } catch (_e) {
        //
      }

      try {
        const comwMatch = req.url.match(makeRegExp('/\\bcomw=(\\d+(?:\\.\\d+)?)/'));
        if (comwMatch && +comwMatch[1]) {
          const com = await takeComwTiny({ w: +comwMatch[1] as CmComWid }, false);

          if (com) {
            descriptionFromSearchParams += `\n\n${com.i + 1}. ${com.n}`;
            const cats = await db.select().from(catDB).where(eq(catDB.isRemoved, Bool.False));
            let categories = '';

            cats.forEach(cat => {
              if (cat.d?.[com.w]) categories += `\n${cat.n} ${cat.d[com.w]}`;
            });

            if (categories) descriptionFromSearchParams += `\n${categories}`;
            if (com.al) descriptionFromSearchParams += `\n\n${hostConfig.url}${audioPathPrefix}${com.w}.mp3`;
          }
        }
      } catch (_e) {
        //
      }

      res
        .type('text/html')
        .status(200)
        .send(makePage({ langi, ogDescription: descriptionFromSearchParams.trim() }));

      return;
    }

    res.sendFile(path.resolve(`${hostRootDir}/index.html`), (err: Error) => {
      if (err && !res.headersSent) {
        res.status(404).send('File not found');
      }
    });
  });

  const { subHost } = lazyEnvJson();
  const port = +(process.env.PORT || 4446);
  const httpsPort = backConfig.isTest ? port : 443;

  const devCertDir = `${hostRootDir}/dev-certs`;

  const readCert = (fileName: string, host = hostConfig.host) => {
    try {
      return fs.readFileSync(
        backConfig.isTest ? `${devCertDir}/${fileName}.pem` : makeCertBotFilePath(fileName, host),
        'utf8',
      );
    } catch (_e) {
      //
    }
  };

  const key = readCert('privkey');
  const cert = readCert('fullchain');

  const upgradeHandler = (request: http.IncomingMessage, socket: Duplex, head: Buffer) => {
    const pathname = request.url ? new URL(request.url, 'http://localhost').pathname : '';
    if (backConfig.isTest || pathname === '/websocket/' || pathname === '/websocket') {
      wsServer.handleUpgrade(request, socket, head, ws => {
        wsServer.emit('connection', ws, request);
      });
    } else {
      socket.destroy();
    }
  };

  if (key && cert) {
    const baseContext = createSecureContext({ key, cert });
    const subKey = subHost ? readCert('privkey', subHost) : undefined;
    const subCert = subHost ? readCert('fullchain', subHost) : undefined;

    const sniContexts = new Map<string, SecureContext>([[hostConfig.host.toLowerCase(), baseContext]]);

    if (subHost && subKey && subCert)
      sniContexts.set(subHost.toLowerCase(), createSecureContext({ key: subKey, cert: subCert }));

    if (!backConfig.isTest)
      http
        .createServer((req, res) => {
          res.writeHead(301, { Location: `https://${req.headers.host}${req.url}` });
          res.end();
        })
        .listen(80, '0.0.0.0', () => console.info('HTTP редирект запущен на порту 80'));

    const httpsServer = https
      .createServer(
        {
          key,
          cert,
          SNICallback: (servername, callback) => {
            callback(null, sniContexts.get(servername?.toLowerCase() ?? '') ?? baseContext);
          },
        },
        app,
      )
      .on('upgrade', upgradeHandler);

    if (!backConfig.isTest)
      httpsServer.listen(httpsPort, '0.0.0.0', () => console.info(`HTTPS запущен на порту ${httpsPort}`));
    else {
      const httpServer = http.createServer(app).on('upgrade', upgradeHandler);

      net
        .createServer(socket => {
          socket.on('error', emptyFunc);
          socket.once('data', chunk => {
            const isTls = chunk[0] === 0x16;

            if (isTls) socket.pause();

            socket.unshift(chunk);
            (isTls ? httpsServer : httpServer).emit('connection', socket);
          });
        })
        .listen(port, '0.0.0.0', () => console.info(`HTTP+HTTPS запущен на порту ${port}`));
    }
  } else {
    http
      .createServer(app)
      .on('upgrade', upgradeHandler)
      .listen(port, '0.0.0.0', () => console.info(`WS запущен локально`));
  }

  process.on('uncaughtException', err => {
    console.error('Критическая ошибка:', err);
    console.error([err?.message ?? err, err?.cause, err?.stack].filter(itIt).join('\n\n\n'));
  });

  process.on('unhandledRejection', reason => {
    console.error('Необработанный промис:', reason);
    console.error(`${reason}`);
  });
};
