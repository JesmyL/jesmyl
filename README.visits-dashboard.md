# README.visits-dashboard.md

Дашборд посещений (доступ `dash.DASH`, маршрут `/!other/$appName/actions/dash`): вкладки сообщений (`Support`, `Errors`, `Changes`, `VisitError`, `Log`), отчёт по визитам и его дайджест.
Читай этот файл перед любой работой над дашбордом — правила ниже авторитетны.

## Сообщения: payload и локализация

- Сообщение дашборда может быть самодостаточным locale-payload: JSON `{ title: [ru, ua, kz, en], intr? }` с четырьмя переводами и общим объектом подстановок.
- `1 ` перед JSON — транспортный маркер брошенных ошибок: `backLocaleError`/`backLocalePayload` по-прежнему эмитят префикс `LocalePayloadKind.LocaleError`, но `parseBackLocaleErrorPayload` (`src/shared/utils/locale/backLocaleError.ts`) принимает обе формы — legacy `1 {json}` и голый `{json}` с той же проверкой формы.
- В БД payload хранится ГОЛЫМ JSON-объектом: префикс `1 ` срезается на единственной границе хранения `insertDashMessage` (`src/back/dash/visits.ts`). Старые строки истории остаются в префиксном формате как есть.
- Перевод выполняется при чтении под каждого зрителя: `makeDashMessageForViewer(message, langi)` (`src/back/dash/messageLocalization.ts`) — БЕЗ параметра `kind`: все виды сообщений локализуются строго на язык зрителя. Прежний «дуо» Errors (строка RU + строка зрителя) удалён решением разработчика (2026-12-05).
- Live-пуш `dashMessage` идёт через ту же точку (`src/back/apps/index/tsjrpc.base/lib/visitsDashboard.ts`): каждому наблюдателю уходит своя готовая версия на его языке.
- Разбор сохранённого payload всегда идёт через `parseBackLocaleErrorPayload`: серверное чтение, live-пуш, фронт-страховка и push об ошибках используют его, поэтому оба формата читаются одинаково.
- Сырой payload зрителю не показывается НИКОГДА: сервер локализует при чтении, фронт (`makeDashboardMessageSectionHtml(section, langi)` в `src/front/basis/locale/backLocaleError.ts`) — страховка, локализующая остатки payload.
- Три прежних захардкоженных русских слова теперь строятся как locale-payload из `BackLocaleKey` на этапе записи: в сообщении хранятся все четыре полных текста (где нужно — вместе с подстановкой). Это метка аргументов `DashArguments`, разница визита `DashVisitDifference` и метка неизвестной личности `SchUnknownRole`.
- Фронт вставляет результат в `innerHTML`, поэтому HTML-экранирование в `takeBackLocaleErrorTitleHtml`/`makeChangesMessageHtml` обязательно; готовый HTML диффа (`intr.j`, конверт Changes `d`) вставляется сырым намеренно.
- Новый вид сообщений или смена формата payload идут через эти же точки: запись (`backLocalePayload`/`backLocaleError`), хранение (`insertDashMessage`), чтение (`makeDashMessageForViewer`), фронт-страховка (`makeDashboardMessageSectionHtml`).

## Ошибки фронта в push

- Ошибки обработчиков фронта уходят в `sendResp` вместе с прежним `errorMessage`, плюс структурированный `errorReport` (`FrontErrorReport`: `message`, `stack?`, `isDuplicate`) — он же используется новым tsjrpc-методом `reportFrontError` для необработанных ошибок (`window.onerror` / `unhandledrejection`).
- Клиентский дебаунс — 10 минут в памяти: ключ `message + stack + location.href`; повторный идентичный отчёт подавляется. В пути ответа `sendResp` ответ отправляется всегда, повтор помечается `isDuplicate: true`; в пути необработанных ошибок повторный отчёт не отправляется вовсе. `isDuplicate: true` на сервере → без записи в дашборд и без push.
- Сервер собирает текст явно из структуры: для дашборда — экранированные `message`, пустая строка, `stack` (если есть), пустая строка, URL из `visitInfo.urls[0]`; для push — plain-text те же строки с вырезанными HTML-тегами, сохранёнными переносами и усечением до 500 символов с `…`. URL берётся только с сервера.
- Legacy-сообщения без `errorReport` (старые фронты, backend `Errors`) сохраняют прежний путь `takeErrorPushSummary` ≤ 100 символов; `sendSchedulePush` получает необязательный лимит (по умолчанию 200), для подробных ошибок — 500.

## Дебаг-блоки сообщений

- Метки дебаг-блоков ЛОКАЛИЗУЮТСЯ как locale-payload, а структура и содержимое JSON остаются как есть: метка аргументов (`DashArguments`) идёт отдельным абзацем, JSON аргументов — после пустой строки; разница визита (`DashVisitDifference`) вынесена ИЗ блока `<code>` в собственный абзац; метка неизвестной личности (`SchUnknownRole`) — первый абзац сообщения.
- JSON-содержимое не трогается и на язык не переводится: аргументы, pretty-JSON visit/auth в `<code>`, содержимое blockquote остаются исходными.
- Структурные детали в виде pretty-JSON под переведённым заголовком — правильный вид сообщения (подтверждено разработчиком); разметку дебаг-блоков не «улучшать» и не переводить.

## Отчёт по визитам

- Текстовая версия (`makeDayStatsText`) — тело Log-дайджеста, собирается в `makeDayStatsLogPayload` в тот же locale-payload.
- Списки посетителей (`имя — N`) и версий (`версия: N`) идут по одному элементу на строку; каждый список стоит под своим заголовком, блоки разделены пустой строкой.
- Пустой список не оставляет висячий заголовок: вместо элементов выводится `метка: —`.
- Текст дайджеста НИКОГДА не содержит `dashMessageSectionSeparator`: у дайджеста нет секций auth/visit.
- Email-версия (`makeDayStatsHtml`) — таблицы, онлайн по часам и история минимальных версий; обе версии строятся из одного `DayStats`, и текстовая не подменяет email-версию.

## Свёрнутое превью сообщения

- Свёрнутое превью — первая содержательная строка (`takeMessageSummaryLine`): пустые строки и строку личности отправителя, в том числе с приписанной tg-ссылкой, превью пропускает.
- Пропуск первой строки как строки личности применяется только к системным сообщениям, у которых действительно есть абзац личности: условие `message.isSystem && message.kind !== DashMessageKind.Log`, независимо от языка зрителя. Log-дайджест — тоже системное сообщение, но его первая строка является заголовком отчёта, поэтому под это правило он не попадает. Прежние сверки с русской литеральной `unknownAuthUserName` и с префиксом личности сохранены для старых строк.
- Для дайджеста отчёта превью показывает заголовок отчёта.
- HTML-теги вырезаются, пробелы схлопываются, длинный текст режется с многоточием.

## Вкладка «Визиты»

- Свёрнутая строка визита: время, читаемая личность, метки (`IndexVisitsDashboardRowBadges`: флаг языка, `PRO`, `BOT`), `vN` и первый URL; клик раскрывает детали.
- В развороте (`ui/VisitDetails.tsx`): устройство (эмодзи + `deviceId`), agent, версия, язык, затем все URL построчно.
- Название языка в деталях — РАЗВЁРНУТОЕ имя на языке зрителя через `DynLocaleKey.Lang` (`translateDynamic(viewerLangi)(it => it[DynLocaleKey.Lang][visit.langi])`), а не сырой код `en/ua/kz/ru`.
- Источник деталей — колонка `visitDB.visit` (`src/back/drizzle/schema/visit.ts`): JSON строки `SokiVisit`, пишется при `insertVisit`.
- Парсинг — только на границе `takeIndexVisitsDashboardVisit` (`model/model.ts`); неполный или битый JSON даёт `null`, старая строка с `visit === ''` раскрывается без деталей и показывается без меток.
- Метки строки (флаг языка, `PRO`, `BOT`) строятся из того же `SokiVisit` — подробности в разделе «Боты и метки строк визитов».
- Сырой логин не показывается нигде: только читаемая идентификация через `takeUserAuthName` (fio → nick → email), для визита без логина — локализованная метка анонима.
- Пользователи с ролью TOP исключены из счётчика онлайна (`topClients` в `SokiServer`), из сегодняшней статистики и дайджестов (`takeTodayVisitRows`, `flushVisits`), но их визиты записываются в `visitDB` и отображаются во вкладке «Визиты» (VisitError) и в live-пуше `dashVisit`. Решение разработчика (2026-12-03): визит TOP сохраняется только в сообщениях визитов, счётчики не повышает.

## Боты и метки строк визитов

- Метки показываются в свёрнутых строках ВСЕХ пяти вкладок (`VisitError`, `Errors`, `Changes`, `Support`, `Log`): рядом с именем выводится `IndexVisitsDashboardRowBadges` (`ui/VisitRowBadges.tsx`) из visit-JSON строки (`SokiVisit`). Строки сообщений разбирают свой visit тем же `takeIndexVisitsDashboardVisit`.
- Флаг-эмодзи языка устройства выводится ТОЛЬКО при `langi !== Langi.Ru`: `Ua → 🇺🇦`, `Kz → 🇰🇿`, `En → 🇬🇧`; `Ru` и отсутствующий `langi` — без флага.
- Бейдж `PRO` — если `agent` содержит подстроку `JESMYL_PRO` (имя Electron-приложения в user agent).
- Бейдж `BOT` — если `agent` подходит под регулярку поисковых ботов.
- Старые или битые visit-JSON дают `null` и показываются без меток.
- Определение бота и PRO вынесено в общие утилиты `src/shared/utils/agent.utils.ts` (`isBotAgent`, `isProAgent`); `startExpressRouting` использует `isBotAgent` вместо собственной локальной регулярки (поведение прежнее).
- Боты исключены из счётчика онлайна и из списка онлайн-логинов/анонимов в `SokiServer` (`takeOnlineVisitsCount`, `onlineLogins`).
- В дневной статистике (`makeDayStats` в `src/back/dash/visits.ts`) строки ботов исключаются из `visitors`, `anonVisits` и `anonUniq` — `uniq` считает только людей. Добавлены поля `DayStats`/`VisitsDashboard`: `botVisits` (всего визитов ботов за сегодня) и `botUniq` (уникальные боты; личность — `deviceId`, при пустом — сырой `agent`). Для исторических дней (`makeDayStatsFromRow`) оба поля — `0`/`0`.
- В `visitDayDB` поля `botVisits`/`botUniq` НЕ пишутся: `flushVisits` отбрасывает их деструктуризацией. Тексты дайджеста и email-отчёт не менялись.
- Карточка «Уникальные посетители»: под сводкой анонимов добавлен пункт «Боты» с двумя числами (уникальные и визиты — `botUniq`/`botVisits`); подпись переиспользует существующий ключ `VisitsAnonSummary`.
- TSJRPC-версии методов не менялись — в ответ добавлены только новые поля.

## Локали

- `BaseLocaleKey.VisitDetailsVersion = 804` — **Версия** (_строка версии в деталях визита_).
- `BaseLocaleKey.VisitDetailsPages = 805` — **Страницы** (_заголовок списка URL_).
- `BackLocaleKey.DashArguments = 492` — **Аргументы:** (_метка абзаца аргументов в дебаг-блоке_).
- `BackLocaleKey.DashVisitDifference = 493` — **Разница: $t мс** (_строка разницы визита, подстановка `t`_).
- Метка языка в деталях визита по-прежнему берётся из `EditorLocaleKey.Language` (отдельный ключ не заводится), а само название языка выводится развёрнутым через `DynLocaleKey.Lang`.
- `BaseLocaleKey.VisitsDashboardBots = 809` — **Боты** (_пункт «Боты» в карточке «Уникальные посетители»_); следующий ключ `CheckKey` сдвинут на 810, версии локалей не поднимались (ключ добавлен в конец).

## Иконка «Иное» в футере

- Список допустимых имён иконок НИКОГДА не хранится на клиенте: ни в глобальном атоме, ни в локальном состоянии. Конфигуратор (`OtherFooterIconsConfigurator` в `ui/Page.tsx`) запрашивает его через react-query (`useQuery`, ключ `QueryKey.OtherFooterIcons` из `src/front/basis/model/QueryKey.model.ts`) при монтировании.
- После `updateOtherFooterIcons` (переключение иконки) запрос инвалидируется и список перезапрашивается с сервера; ответ мутации локально никуда не пишется.
- Броадкаст списка клиентам (`otherFooterIconNames`) удалён: метода нет в `IndexTsjrpcSharesModel`, обработчика нет в `tsjrpc.shares.tsx`, вызова нет в `src/back/apps/index/tsjrpc.base/lib/otherFooterIcons.ts`. Решение разработчика (2026-12-09).
- Всем клиентам приходит только ОДНА текущая иконка: пуш `otherFooterIcon` → `otherFooterIconAtom` (`src/front/basis/state/otherFooterIconAtom.ts`), который читает `AppFooter`; прокрутка (`updateOtherFooterIcon` / `rotateOtherFooterIcon`) и `getOtherFooterIcons` без изменений.
- Push-pull для `otherFooterIcon.json` (`do/push-pull.utils.ts` + `src/back/startExpressRouting/lib/pull-push.configurer.ts`) передаёт ТОЛЬКО список `iconNames`: runtime-поля `icon` (текущая иконка) и `m` (день последней ротации) — локальное состояние каждой машины и через push-pull не передаются.
- При PUSH эти поля сбрасываются (`icon = null`, `m = 0`), и ротация иконки поднимается заново при следующем проходе `requestFreshes`. Решение разработчика (2026-12-13).

## Ключевые файлы

| Что                           | Где                                                      |
| ----------------------------- | -------------------------------------------------------- |
| Локализация при чтении        | `src/back/dash/messageLocalization.ts`                   |
| Сборка payload                | `src/back/locales/back/index.ts`                         |
| Разбор payload                | `src/shared/utils/locale/backLocaleError.ts`             |
| Фронт-страховка для innerHTML | `src/front/basis/locale/backLocaleError.ts`              |
| Отчёт, дайджест, визиты       | `src/back/dash/visits.ts`                                |
| Live-пуш в дашборд            | `src/back/apps/index/tsjrpc.base/lib/visitsDashboard.ts` |
| Схема `visitDB`               | `src/back/drizzle/schema/visit.ts`                       |
| Модели дашборда               | `src/shared/model/index/visitsDashboard.ts`              |
| Страница                      | `src/front/apps/+index/03-pages/VisitsDashboardPage/`    |
| Детали визита                 | `.../ui/VisitDetails.tsx`, `.../model/model.ts`          |
| Метки строк визитов           | `.../ui/VisitRowBadges.tsx`                              |
| Определение бота и PRO        | `src/shared/utils/agent.utils.ts`                        |
| Конфигуратор иконки «Иное»    | `.../ui/Page.tsx` (`OtherFooterIconsConfigurator`)       |
| Ключи локалей                 | `.../+locale/_BaseLocaleKey.ts`, `_BackLocaleKey.ts`     |
