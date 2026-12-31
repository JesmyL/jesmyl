# README.app-refresh.md

Фича «Обновление приложения» — две кнопки обновления в `IndexAppVersionLabel` (`src/front/apps/+index/06-entities/AppVersionLabel/ui/Label.tsx`): простая проверка service worker и полная очистка полученных с сервера данных с подтверждением числовым кодом.
Читай этот файл перед изменением кнопок обновления, очистки локальных данных или защиты `DexieDB` от автоперезагрузки при удалении баз.

## Кнопки обновления

- Первая кнопка (`BaseLocaleKey.RefreshApplicationConfirm`, **Убедитесь в наличии интернет-соединения! Обновить приложение?**) только обновляет service worker через `reloadSW` и перезагружает страницу; локальные данные не удаляются.
- Вторая кнопка — полная очистка: открывает запрос числового кода (`BaseLocaleKey.RefreshOnFinish`, **Этим действием вы полностью удалите внутренности приложения - оффлайн режим будет недоступен некоторое время. Для подтверждения данного действия введите код $c в поле ввода**); при неверном коде показывает `BaseLocaleKey.IncorrectCode` (**Некорректный код**) и ничего не удаляет; после верного кода запускает `wipeAppData`, затем `reloadSW()` и `window.location.reload()`.
- Тексты локалей для этой фичи не менялись.

## Уведомление о новой версии приложения

- Автоматическое уведомление о новой версии показывает `checkFreshAppVersion` (`src/front/app/app-initial-invokes.ts`) через `toast`; кнопка «Обновить» в нём вызывает `reloadSW`.
- И текст уведомления, и слово кнопки приходят с сервера: `getFreshAppVersion_1` (`src/back/apps/index/tsjrpc.base/index.ts`) возвращает `{ num, text, action }`, где `action` — это `translateBaseTexts(visitInfo?.langi, BaseLocaleKey.Update)`, переведённый на тот же язык, что и текст уведомления.
- Тип ответа расширен полем `action` в `src/shared/api/tsjrpc/index/basics.tsjrpc.model.ts`; повышение версии TSJRPC не требуется, потому что добавление поля в ответ не ломает старый фронт.
- Фронт берёт `freshVersion.action` напрямую, без запасного значения.
- Второй потребитель метода — `IndexAppVersionLabel` (`src/front/apps/+index/06-entities/AppVersionLabel/ui/Label.tsx`) — читает только `num` и не изменён.
- Две трансляции уведомлений о версии (`src/front/features/broadcast/remote/controller.ts` и `src/front/features/broadcast/remote/RemoteBroadcastPage.tsx`) намеренно оставлены без изменений — решение разработчика.

## Полная очистка полученных данных

Реализация — в папке `src/front/apps/+index/06-entities/AppVersionLabel/lib/wipe-app-data/` (точка входа `wipeAppData`, файлы не больше 50 строк): `wipeAppData.ts`, `wipeDexieDatabases.ts`, `wipeIndexIdb.ts`, `wipeCmIdb.ts`, `wipeLocalStorage.ts`, `index.ts`.

### Последовательность

1. Включается защита `wipeReloadGuard` (`src/front/shared/lib/DexieDB.ts`); выключение — в `finally`.
2. Удаляются все кэш-бакеты service worker по `cacheNames`, полученным при монтировании компонента (прежняя логика `clearCache`).
3. Целиком удаляются базы IndexedDB `questioner`, `storages`, `locales` через `Dexie.delete` (для `locales` это `localeIDB` из `src/front/basis/state/locale.storage.ts`).
4. Выборочно очищается `indexIDB` (`src/front/apps/+index/07-shared/state/index-idb.ts`): удаляются keyvalue-ключи `myAccessRightRules`, `sshVaultSalt`; очищаются таблицы `schs`, `schedulePhotos`, `iconPacks`, `sshConnections`, `sshAccounts`, `sshOpenTabs`; вызывается `resetLastModifiedAt()`.
5. Выборочно очищается `cmIDB` (`src/front/apps/cm/07-shared/state/cmIDB.ts`): очищаются таблицы `coms`, `hiddenComs`, `cats`, `comCommentBlocks`, `scheduleComIntp`, `scheduleComws`, `comAudioTrackMarks_v3`, `comAudioMarkPlaceholders`; удаляются keyvalue-ключи `chordPack`, `comWidRefDict`, `comwVisits`, `comTopTools`, `selectedComws` (дальше берутся значения по умолчанию); вызываются `resetLastModifiedAt()` и `resetHiddenLastModifiedAt()`.
6. Чистится `localStorage`: удаляются атомарные ключи `cm:favoriteComs`, `cm:selectedComws`, `cm:comFavCache`, `index:lastUpdatedIconsMd5Hash` (в `localStorage` они лежат с префиксом `atom\` — `atom\cm:favoriteComs` и т. д., как их хранит `atomaric`), а также все ключи словарей локалей с префиксом `lc:` (см. `src/front/basis/state/locale.storage.ts`); атом свежести `localeGroupsModifiedAtAtom` (`src/front/basis/state/locale.ts`) сбрасывается через `reset()`, поэтому и память, и хранилище вернутся к нулям и сервер заново доставит все группы словарей.
7. Защита выключается в `finally`, после чего выполняются `reloadSW()` и `window.location.reload()` в прежнем месте; обработка ошибок `clearCache` изменена: `catch` больше не с пустым телом, он выводит видимое сообщение об отказе через `console.error('wipe app data failed', error)`; при ошибке перезагрузки нет, поток управления прежний — затем `setIsRefreshProcess(false)`.

### Что удаляется

- Все кэш-бакеты service worker.
- Целые базы `questioner`, `storages`, `locales`.
- `indexIDB`: ключи `myAccessRightRules`, `sshVaultSalt`; таблицы `schs`, `schedulePhotos`, `iconPacks`, `sshConnections`, `sshAccounts`, `sshOpenTabs`; маркер свежести `lastModifiedAt` сбрасывается в ноль.
- `cmIDB`: таблицы `coms`, `hiddenComs`, `cats`, `comCommentBlocks`, `scheduleComIntp`, `scheduleComws`, `comAudioTrackMarks_v3`, `comAudioMarkPlaceholders`; ключи `chordPack`, `comWidRefDict`, `comwVisits`, `comTopTools`, `selectedComws`; оба маркера свежести `lastModifiedAt` и `hiddenLastModifiedAt` сбрасываются в ноль.
- `localStorage`: `cm:favoriteComs`, `cm:selectedComws`, `cm:comFavCache`, `index:lastUpdatedIconsMd5Hash` (с префиксом `atom\`), все ключи `lc:` и сброшенный `localeGroupsModifiedAtAtom`.

### Что сохраняется

- `indexIDB`: `deviceId`, `appFontFamilyId`, `appColorGamutIndex`.
- `cmIDB`: `broadcastScreenConfigs`, `laterComwList`, `fixedComs`, `randomList`, `localComCommentBlocks`, `lastOpenComw`, `chordVisibleVariant`, `comFontSize`, `speedRollKf`, `isShowFavouritesInBroadcast`.
- Настройки устройства и локальный контент, не перечисленный выше.

### Что никогда не трогается

- Авторизация: `authIDB` (`auth`, `token`, `pendingLogoutEvent`).
- Базы `bibleTBCV`, `bible` (и остальные базы писаний).
- Базы `myFiles`, `gamer`, `cm+editor`.
- `deviceId` и локальные настройки из списка сохраняемого выше.

## Маркеры свежести

- `cmIDB`: сбрасываются оба маркера свежести — `lastModifiedAt` через `resetLastModifiedAt()` и `hiddenLastModifiedAt` через `resetHiddenLastModifiedAt()`.
- `indexIDB`: маркер `lastModifiedAt` сбрасывается через `resetLastModifiedAt()`.
- Локали: `localeGroupsModifiedAtAtom.reset()` возвращает к нулям и память, и хранилище (ключ `atom\app:localeGroupsModifiedAt`), поэтому сервер заново доставит все группы словарей.
- Иконки: удаляется ключ `index:lastUpdatedIconsMd5Hash` (в `localStorage` — `atom\index:lastUpdatedIconsMd5Hash`), поэтому сервер заново пришлёт набор иконок.
- Итог: сервер заново доставляет все полученные данные при следующем запуске.

## Гарантия перезагрузки и защита от versionchange

- Перезагрузка `window.location.reload()` вызывается только после того, как вся очистка дождалась завершения (`await` по кэшам, базам и очистке таблиц), а `reloadSW()` перенесён после очистки, чтобы его собственная перезагрузка не оборвала очистку на середине.
- Удаление всей базы (`Dexie.delete`) шлёт событие `versionchange` в открытые соединения той же вкладки (а `localeIDB` открыт всегда), и прежний обработчик в `DexieDB` перезагружал бы страницу посреди очистки. Поэтому в `DexieDB` есть экспортируемый флаг `wipeReloadGuard`: пока `wipeReloadGuard.isActive` истинно, обработчик `versionchange` по-прежнему закрывает соединение (`this.db.close()`), но НЕ вызывает `window.location.reload()`.
- `wipeReloadGuard` включается только на время очистки и выключается в `finally`.
- Другие открытые вкладки приложения сами перезагружаются своими обработчиками `versionchange` своего контекста (у них `wipeReloadGuard` не активен) — это ожидаемое поведение.

## Проверка

- [ ] Первая кнопка только обновляет service worker и перезагружает страницу, данные не трогает.
- [ ] Вторая кнопка без верного кода ничего не удаляет и показывает `BaseLocaleKey.IncorrectCode`.
- [ ] После верного кода очистка идёт в порядке: кэш-бакеты → `questioner`/`storages`/`locales` → выборочно `indexIDB` → выборочно `cmIDB` → `localStorage` и `localeGroupsModifiedAtAtom.reset()` → `reloadSW()` → `window.location.reload()`.
- [ ] В `indexIDB` остаются `deviceId`, `appFontFamilyId`, `appColorGamutIndex`.
- [ ] В `cmIDB` остаются `broadcastScreenConfigs`, `laterComwList`, `fixedComs`, `randomList`, `localComCommentBlocks`, `lastOpenComw`, `chordVisibleVariant`, `comFontSize`, `speedRollKf`, `isShowFavouritesInBroadcast`.
- [ ] `authIDB`, `bibleTBCV`, `bible`, `myFiles`, `gamer`, `cm+editor` не затрагиваются.
- [ ] Маркеры свежести `lastModifiedAt`, `hiddenLastModifiedAt` (cmIDB), `lastModifiedAt` (indexIDB), `localeGroupsModifiedAtAtom` и `index:lastUpdatedIconsMd5Hash` сброшены.
- [ ] На время очистки `wipeReloadGuard.isActive` подавляет только перезагрузку в обработчике `versionchange`, но не `this.db.close()`.
- [ ] `window.location.reload()` выполняется только после завершения всех `await` очистки.
