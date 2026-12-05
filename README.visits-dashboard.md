# README.visits-dashboard.md

Дашборд посещений (доступ `dash.DASH`, маршрут `/!other/$appName/actions/dash`): вкладки сообщений (`Support`, `Errors`, `Changes`, `VisitError`, `Log`), отчёт по визитам и его дайджест.
Читай этот файл перед любой работой над дашбордом — правила ниже авторитетны.

## Сообщения: payload и локализация

- Сообщение дашборда может быть самодостаточным locale-payload — строка `1 {json}`: числовой префикс `LocalePayloadKind.LocaleError`, JSON `{ title: [ru, ua, kz, en], intr? }` с четырьмя переводами и общим объектом подстановок.
- В БД payload хранится как есть — это АВТОРНЫЙ формат хранения, а не временный артефакт.
- Перевод выполняется при чтении под каждого зрителя: `makeDashMessageForViewer(message, kind, langi)` (`src/back/dash/messageLocalization.ts`).
- Live-пуш `dashMessage` идёт через ту же точку (`src/back/apps/index/tsjrpc.base/lib/visitsDashboard.ts`): каждому наблюдателю уходит своя готовая версия на его языке.
- Сырой payload зрителю не показывается НИКОГДА: сервер локализует при чтении, фронт (`makeDashboardMessageSectionHtml(section, langi)` в `src/front/basis/locale/backLocaleError.ts`) — страховка, локализующая остатки payload.
- Фронт вставляет результат в `innerHTML`, поэтому HTML-экранирование в `takeBackLocaleErrorTitleHtml`/`makeChangesMessageHtml` обязательно; готовый HTML диффа (`intr.j`, конверт Changes `d`) вставляется сырым намеренно.
- Новый вид сообщений или смена формата payload идут через эти же три точки: запись (`backLocalePayload`/`backLocaleError`), чтение (`makeDashMessageForViewer`), фронт-страховка (`makeDashboardMessageSectionHtml`).

## Дебаг-блоки сообщений

- Секции после `dashMessageSectionSeparator` — visit/auth JSON в `<code>`, строка `Аргументы:` с JSON аргументов, blockquote — намеренно остаются как есть: локализуются только payload'ы, прочие сегменты не трогаются.
- Структурные детали в виде pretty-JSON под переведённым заголовком — правильный вид сообщения (подтверждено разработчиком); разметку дебаг-блоков не «улучшать» и не переводить.

## Отчёт по визитам

- Текстовая версия (`makeDayStatsText`) — тело Log-дайджеста, собирается в `makeDayStatsLogPayload` в тот же locale-payload.
- Списки посетителей (`имя — N`) и версий (`версия: N`) идут по одному элементу на строку; каждый список стоит под своим заголовком, блоки разделены пустой строкой.
- Пустой список не оставляет висячий заголовок: вместо элементов выводится `метка: —`.
- Текст дайджеста НИКОГДА не содержит `dashMessageSectionSeparator`: у дайджеста нет секций auth/visit.
- Email-версия (`makeDayStatsHtml`) — таблицы, онлайн по часам и история минимальных версий; обе версии строятся из одного `DayStats`, и текстовая не подменяет email-версию.

## Свёрнутое превью сообщения

- Свёрнутое превью — первая содержательная строка (`takeMessageSummaryLine`): пустые строки и строку личности отправителя, в том числе с приписанной tg-ссылкой, превью пропускает.
- Для дайджеста отчёта превью показывает заголовок отчёта.
- HTML-теги вырезаются, пробелы схлопываются, длинный текст режется с многоточием.

## Вкладка «Визиты»

- Свёрнутая строка визита: время, читаемая личность, `vN` и первый URL; клик раскрывает детали.
- В развороте (`ui/VisitDetails.tsx`): устройство (эмодзи + `deviceId`), agent, версия, язык, затем все URL построчно.
- Источник деталей — колонка `visitDB.visit` (`src/back/drizzle/schema/visit.ts`): JSON строки `SokiVisit`, пишется при `insertVisit`.
- Парсинг — только на границе `takeIndexVisitsDashboardVisit` (`model/model.ts`); неполный или битый JSON даёт `null`, старая строка с `visit === ''` раскрывается без деталей.
- Сырой логин не показывается нигде: только читаемая идентификация через `takeUserAuthName` (fio → nick → email), для визита без логина — локализованная метка анонима.
- Пользователи с ролью TOP исключены из счётчика онлайна (`topClients` в `SokiServer`), из сегодняшней статистики и дайджестов (`takeTodayVisitRows`, `flushVisits`), но их визиты записываются в `visitDB` и отображаются во вкладке «Визиты» (VisitError) и в live-пуше `dashVisit`. Решение разработчика (2026-12-03): визит TOP сохраняется только в сообщениях визитов, счётчики не повышает.

## Локали

- `BaseLocaleKey.VisitDetailsVersion = 804` — **Версия** (_строка версии в деталях визита_).
- `BaseLocaleKey.VisitDetailsPages = 805` — **Страницы** (_заголовок списка URL_).
- Язык переиспользует `EditorLocaleKey.Language` — отдельный ключ не заводится.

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
| Ключи локалей                 | `src/shared/model/+locale/_BaseLocaleKey.ts`             |
