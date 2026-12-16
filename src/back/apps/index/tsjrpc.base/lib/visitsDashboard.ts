import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import fs from 'fs';
import path from 'path';
import { hostRootDir } from 'back/envJson';
import { backLocaleError, translateBackTexts } from 'back/locales/back';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { sokiServer } from 'back/complect/soki/SokiServer';
import { throwIfNoUserAccessRight } from 'back/complect/throwIfNoUserAccessRight';
import {
  markDashMessagesRead,
  sendCurrentDashReport,
  takeDashCounters,
  takeDashMessages,
  takeVisitsDashboard,
  updateVisitDayOnline,
} from 'back/dash/visits';
import { onDashMessageStoredEvent, onVisitStoredEvent } from 'back/dash/events';
import { makeDashMessageForViewer } from 'back/dash/messageLocalization';
import { IndexDashTsjrpcModel } from 'shared/api/tsjrpc/index/dash.tsjrpc.model';
import { Langi, LocalSokiAuth, SokiAuthLogin, UserId } from 'shared/api';
import { validEmailRegExp } from 'shared/const/index/regExp.validators';
import { DashReportRecipient, dashReportEmailKinds } from 'shared/model/index/visitsDashboard';
import { emptyFunc } from 'shared/utils';
import { checkIsNotObject } from 'shared/utils/checkIs';
import { objectEntries } from 'shared/utils/object.utils';
import { takeUserAuthName } from 'shared/utils/user.utils';
import { WebSocket } from 'ws';
import { db } from 'back/drizzle/drizzle.db';
import { pushSubscriptionsDB, userDB } from 'back/drizzle.schema';
import { count, eq } from 'drizzle-orm';
import { dashReportRecipientsFileStorage, takeDashReportRecipients } from '../../file-stores';
import { indexServerTsjrpcShareMethods } from '../../tsjrpc.methods';
import { sendSchedulePush } from '../../schedules/app-inform/web-push';
import { takeAllUsersTiny, takeUserTiny } from '../../tinies/userTiny';

/** Считает живые подписки пользователя: нужно и для проверки перед отправкой, и для подсчёта реально обработанных устройств. Считает сама БД через $count, без выгрузки строк. */
const takeUserPushSubscriptionsCount = (userId: UserId) =>
  db.$count(pushSubscriptionsDB, eq(pushSubscriptionsDB.userId, userId));

/**
 * Собирает готовую подсказку точки подписок сразу на языке запрашивающего пользователя:
 * при отсутствии подписок отдаём отдельный текст, при mute добавляем к числу предупреждение, иначе — только число.
 */
const makePushSubscriptionsTitle = (langi = Langi.Ru, subscriptionsCount: number, isMuted: boolean) => {
  if (subscriptionsCount === 0) return translateBackTexts(langi, BackLocaleKey.PushSubscriptionsAbsent);

  return isMuted
    ? `${subscriptionsCount} • ${translateBackTexts(langi, BackLocaleKey.PushCheckMuted)}`
    : `${subscriptionsCount}`;
};

const dashWatchers = new Set<WebSocket>();
const langis = [Langi.Ru, Langi.Ua, Langi.Kz, Langi.En] as const;
const isLangi = (value: unknown): value is Langi => langis.some(langi => langi === value);

/**
 * Проверяет доступ к инструментам PUSH-проверки: подходит либо доступ к дашборду (dash.DASH),
 * либо полный доступ (general.ALL). Сначала пробуем dash, при отказе — general;
 * если не подошёл ни один вариант, вторая проверка бросает locale-ошибку доступа.
 */
const throwIfNoPushTestAccess = async (auth: SokiAuthLogin | LocalSokiAuth | WebSocket | nil) => {
  const hasDashAccess = await throwIfNoUserAccessRight(auth, AccessRightRule.DashVisitsDashboard).then(
    () => true,
    () => false,
  );

  if (hasDashAccess) return;

  await throwIfNoUserAccessRight(auth, AccessRightRule.GeneralAll);
};

sokiServer.onOnlineCountChangeEvent.listen(({ count, login, isEnter }) => {
  indexServerTsjrpcShareMethods.visitsOnline({ count, login, isEnter }, dashWatchers).catch(emptyFunc);

  updateVisitDayOnline(count).catch(emptyFunc);
});

sokiServer.onClientCloseEvent.listen(client => dashWatchers.delete(client));

onDashMessageStoredEvent.listen(message => {
  // Каждому наблюдателю уходит своя готовая версия: язык берётся из его живого визита.
  dashWatchers.forEach(client => {
    indexServerTsjrpcShareMethods
      .dashMessage(
        {
          message: {
            ...message,
            m: makeDashMessageForViewer(message.m, sokiServer.takeClientLangi(client) ?? undefined),
          },
        },
        client,
      )
      .catch(emptyFunc);
  });
});

/** Новый визит уходит в тот же набор наблюдателей, что и сообщения: дашборд вставляет ряд в начало вкладки VisitError без ожидания 15-секундного опроса. */
onVisitStoredEvent.listen(visit => {
  indexServerTsjrpcShareMethods.dashVisit({ visit }, dashWatchers).catch(emptyFunc);
});

/**
 * Методы админского потока `IndexDash`: живут отдельно от основного потока `Index`,
 * поэтому в общий клиент и его модель не попадают. Гварды доступа остаются внутри каждого метода.
 */
export const indexTSJRPCBaseVisitsDashboard = {
  getVisitsDashboard_v2: async (_, { auth, client }) => {
    await throwIfNoUserAccessRight(auth, AccessRightRule.DashVisitsDashboard);

    if (!auth?.login) throw backLocaleError(BackLocaleKey.NoAccess);
    if (client) dashWatchers.add(client);

    const { logins, anon } = sokiServer.onlineLogins;

    return { value: await takeVisitsDashboard({ count: sokiServer.onlineCount, logins, anon }) };
  },

  getDashMessages: async ({ kind, beforeId }, { auth, visitInfo }) => {
    await throwIfNoUserAccessRight(auth, AccessRightRule.DashVisitsDashboard);

    return { value: await takeDashMessages({ kind, beforeId }, visitInfo?.langi) };
  },

  getDashCounters: async (_, { auth }) => {
    await throwIfNoUserAccessRight(auth, AccessRightRule.DashVisitsDashboard);

    if (!auth?.login) throw backLocaleError(BackLocaleKey.NoAccess);

    return { value: await takeDashCounters(auth.login) };
  },

  markDashMessagesRead_v1: async ({ kind }, { auth }) => {
    await throwIfNoUserAccessRight(auth, AccessRightRule.DashVisitsDashboard);

    if (!auth?.login) throw backLocaleError(BackLocaleKey.NoAccess);

    return { value: await markDashMessagesRead(auth.login, kind) };
  },

  sendDashEmailReport_v2: async (_, { auth }) => {
    await throwIfNoUserAccessRight(auth, AccessRightRule.DashVisitsDashboard);

    if (!auth?.login) throw backLocaleError(BackLocaleKey.NoAccess);

    return { value: await sendCurrentDashReport() };
  },

  removeAllDownFiles: async (_, { auth }) => {
    await throwIfNoUserAccessRight(auth, AccessRightRule.DashVisitsDashboard);

    const downDir = `${hostRootDir}/down`;

    fs.readdirSync(downDir).forEach(fileName =>
      fs.rmSync(path.join(downDir, fileName), { force: true, recursive: true }),
    );
  },

  getDashReportRecipients_v1: async (_, { auth }) => {
    await throwIfNoUserAccessRight(auth, AccessRightRule.DashVisitsDashboard);

    return { value: takeDashReportRecipients() };
  },

  setDashReportRecipients_v1: async ({ recipients }, { auth }) => {
    await throwIfNoUserAccessRight(auth, AccessRightRule.DashVisitsDashboard);

    if (checkIsNotObject(recipients)) throw 'Invalid recipients';

    const parsedRecipients: PRecord<string, DashReportRecipient> = {};

    objectEntries(recipients).forEach(([email, recipient]) => {
      const normalizedEmail = email.trim().toLowerCase();

      if (!recipient) throw `Invalid recipient: ${email}`;

      const { langi, kinds } = recipient;

      if (!normalizedEmail.match(validEmailRegExp)) throw backLocaleError(BackLocaleKey.EmailIncorrect);
      if (!isLangi(langi)) throw `Invalid langi: ${langi}`;
      if (!Array.isArray(kinds)) throw `Invalid kinds: ${kinds}`;

      kinds.forEach(kind => {
        if (!dashReportEmailKinds.includes(kind)) throw `Invalid kind: ${kind}`;
      });

      parsedRecipients[normalizedEmail] = { langi, kinds };
    });

    dashReportRecipientsFileStorage.setValue(parsedRecipients);

    return { value: parsedRecipients };
  },

  /** Список пользователей с e-mail для добавления в получателей отчёта: имя берётся по правилу fio → nick → email → login. */
  getDashReportSelectableUsers: async (_, { auth }) => {
    await throwIfNoUserAccessRight(auth, AccessRightRule.DashVisitsDashboard);

    return {
      value: (await takeAllUsersTiny())
        .flatMap(({ id, uauth, l }) => {
          const email = uauth.email?.trim();
          if (!email) return [];

          return [{ id, name: takeUserAuthName({ ...uauth, login: l }), email }];
        })
        .sort((a, b) => a.name.localeCompare(b.name)),
    };
  },

  /**
   * Список пользователей для секции проверки PUSH: имя берётся по правилу fio → nick → email → login,
   * количество подписок считается групповым COUNT по pushSubscriptions, а mutedUntil отдаётся клиенту как isMuted.
   * Подсказка точки подписок формируется сразу на языке запрашивающего пользователя (visitInfo.langi).
   */
  getDashPushTestUsers: async (_, { auth, visitInfo }) => {
    await throwIfNoPushTestAccess(auth);

    const langi = visitInfo?.langi;
    // Один групповой запрос вместо выгрузки всех строк: БД сама считает подписки по каждому пользователю.
    const [users, subscriptionCounts] = await Promise.all([
      takeAllUsersTiny(),
      db
        .select({ userId: pushSubscriptionsDB.userId, count: count() })
        .from(pushSubscriptionsDB)
        .groupBy(pushSubscriptionsDB.userId),
    ]);

    // Раскладываем готовые счётчики в мапу: отсутствие пользователя в ней означает ноль устройств.
    const subscriptionsCountByUserId = new Map(
      subscriptionCounts.map(({ userId, count: subscriptionsCount }) => [userId, subscriptionsCount]),
    );

    const now = Date.now();

    return {
      value: users
        .map(user => {
          const subscriptionsCount = subscriptionsCountByUserId.get(user.id) ?? 0;
          // Mute действует, пока mutedUntil в будущем; null или прошедшая дата означают активные уведомления.
          const isMuted = user.mutedUntil != null && user.mutedUntil > now;

          return {
            id: user.id,
            name: takeUserAuthName({ ...user.uauth, login: user.l }),
            subscriptionsCount,
            isMuted,
            subscriptionsTitle: makePushSubscriptionsTitle(langi, subscriptionsCount, isMuted),
          };
        })
        .sort((a, b) => a.name.localeCompare(b.name)),
    };
  },

  /**
   * Отправляет тестовый PUSH на все устройства выбранного пользователя.
   * Перед отправкой проверяем, что пользователь существует и у него есть подписки: иначе бросаем locale-ошибку
   * вместо молчаливого no-op. Результат отражает реальную доставку: при mute отправка не выполняется (0 устройств),
   * а удалённые web-push'ем мёртвые подписки (404/410) вычитаются повторным подсчётом.
   */
  sendTestPushToUser: async ({ userId }, { auth, visitInfo }) => {
    await throwIfNoPushTestAccess(auth);

    const langi = visitInfo?.langi;
    const user = await takeUserTiny({ id: userId }, false);
    if (!user) throw backLocaleError(BackLocaleKey.UserNotFound);

    // takeUserTiny не типизирует поле mutedUntil, поэтому статус приглушения читаем отдельным запросом к userDB.
    const [subscriptionsCount, mutedUntil] = await Promise.all([
      takeUserPushSubscriptionsCount(userId),
      db
        .select({ mutedUntil: userDB.mutedUntil })
        .from(userDB)
        .where(eq(userDB.id, userId))
        .limit(1)
        .then(rows => rows.at(0)?.mutedUntil ?? null),
    ]);

    if (subscriptionsCount === 0) throw backLocaleError(BackLocaleKey.DashPushNoSubscriptions);

    const isMuted = mutedUntil != null && mutedUntil > Date.now();

    // Язык получателя берём внутри langi-функции: заголовок и тело одинаковые, чтобы проверка читалась целиком.
    await sendSchedulePush([userId], langi => {
      const text = translateBackTexts(langi, BackLocaleKey.DashPushCheckText);

      return { title: text, body: text, url: '/' };
    });

    // При mute sendSchedulePush не рассылает; иначе оставшиеся подписки — это устройства без ответа 404/410.
    const deliveredCount = isMuted ? 0 : await takeUserPushSubscriptionsCount(userId);

    // Тексты тостов отдаём сразу на языке запрашивающего пользователя: фронт показывает их как есть.
    return {
      value: {
        sentMessage: translateBackTexts(langi, BackLocaleKey.PushCheckSentToDevices, { n: deliveredCount }),
        mutedMessage: isMuted ? translateBackTexts(langi, BackLocaleKey.PushCheckMuted) : null,
      },
    };
  },
} satisfies ServerTsjrpcSatisfy<IndexDashTsjrpcModel>;
