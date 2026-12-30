# README.cm-hidden-coms.md

Фича «Скрытые песни» — скрытие песни флагом `hidden`, её отдельное хранение, нумерация, поиск и сообщения об изменениях.
Читай этот файл перед изменением флага `hidden`, таблицы `hiddenComs`, права `AccessRightRule.CmHiddenComs` или нумерации/поиска/сообщений по песням.

## Флаг и хранение

- Колонка `hidden` (`smallint`, как `isRemoved`, по умолчанию `Bool.False`) в Drizzle-таблице `coms` (`src/back/drizzle/schema/com.ts`); миграция `0041_gifted_doorman.sql`.
- На фронте скрытые песни (`com.hidden === Bool.True`) направляются в ОТДЕЛЬНУЮ Dexie-таблицу `hiddenComs` базы `cmIDB` (`src/front/apps/cm/07-shared/state/cmIDB.ts`, версия 11: `hiddenComs: '++w, isRemoved'`).
- Маршрутизация — в `refreshComList` и `editedCom` (`src/front/apps/cm/07-shared/tsjrpc/tsjrpc.shares.base.ts`): `put`/`bulkPut` в нужную таблицу плюс кросс-удаление того же `w` из другой; песня никогда не существует в обеих таблицах одновременно.
- Скрытая песня с `isRemoved` (`hidden === Bool.True` и `isRemoved === Bool.True`) НЕ исчезает: она остаётся в `hiddenComs` с `isRemoved = 1`, не удаляется из таблицы `hiddenComs` при чистке `isRemoved` (чистка идёт только в `coms` в `refreshComList`) и остаётся видимой/редактируемой. Обычная (не скрытая) песня с `isRemoved` удаляется из обеих таблиц (`coms` и `hiddenComs`).
- Сервер доставляет свежие песни (`requestFreshes`, `src/back/apps/cm/tsjrpc.base/requestFreshes.ts`) по трём выборкам: обычные не удалённые (`isRemoved = False` и `hidden = False`, по общему маркеру `lastModfiedAt`) — полными; скрытые (`hidden = True`, и удалённые, и не удалённые, по отдельному маркеру `hiddenModifiedAt`) — полными (в `hiddenComs`); обычные удалённые (`isRemoved = True` и `hidden = False`, по общему маркеру) — минимальными заглушками `{ w, isRemoved: 1 }`. Экспортируемые песни (`src/back/drizzle/ex/com.selectors.ts`) включают `isRemoved` только при `True` (как и `hidden`); поэтому и свежие доставки, и broadcasts `editedCom` несут `isRemoved` для удалённых песен. В `refreshComList` заглушка обычного удалённого удаляет свой `w` из обеих таблиц (`coms` и `hiddenComs`), не записываясь в них; скрытые удалённые приходят полными и попадают в `hiddenComs`. Офлайн-клиент сходится к серверу за счёт доставки удалённых.
- Свежесть скрытых песен ведётся по отдельному фронтовому маркеру `hiddenLastModifiedAt` (keyvalue-ключ в базе `cmIDB` рядом с общим маркером `lastModifiedAt`): на `cmIDB` для него объявлены такие же debounced-методы `updateHiddenLastModifiedAt`/`resetHiddenLastModifiedAt` с правилом «только вперёд». Запрос `requestFreshes` (`src/shared/api/tsjrpc/cm/tsjrpc.model.ts`) несёт опциональное поле `hiddenModifiedAt`, ответ `refreshComList` (`src/shared/api/tsjrpc/cm/share.tsjrpc.model.ts`) — обязательное `hiddenModifiedAt`. Сервер считает два максимума: `normalMaxMod` (обычные полные и обычные заглушки) и `hiddenMaxMod` (скрытая выборка); клиенту с `hiddenModifiedAt` уходят `modifiedAt: normalMaxMod` и `hiddenModifiedAt: hiddenMaxMod`. Старый клиент без поля `hiddenModifiedAt` получает в обоих полях общий максимум по всем выборкам, а для скрытой выборки сервер использует порог `lastModfiedAt` — прежнее поведение для старых фронтов сохраняется. На фронте `refreshComList` обновляет оба маркера, а `editedCom` поднимает маркер по флагу `hidden` песни (`hidden === True` — `hiddenLastModifiedAt`, иначе общий `lastModifiedAt`); при сбросе авторизации (`onBeforeAuthorizeEvent`) удаляются оба маркера. Структура базы данных не меняется.
- `destroy` (`src/back/apps/cm/edit-com.tsjrpc.base/index.ts`) после физического удаления строки шлёт фронту `editedCom`-заглушку с `isRemoved = True` без `hidden`, чтобы фронт удалил строку из обеих таблиц (`coms` и `hiddenComs`).
- Данные скрытых песен приходят на ВСЕ устройства в общем обновлении — это осознанное решение; гейтится только UI, а не доставка данных.

## Право доступа

- Правило `AccessRightRule.CmHiddenComs` (**Скрытые песни**).
- Опция `C` — может переключать `hidden`; опция `R` — видит список «Скрытые песни». Опции `U`/`D` не используются.
- Право выдаётся только через таблицу управления ролями (никогда через `userRoles.json`).

## Редактор

- Checkbox «Скрытая» — ключ `EditorLocaleKey.CmEditorComHidden` (**Скрытая**), компонент `CmEditorComEditHidden` (`src/front/apps/cm+editor/05-features/ComEditHidden/`), вкладка Main редактора песни (`TabComMain.tsx`), НАД кнопкой «Удалить».
- Виден ТОЛЬКО при `checkAccess(AccessRightRule.CmHiddenComs, CRUDOperation.C)`.
- Переключение — RPC `changeHidden` (`modifyCom` с гейтом `[AccessRightRule.CmHiddenComs, CRUDOperation.C]` на сервере, `src/back/apps/cm/edit-com.tsjrpc.base/index.ts`).
- При клике по checkbox «Скрытая» значение не меняется сразу — открывается диалог подтверждения; только после подтверждения отправляется RPC `changeHidden`, «Отмена»/закрытие оставляет значение прежним.
- Тексты подтверждения по направлению: «Скрыть песню "$n"?» при скрытии и «Вернуть песню "$n" в общий доступ?» при возврате в общий доступ (ключи локалей редактора, все 4 языка).
- Удалённая песня (`isRemoved === Bool.True`) остаётся доступной для редактирования; в редакторе вместо кнопки «Удалить» показывается кнопка «Восстановить» (ключ `EditorLocaleKey.CmComeBack`, иконка `MapsRefresh`), гейт `AccessRightRule.CmCom` + `CRUDOperation.C`, RPC `bringBackToLife` (`src/front/apps/cm+editor/05-features/ComRemove/`).
- Удаление скрытой песни не открывает полноэкранное состояние «Удалена» (`removedCompositionsAtom` не заполняется для скрытых песен): редактор остаётся открытым, а кнопка после прихода `editedCom` переключается на «Восстановить». Для обычных (не скрытых) песен полноэкранное «Удалена» с кнопкой «Вернуть» работает как прежде.
- У удалённой (на практике скрытой) песни в хедере страницы редактора красным (гамма xKO) выделены стрелка назад и заголовок (#номер + название).

## Удалённые песни

- Время удаления удалённой песни понимается по её `m` (`modifiedAt`): удаление двигает `m`, удалённая песня после этого не редактируется.
- Бэкап-файлы (выгрузка `coms/` в `src/back/startExpressRouting/lib/pull-push.configurer.ts`) несут ключ `m` ТОЛЬКО у удалённых песен (`isRemoved`); у живых песен ключа `m` нет. Загрузка (`PUSH`) `coms/` не меняется: существующей строке `m`/`isRemoved`/`w`/`amMod` не обновляются, а отсутствующая строка вставляется целиком и восстанавливается удалённой с прежним `m`.
- В модалке «Удалённые песни» (`src/front/apps/cm+editor/04-widgets/com/ui/RemovedComsModalInner.tsx`) у КАЖДОЙ удалённой песни под названием выводится подпись «Удалена $d» (ключ `EditorLocaleKey.CmEditorRemovedComSubtitle`, дата — `makeDateLabel(com.m, langi)`); подпись красная (`text-xKO`) у песен, удалённых более полугода назад (`Date.now() - com.m > 183 * howMillisecondsInDay`), иначе обычная. Строки `takeRemovedComs` уже несут `m`.
- Заглушки обычных удалённых песен в свежих доставках (`requestFreshes`) остаются как описано выше: `{ w, isRemoved: 1 }` без `m`.

## Список «Скрытые песни»

- Виртуальная дополнительная категория `CmAdditionalCatKind.hidden = 10`, `w = -11`, последняя в `cmAdditionalCategories` (`src/shared/const/cm/additionalCategories.ts`) — в самом низу страницы списков `/cm/li/`.
- Страница переиспользует маршрут `/cm/li/cat/-11` (`src/front/routes/tree/cm/li/cat.$catw.tsx`), новых маршрутов нет.
- Видимость: только держателям `R` и только при наличии скрытых песен (`useCmCatList` в `src/front/apps/cm/06-entities/cat/state/useCats.ts`: `cat.isHidden ? canViewHidden && hiddenComs.length > 0 : ...`).
- Страница гейтится правом `R`: прямая навигация на `-11` без `R`-права отдаёт заглушку (гейт добавляется отдельной задачей, Phase 3).
- `comws` списка читаются из `hiddenComs` (`useCmCatComws`), имена/тексты/поиск на странице — тоже из `hiddenComs` (`useCmComIComList`, `CmComListSearchFilterInput` с `isHidden`).
- Скрытые удалённые песни (`hidden` + `isRemoved`) остаются в `hiddenComs` и видны на `/cm/li/cat/-11` как обычные скрытые (без особой визуальной пометки).

## Обычные списки и хуки

- В обычных списках скрытая песня НЕ удаляется физически: её `comw` остаётся в массивах категорий. В любом `ComFaceList` `comw`, не найденный в `coms`, ищется в `hiddenComs` (`useCmComIComList`): держателям `R`-права `AccessRightRule.CmHiddenComs` песня рендерится настоящей (имя и номер), без `R` — «Неизвестная песня» (`cmDefaultCom` / `BaseLocaleKey.CmUnknown`); этот фолбэк остаётся только для `comw`, отсутствующих в ОБЕИХ таблицах.
- Единственное отличие скрытой песни — `hidden`-проп; всё остальное (расписание, прямые ссылки) работает как у обычной.
- Одиночные хуки фолбэкают в `hiddenComs`: `useCmCom`, `useCmComCurrentParts` (`src/front/apps/cm/06-entities/com/lib/com-selections.ts`) и `useEditableCcom` (`src/front/apps/cm+editor/07-shared/lib/useEditableCom.ts`).

## Нумерация

- У скрытых песен СВОЯ нумерация — позиция среди скрытых по `w`, с 1, БЕЗ легаси-поправки песенника (`takeCorrectComNumber` +1 после 403/665 не применяется).
- Обычная нумерация исключает скрытые.
- Нумерация скрытых исключает удалённые (`isRemoved`): сервер `takeComwTiny` считает только строки с `isRemoved = False` и `hidden = hidden` при `w < comw`, и фронт совпадает с ним — в `cmComwNumberDict` (`src/front/apps/cm/07-shared/state/cmComwNumberDict.ts`) счётчик скрытых не увеличивается на удалённых строках, а `useComNumber` (`src/front/apps/cm/07-shared/lib/useComNumbers.ts`) считает не-удалённые скрытые строки с `w < comw` плюс 1.
- Реализация: `takeComwTiny` (`src/back/apps/cm/com.tiny.ts`, `eq(comDB.hidden, hidden)`; для скрытых `i = count`, для обычных `takeCorrectComNumber(count)`), `cmComwListLazyInit` (`src/front/apps/cm/07-shared/state/cmComwNumberDict.ts`, номера обычных с поправкой, скрытых — `i + 1`) и `useComNumber` (`src/front/apps/cm/07-shared/lib/useComNumbers.ts`).
- Номер скрытой песни везде выводится ПОДЧЁРКНУТЫМ: `CmComNumber` (`src/front/apps/cm/06-entities/com/ui/ComNumber.tsx`) проверяет `cmIDB.tb.hiddenComs` и оборачивает номер в `<span className="underline">` (строки лиц, страница песни).

## Поиск

- Скрытые песни НЕ попадают в общий поиск: серверный smart-search исключает их во всех фильтрах (`eq(comDB.hidden, Bool.False)` в `src/back/apps/cm/smart-search/*`, включая `takeTextReplacementErrorsComws`).
- У страницы скрытого списка свой поиск по `hiddenComs` (`CmComListSearchFilterInput` с пропом `isHidden`).

## Сообщения об изменениях

- Email и dashboard-messages: слово «Композиция» заменено на «Песня» — `BackLocaleKey.CmComChanged` (**Песня $i. "$n" —**); создание — `BackLocaleKey.CmComCreated` (**создана новая песня "$v"**).
- Метка выбирается по состоянию песни ДО изменения (`wasHidden` в `modifiers.ts`):
  - правки скрытой песни → `BackLocaleKey.CmHiddenComChanged` (**Скрытая песня $i. "$n" —**);
  - переход в `hidden` → `BackLocaleKey.CmComHidden` (**Скрыта**);
  - выход из `hidden` → `BackLocaleKey.CmComMadePublic` (**В общем доступе**).
- Номер в сообщении — свой (скрытая нумерация через `takeComwTiny`).

## Проверка

- [ ] Песня с `hidden` лежит только в `hiddenComs`; одновременного нахождения в `coms` и `hiddenComs` нет (кросс-удаление в `refreshComList`/`editedCom`).
- [ ] Скрытая удалённая песня (`hidden` + `isRemoved`) остаётся в `hiddenComs` с `isRemoved = 1` и видна в списке `/cm/li/cat/-11`; чистка `isRemoved` при `refreshComList` идёт только в `coms`.
- [ ] Обычная (не скрытая) удалённая песня удаляется из обеих таблиц (`coms` и `hiddenComs`).
- [ ] Сервер в свежих данных (`requestFreshes`) доставляет обычные удалённые песни заглушками `{ w, isRemoved: 1 }` без `m` (фронт в `refreshComList` удаляет их `w` из обеих таблиц), а скрытые удалённые — полными (`hidden` + `isRemoved`) в `hiddenComs`; экспортируемые песни несут `isRemoved` только при `True`; `destroy` шлёт `editedCom`-заглушку без `hidden`, удаляющую строку из обеих таблиц.
- [ ] Бэкап-выгрузка `coms/` несёт `m` только у удалённых песен; у живой песни ключей `m` и `isRemoved` нет.
- [ ] В модалке «Удалённые песни» у каждой удалённой песни под названием подпись «Удалена $d» по `m`; у удалённых более 183 дней она красная (`text-xKO`).
- [ ] Пересборка нумерации (`refreshCmComwNumberDict`) срабатывает при удалении/восстановлении как обычных (включая вставку ранее отсутствующего `w`), так и скрытых песен.
- [ ] В редакторе у удалённой песни вместо «Удалить» кнопка «Восстановить» (`AccessRightRule.CmCom` + `CRUDOperation.C`); удаление скрытой песни не открывает полноэкранное «Удалена».
- [ ] Нумерация скрытых на фронте исключает удалённые и совпадает с `takeComwTiny`.
- [ ] `changeHidden` на сервере гейтится `CmHiddenComs` + `CRUDOperation.C`; checkbox виден только при том же праве.
- [ ] Категория «Скрытые песни» (`w = -11`) видна только при праве `R` и наличии скрытых песен, последняя в списке.
- [ ] Страница `/cm/li/cat/-11` без `R`-права недоступна (заглушка гейта).
- [ ] `comws`, имена, тексты и поиск на странице скрытых идут из `hiddenComs`.
- [ ] В обычных списках скрытые песни резолвятся из `hiddenComs` только при праве `R` (имя и номер настоящие); без `R` и для `comw`, отсутствующих в обеих таблицах, — «Неизвестная песня».
- [ ] Номер скрытой песни подчёркнут везде, где используется `CmComNumber`.
- [ ] `useCmCom`, `useCmComCurrentParts`, `useEditableCcom` находят скрытую песню через фолбэк в `hiddenComs`.
- [ ] Нумерация скрытых идёт с 1 без поправки `takeCorrectComNumber`; обычная нумерация исключает скрытые.
- [ ] Обычный smart-search (включая `takeTextReplacementErrorsComws`) не возвращает скрытые песни.
- [ ] Метка сообщения берётся по состоянию ДО изменения; при переключении `hidden` номера в сообщении — скрытые.
