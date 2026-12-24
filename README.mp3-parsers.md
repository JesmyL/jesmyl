# README.mp3-parsers.md

Разбор страниц mp3-сайтов для редактора комов: по ссылке на страницу бэкенд достаёт аудиоссылки и текст песни.

## Конфигурация ссылок (`com-http-links.ts`)

- `src/back/apps/cm/complect/com-http-links.data.ts` — листовой файл без импортов парсеров: содержит сырой словарь `numLeadToHttpLinkData` типа `Record<HttpNumLeadLinkKey, CmHttpLinkDataEntry>` из 15 записей `'1~'`..`'15~'` с полями `{ host, path?, http?: Bool }`, а также чистые помощники origin/URL и список origin-ов. Поле `path` необязательное и хранится БЕЗ завершающего слэша (например, `uploads/music`, `file`); у записей `'11~'`..`'15~'` поле `path` отсутствует.
- `src/back/apps/cm/complect/com-http-links.ts` импортирует этот листовой файл и парсеры и экспортирует отдельную конфигурацию страниц `numLeadToHttpPages: Record<CmHttpLinkConfigKey, CmMp3PageParser | null>`, записанную литерально без spread-композиции и дублирования записей данных. Тип `CmHttpLinkConfigKey = keyof typeof numLeadToHttpLinkData` — объединение ключей выводится из конфигурации данных, поэтому `numLeadToHttpPages` исчерпывающе покрывает все ключи `numLeadToHttpLinkData`: если добавить новый ключ в конфигурацию данных, TypeScript потребует добавить тот же ключ и в конфигурацию страниц. `host` и `path` задают адрес (данные), `http: Bool.True` переключает схему на `http`, а значение `numLeadToHttpPages` — функция-парсер сайта или `null`, если парсера нет. Помощники `com-http-links.utils.ts` и `com-http-links.reverse.utils.ts` импортируют листовой файл, а не собирающий, поэтому цикла импортов нет.
- Записи: `'1~'` и `'2~'` — `holychords.pro` (`uploads/music` и `storage/music`), `'3~'` — `ps.vkuseraudio.net` (`audio/ee`), `'4~'` — `fonki.pro`, `'5~'` — `kg-music.club`, `'6~'` — `hvalite.com`, `'7~'` — `alliluya.com`, `'8~'` — `archive.org`, `'9~'` — `livepleer.com`, `'10~'` — `moosic.my.mail.ru`, `'11~'` — `youthsongs.ru`, `'12~'` — `mp3xa.me`, `'13~'` — `cdn.mp3xa.me`, `'14~'` — `m.my.mail.ru`, `'15~'` — `my.mail.ru`.
- В `numLeadToHttpPages` значение `null` стоит у чисто файловых хостов `'3~'`, `'8~'`, `'9~'`, `'13~'`: такие origin-ы считаются известными и попадают в список origin-ов, но страницы на них не разбираются. Запись `copy.mp3xa.me` удалена.
- `takeCmHttpLinkConfigOrigin(entry)` строит origin по схеме: `https://${host}`, кроме случая `entry.http === Bool.True`, когда получается `http://${host}`. `takeCmHttpLinkConfigUrl(entry)` добавляет к origin слэш и `path` с завершающим слэшем: `${origin}/${path ? path + '/' : ''}`.
- `takeCmMp3SiteOrigins()` собирает все origin-ы конфигурации по схеме в `Set` и возвращает массив в порядке первого появления (дубликаты схлопываются — например, `holychords.pro` из `'1~'` и `'2~'` даёт один origin).
- Прямое построение ссылки из числового лида — `makeCmComHttpLinkFromNumLead` (`com-http-links.utils.ts`): если аргумент уже начинается с `http`, он возвращается как есть; иначе берётся запись по префиксу `${parseFloat(numLeadLink)}~`, при отсутствии записи бросается `BackLocaleKey.AudioLinkPrefixUnknown`, затем к `takeCmHttpLinkConfigUrl(entry)` приклеивается остаток ссылки. Для `'1~'` действует особый случай: остаток, разделённый `~~`, превращается в `firstRoute/firstRoute + routePostfix`.
- Обратное преобразование — `makeCmComNumLeadLinkFromHttp` (`com-http-links.reverse.utils.ts`): кэшируемая карта «URL → ключ лида» строится по `takeCmHttpLinkConfigUrl` всех записей, отсортированных по длине URL по убыванию (побеждает самый длинный префикс); для `'1~'` действует обратный особый случай `~~`. Ссылка без совпадения возвращается как есть.

## Архитектура бэкенда

- Код парсеров лежит в `src/back/apps/cm/complect/mp3-parsers/`. Отдельного файла-реестра `mp3PageParsers.ts` больше нет: функции парсеров импортируются прямо в `com-http-links.ts` и являются значениями конфигурации `numLeadToHttpPages`.
- Точка входа — `takeMp3Page(src)` в `takeMp3Page.ts`. Она разбирает `src` как `URL` (при ошибке бросает `BackLocaleKey.CmMp3ResourceUnknown`), затем ищет среди записей `numLeadToHttpLinkData` запись, чей `takeCmHttpLinkConfigOrigin(config)` совпадает с `url.origin` (с учётом схемы) и для ключа которой `numLeadToHttpPages[key]` не `null`. Если парсер не найден, бросается `BackLocaleKey.CmMp3ResourceUnknown` до любого сетевого запроса. Затем, если `fetchUrl.origin` равен origin-у записи `'15~'` (`my.mail.ru`), `fetchUrl.hostname` заменяется на `host` записи `'14~'` (`m.my.mail.ru`) — оба значения берутся из конфигурации данных. После этого среди записей `numLeadToHttpLinkData` снова ищется запись по origin-у `fetchUrl.origin` (для перенаправленного `my.mail.ru` это запись `'14~'`), HTML скачивается через `fetchMp3PageHtml`, и вызывается парсер `numLeadToHttpPages[key]` с `{ src: fetchUrl, html, origin: takeCmHttpLinkConfigOrigin(entry) }`.
- Тип парсера `CmMp3PageParser` объявлен в `model.ts`: это чистая функция `{ src, html, origin } => { links, text }`, возвращающая `CmMp3PageResource` (`{ links: string[]; text: string }` из `src/shared/model/cm/mp3.model.ts`). `origin` — схема-зависимый origin найденной записи конфигурации (`takeCmHttpLinkConfigOrigin(entry)`); парсеры не хранят собственных адресов сайтов, а для подмены хостов берут их из `numLeadToHttpLinkData`.
- HTML разбирается через `parsePageHtml` (`parsePageHtml.utils.ts`) на базе `node-html-parser`; текст через `takePageText` (`takePageText.utils.ts`) берётся из необязательного селектора, очищается от `\r`, лишних пробелов и пустых строк и обрезается по краям. Если селектор не передан, текст — `''`.
- `extractPageLinks` (`extractPageLinks.utils.ts`) собирает значения атрибута из узлов по селектору в `Set` (дубликаты схлопываются). Пустые значения пропускаются. Если значение само по себе разбирается как абсолютный `http(s)`-`URL`, оно используется как есть — чужой хост сохраняется. Только относительные значения достраиваются от `origin` парсера (от результата остаются `pathname` и `search`). После разрешения ссылки к ней применяется необязательная подмена хоста `PageLinkHostRewrite` (`pageLinkHostRewrite.utils.ts`) через разбор `URL`: при совпадении `hostname` с `fromHost` (и, если задан флаг `subdomains`, также для любого поддомена `*.fromHost`) `hostname` заменяется на `toHost`, схема и путь сохраняются.

## Загрузка страницы (`fetchMp3PageHtml`)

- Запрос идёт через `https.get` с браузерными заголовками, которые собираются заново на каждый запрос функцией `takeBrowserHeaders` (`takeBrowserHeaders.utils.ts`): набор заголовков случайно выбирается из двух внутренне согласованных классов браузеров — Chromium (`User-Agent` Chrome со случайной мажорной версией из списка ~50 версий, случайная платформа Windows/macOS/Linux, `Sec-Ch-Ua` с той же версией, `Sec-Ch-Ua-Mobile: ?0`, `Sec-Ch-Ua-Platform` под выбранную платформу) и Firefox (`User-Agent` Firefox со случайной версией из списка ~50 версий, без заголовков `Sec-Ch-Ua*`). Подменяемые значения берутся из списков данных (`browserHeaders.data.ts`, `browserHeadersLocales.data.ts`): ~50 версий Chromium, ~50 версий Firefox, ~50 языковых строк `Accept-Language`, 3 платформы, 2–3 строки `Accept` Chromium и строка `Accept` Firefox. Во всех вариантах фиксированы `Accept-Encoding: gzip` (декодер поддерживает только gzip), `Sec-Fetch-Dest: document`, `Sec-Fetch-Mode: navigate`, `Sec-Fetch-Site: none`, `Sec-Fetch-User: ?1` и `Upgrade-Insecure-Requests: 1`.
- Ответ с кодом не `200` отбрасывается: тело вычитывается (`res.resume()`), запрос отклоняется ошибкой `BackLocaleKey.ErrorWithNumber` с кодом ответа.
- Размер ответа ограничен константой `maxMp3PageBytes` (5 МБ) из `decodeMp3PageBody.utils.ts`; при превышении запрос уничтожается, промис отклоняется `BackLocaleKey.CmMp3PageFetchFailed`.
- Сжатие `gzip` распаковывается в `decodeMp3PageBody` через `zlib.gunzipSync` с тем же ограничением `maxOutputLength: maxMp3PageBytes`; результат переводится в UTF-8. Ошибка распаковки тоже даёт `CmMp3PageFetchFailed`.
- Введён общий дедлайн по настенным часам: таймер `pageFetchDeadline` (15 секунд) уничтожает запрос и отклоняет промис `CmMp3PageFetchFailed`, даже если сервер продолжает понемногу слать байты. Таймер очищается через `finally` на любом исходе. Прежний сокетный таймер неактивности `pageFetchInactivityTimeout` (15 секунд) сохранён.
- Ошибки сети (`error` у запроса) также отклоняют промис `CmMp3PageFetchFailed`.

## Сайты и их правила

### `holychords.pro`

- Использует собственный `extractHolyChordsLinks` (`holychords/extractHolyChordsLinks.ts`), а не общий `extractPageLinks`.
- Пары `[data-af][data-ak]` декодируются `decodeHolyChordsAudioPath`: `data-af` декодируется из base64, каждый байт складывается по XOR с повторяющимися кодами символов `data-ak`, результат читается как UTF-8. Принимаются только значения, начинающиеся с `/` или `http`.
- `resolveHolyChordsLink` разрешает относительный путь от переданного `origin` записи конфигурации (`https://holychords.pro` для `'1~'`/`'2~'`), а абсолютный `URL` сохраняет как есть — чужой хост не подменяется.
- Дополнительно `[data-audio-file]` берутся только у элементов, у которых `data-audio-id` совпадает с числовым сегментом пути `src` (номер страницы из `extractHolyChordsPageId`).
- Текст берётся из `pre#music_text` в `parseHolyChordsText`: теги `<br>`/`</br>` заменяются на `\n`, остальное содержимое остаётся как есть; при отсутствии узла возвращается `''`.

### Остальные сайты

- `youthsongs.ru`: селектор `source[src]`, атрибут `src`, без переписывания; текст не извлекается (`takePageText(root)` без селектора).
- `alliluya.com`: селектор `div.filename a[href]`, атрибут `href`, без переписывания; текст не извлекается.
- `hvalite.com`: селектор `a[download][href]`, атрибут `href`; текст из `pre#music_text`.
- `kg-music.club`: селектор `[data-audio-file].jp-playlist-item`, атрибут `data-audio-file`; текст из `pre#soungchord`.
- `fonki.pro`: селектор `.entry-header .wp-audio-shortcode source`, атрибут `src`; текст из `#texts .blocks`.
- `mp3xa.me`: селектор `a[data-url]`, атрибут `data-url`; после разрешения ссылки применяется подмена хоста по конфигурации: если `hostname` равен `host` записи `'12~'` (`mp3xa.me`) или является его поддоменом (например, `copy.mp3xa.me`), `hostname` становится `host` записи `'13~'` (`cdn.mp3xa.me`). Поэтому относительный путь и абсолютная ссылка на `mp3xa` превращаются в `https://cdn.mp3xa.me/...`, а уже переписанный `https://cdn.mp3xa.me/...` остаётся без изменений (идемпотентность); чужие абсолютные хосты сохраняются; текст не извлекается.
- `m.my.mail.ru` и `my.mail.ru`: обе записи ведут на `parseMailruPage`; селектор `[data-audio-src]`, атрибут `data-audio-src`; после разрешения ссылки применяется подмена хоста по конфигурации: `hostname`, равный `host` записи `'14~'` (`m.my.mail.ru`), заменяется на `host` записи `'10~'` (`moosic.my.mail.ru`). Запрос к `my.mail.ru` в `takeMp3Page` перенаправляется на `m.my.mail.ru` с использованием origin-а записи `'15~'` и `host` записи `'14~'`; текст не извлекается.

## Origin-ы сайтов на фронтенде

- Общего списка `src/shared/const/cm/knownMp3SiteOrigins.ts` больше нет, и фронтенд не должен импортировать подобные списки: origin-ы приходят с бэкенда.
- Новый tsjrpc-метод `takeMp3SiteOrigins` (объявлен в `src/shared/api/tsjrpc/cm/tsjrpc.model.ts`, реализован в `src/back/apps/cm/tsjrpc.base/index.ts`) возвращает `CmOrigin[]` — все origin-ы конфигурации с учётом схемы, без дубликатов, через `takeCmMp3SiteOrigins`.
- Хук `useCmMp3SiteOrigins` (`src/front/apps/cm+editor/07-shared/lib/useCmMp3SiteOrigins.ts`) загружает этот список через react-query (`QueryKey.CmMp3SiteOrigins`, `staleTime: Infinity`) и возвращает `data`, то есть `CmOrigin[] | undefined`, пока запрос не завершён.
- `takeKnownSiteLink(text, origins)` (`takeKnownSiteLink.utils.ts`) — чистая утилита, принимающая список origin-ов аргументом: ищет в тексте первую ссылку `http(s)` и возвращает её, если её origin есть в `origins`, иначе `null`.
- `takeMp3UrlErrorMessage(url, origins?)` (`takeMp3UrlErrorMessage.utils.ts`) тоже принимает origin-ы аргументом: без `url` или без `origins` возвращает `''`, при неразбираемом `URL` — `EditorLocaleKey.CmEditorInvalidUrl`, при origin-е вне списка — `EditorLocaleKey.CmEditorUnknownSource`.

## RPC `takeResourceMp3`

- Метод объявлен в `src/back/apps/cm/editor.tsjrpc.base.ts` и принимает `{ src }`, возвращая `CmMp3PageResource` — `{ links, text }` из `src/shared/model/cm/mp3.model.ts`.
- Требует право чтения редактора комов: `throwIfNoUserAccessRight(auth, AccessRightRule.CmEditor, CRUDOperation.R)`.
- Внутри вызывает `takeMp3Page(src)`. Неизвестный или некорректный адрес, а также origin без парсера дают `BackLocaleKey.CmMp3ResourceUnknown`, сбой загрузки/разбора — `BackLocaleKey.CmMp3PageFetchFailed`, ответ не `200` — `BackLocaleKey.ErrorWithNumber` с кодом ответа.

## Проверка

- Модульные тесты: `com-http-links.test.ts` проверяет построение origin/URL с учётом схемы, дедупликацию origin-ов, прямое и обратное преобразование числовых лидов (включая `~~` для `'1~'`); `takeMp3Page.test.ts` — отказ до загрузки для origin-а без парсера (`cdn.mp3xa.me`) и неизвестного origin-а; `holychords/decodeHolyChordsAudioPath.test.ts` — декодирование реальной пары `data-af`/`data-ak`; `extractPageLinks.test.ts` — разрешение относительных ссылок, сохранение абсолютных ссылок чужого хоста и подмену хоста по конфигурации для `mp3xa`/`mailru` после разрешения; `takeKnownSiteLink.utils.test.ts` — поиск известной ссылки по переданному списку origin-ов.
- Живые тесты `*.live.test.ts` для каждого сайта идут через опрос доступности `fetchMp3PageHtml` на конкретный адрес сайта: если сайт недоступен, блок тестов пропускается через `describe.skipIf`, а если доступен — проверки выполняются строго (непустой список ссылок, ожидаемый `origin`/хост ссылок, наличие или отсутствие текста).
- Запуск всех проверок — `npm run test`; проверка типов и линта — `npm run lint`.
