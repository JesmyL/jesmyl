# README.cm-hidden-coms.md

Фича «Скрытые песни» — скрытие песни флагом `hidden`, её отдельное хранение, нумерация, поиск и сообщения об изменениях.
Читай этот файл перед изменением флага `hidden`, таблицы `hiddenComs`, права `AccessRightRule.CmHiddenComs` или нумерации/поиска/сообщений по песням.

## Флаг и хранение

- Колонка `hidden` (`smallint`, как `isRemoved`, по умолчанию `Bool.False`) в Drizzle-таблице `coms` (`src/back/drizzle/schema/com.ts`); миграция `0041_gifted_doorman.sql`.
- На фронте скрытые песни (`com.hidden === Bool.True`) направляются в ОТДЕЛЬНУЮ Dexie-таблицу `hiddenComs` базы `cmIDB` (`src/front/apps/cm/07-shared/state/cmIDB.ts`, версия 11: `hiddenComs: '++w, isRemoved'`).
- Маршрутизация — в `refreshComList` и `editedCom` (`src/front/apps/cm/07-shared/tsjrpc/tsjrpc.shares.base.ts`): `put`/`bulkPut` в нужную таблицу плюс кросс-удаление того же `w` из другой; чистка `isRemoved` идёт в обеих таблицах (`coms` и `hiddenComs`). Песня никогда не существует в обеих таблицах одновременно.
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

## Список «Скрытые песни»

- Виртуальная дополнительная категория `CmAdditionalCatKind.hidden = 10`, `w = -11`, последняя в `cmAdditionalCategories` (`src/shared/const/cm/additionalCategories.ts`) — в самом низу страницы списков `/cm/li/`.
- Страница переиспользует маршрут `/cm/li/cat/-11` (`src/front/routes/tree/cm/li/cat.$catw.tsx`), новых маршрутов нет.
- Видимость: только держателям `R` и только при наличии скрытых песен (`useCmCatList` в `src/front/apps/cm/06-entities/cat/state/useCats.ts`: `cat.isHidden ? canViewHidden && hiddenComs.length > 0 : ...`).
- Страница гейтится правом `R`: прямая навигация на `-11` без `R`-права отдаёт заглушку (гейт добавляется отдельной задачей, Phase 3).
- `comws` списка читаются из `hiddenComs` (`useCmCatComws`), имена/тексты/поиск на странице — тоже из `hiddenComs` (`useCmComIComList`, `CmComListSearchFilterInput` с `isHidden`).

## Обычные списки и хуки

- В обычных списках скрытая песня НЕ удаляется физически: её `comw` остаётся в массивах категорий. В любом `ComFaceList` `comw`, не найденный в `coms`, ищется в `hiddenComs` (`useCmComIComList`): держателям `R`-права `AccessRightRule.CmHiddenComs` песня рендерится настоящей (имя и номер), без `R` — «Неизвестная песня» (`cmDefaultCom` / `BaseLocaleKey.CmUnknown`); этот фолбэк остаётся только для `comw`, отсутствующих в ОБЕИХ таблицах.
- Единственное отличие скрытой песни — `hidden`-проп; всё остальное (расписание, прямые ссылки) работает как у обычной.
- Одиночные хуки фолбэкают в `hiddenComs`: `useCmCom`, `useCmComCurrentParts` (`src/front/apps/cm/06-entities/com/lib/com-selections.ts`) и `useEditableCcom` (`src/front/apps/cm+editor/07-shared/lib/useEditableCom.ts`).

## Нумерация

- У скрытых песен СВОЯ нумерация — позиция среди скрытых по `w`, с 1, БЕЗ легаси-поправки песенника (`takeCorrectComNumber` +1 после 403/665 не применяется).
- Обычная нумерация исключает скрытые.
- Реализация: `takeComwTiny` (`src/back/apps/cm/com.tiny.ts`, `eq(comDB.hidden, hidden)`; для скрытых `i = count`, для обычных `takeCorrectComNumber(count)`), `cmComwListLazyInit` (`cmIDB.ts`, номера обычных с поправкой, скрытых — `i + 1`) и `useComNumber` (`src/front/apps/cm/07-shared/lib/useComNumbers.ts`).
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
- [ ] Удалённые (`isRemoved`) чистятся в обеих таблицах.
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
