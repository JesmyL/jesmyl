import { eq } from 'drizzle-orm';
import { Langi } from 'shared/api';
import { CmComOrders } from 'shared/const/cm/Com/parents/20-Orders';
import { Do } from 'shared/enums';
import { emptyFunc, iife, wait } from 'shared/utils';
import { bibleTsjrpcBaseServer } from './apps/bible/tsjrpc';
import { initComSlideChangesDebounces } from './apps/cm/edit-com.tsjrpc.base/lib/slideChanges';
import { cmServerTsjrpcBase } from './apps/cm/tsjrpc.base';
import { initSchedulePushInform } from './apps/index/schedules/app-inform/schedule-informer';
import { initVisitsDigest } from './apps/index/schedules/visits-digest/visits-digest';
import { indexServerTsjrpcBase } from './apps/index/tsjrpc.base';
import { indexDashTsjrpcServer } from './apps/index/tsjrpc.base/dash.tsjrpc.base';
import { questionerAdminServerTsjrpcBase } from './apps/q/tsjrpc/admin.tsjrpc.base';
import { questionerUserServerTsjrpcBase } from './apps/q/tsjrpc/user.tsjrpc.base';
import { storagesServerTsjrpcBase } from './apps/storages/tsjrpc.base';
import { sokiServer } from './complect/soki/SokiServer';
import { initUserLangiFileStore } from './complect/userLangiFileStore';
import { backConfig } from './config/backConfig';
import { comDB, userDB } from './drizzle.schema';
import { dbUpdate } from './drizzle/drizzle.db';
import { localeDynamicEn } from './locales/dynamic/en';
import { localeDynamicKz } from './locales/dynamic/kz';
import { localeDynamicRu } from './locales/dynamic/ru';
import { localeDynamicUa } from './locales/dynamic/ua';

// Точка старта бэкенда: инициализация, регистрация TSJRPC-серверов и запуск фоновых задач.
iife(async () => {
  await import('./drizzle/drizzleInitiator').then(m => m.drizzleInitiator());

  if (!backConfig.isTest) await import('./initBack').then(m => m.initBack());

  if (!Do.It) if (backConfig.isTest) await import('./drizzle/cloneDrizzleToLocal').then(m => m.cloneDrizzleToLocal());

  if (!Do.It) await dbUpdate(userDB, { m: Date.now(), r: 'TOP' }, eq(userDB.id, 1 as never));
  if (!Do.It) await dbUpdate(comDB, { visits: 0 }, 'ANYWHERE!');

  const ws = sokiServer.start();
  await import('./startExpressRouting').then(m => m.startExpressRouting(ws));

  bibleTsjrpcBaseServer.$$register();
  cmServerTsjrpcBase.$$register();
  storagesServerTsjrpcBase.$$register();
  questionerAdminServerTsjrpcBase.$$register();
  questionerUserServerTsjrpcBase.$$register();
  indexServerTsjrpcBase.$$register();
  indexDashTsjrpcServer.$$register();

  initSchedulePushInform();
  initUserLangiFileStore().catch(emptyFunc);

  initVisitsDigest();
  initComSlideChangesDebounces().catch(emptyFunc);

  await wait(5000);
  await import('./drizzle/drizzleInitiator').then(m => m.drizzleInitiator());
});

const langLocales = {
  [Langi.Kz]: localeDynamicKz,
  [Langi.Ru]: localeDynamicRu,
  [Langi.Ua]: localeDynamicUa,
  [Langi.En]: localeDynamicEn,
};

CmComOrders.getLangLocales = langi => langLocales[langi];
