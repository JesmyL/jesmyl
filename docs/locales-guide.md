# Локализация JesmyL — справочник разработчика

Документ описывает четыре независимых словаря локализации, механизм их доставки на фронт, формат серверных ошибок и правило выбора языка в каждом канале. Все утверждения сверены с кодом; расхождения с ожиданиями собраны в разделе «Расхождения».

## 1. Кратко

- Языков четыре: `Ru`, `Ua`, `Kz`, `En` (`Langi` в `src/shared/api/complect/enums.ts`).
- Словарей четыре: `BaseLocaleKey`, `EditorLocaleKey`, `DynLocaleKey`, `BackLocaleKey`.
- Первые три живут и на бэке, и на фронте и доставляются по WebSocket (`tsjrpc`); четвёртый — только для бэкенда.
- Ключи — числовые `const enum`; словари — обычные объекты, превращаемые в числовые массивы (`convertObjectToArray`), поэтому обращение `dict[Key]` идёт по числовому индексу.
- Язык интерфейса хранится только на клиенте (`currentLangiAtom`) и передаётся серверу в `visitInfo.langi` при каждом подключении. В базе данных языка пользователя нет.

## 2. Языки и их коды

`src/shared/api/complect/enums.ts`:

```ts
export const enum Langi {
  Ru = 0,
  Ua = 1,
  Kz = 2,
  En = 3,
}
```

Порядок чисел важен: он же порядок текстов в payload ошибки (раздел 8).

| Место                                                        | Соответствие                                                                                    |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `langCodeDict` (`src/shared/const/+locale/index.ts`)         | `Ru: 'ru'`, `Ua: 'ua'`, `Kz: 'kz'`, `En: 'en'`                                                  |
| `currentLangiAtom` (`src/front/basis/locale/index.ts`)       | `ru → Ru`, `ua`/`uk → Ua`, `kz`/`kk → Kz`, `en → En`, иначе `Ru`                                |
| `takeRequestLangi` (`src/back/startExpressRouting/index.ts`) | то же самое, но из первого значения заголовка `Accept-Language`; неизвестный код → `nil` → `Ru` |
| `langSystemCodeDict` (`src/front/basis/locale/index.ts`)     | `ru-RU`, `uk-UA`, `kk-KZ`, `en-GB`                                                              |

## 3. Четыре словаря

| Словарь      | Enum              | Тип словаря                     | Исходники                                   | Кто переводит                                    |
| ------------ | ----------------- | ------------------------------- | ------------------------------------------- | ------------------------------------------------ |
| Базовый      | `BaseLocaleKey`   | `LocaleBase<L>`                 | `src/back/locales/base/{ru,ua,kz,en}.ts`    | `translateBase(key, interp)` на фронте           |
| Редакторский | `EditorLocaleKey` | `LocaleCmEditor`                | `src/back/locales/editor/{ru,ua,kz,en}.ts`  | `translateEditorBase(key, interp)` на фронте     |
| Динамический | `DynLocaleKey`    | `LocaleDynamic<L>`              | `src/back/locales/dynamic/{ru,ua,kz,en}.ts` | `translateDynamic(langi)(...)` на фронте         |
| Серверный    | `BackLocaleKey`   | `Record<BackLocaleKey, string>` | `src/back/locales/back/{ru,ua,kz,en}.ts`    | `translateBackTexts(langi, key, interp)` на бэке |

Общие типы: `src/shared/model/+locale/{base,editor,dynamic,model}.ts`.
Имена экспортов: `localeBaseRu`, `localeEditorRu`, `localeDynamicRu`, `backLocalesRu` (и аналогично для остальных языков).

Каждый словарь начинается со служебных полей:

| Enum              | Служебные поля в начале                       |
| ----------------- | --------------------------------------------- |
| `BaseLocaleKey`   | `Langi = 0`, `LocaleVersion = 1`              |
| `DynLocaleKey`    | `Langi = 0`, `Version = 1`                    |
| `EditorLocaleKey` | только `LocaleVersion = 0` (поля `Langi` нет) |
| `BackLocaleKey`   | служебных полей нет, ключи начинаются с `0`   |

`LocaleVersion`/`Version` сейчас равны `0` (у динамических — `1`) и ни на что не влияют: доставку ограничивает не версия словаря, а версия клиента (раздел 10).

## 4. Базовый словарь (BaseLocaleKey)

- Enum: `src/shared/model/+locale/_BaseLocaleKey.ts` (≈750 ключей: интерфейс, расписание, стеллажи, игры, файлы).
- Типизация значений: `LocaleBase<L>` в `src/shared/model/+locale/base.ts` — каждый ключ описан точным типом интерполяции, `LocaleSimpleString` или `LocaleStrRecord` для вложенных словарей (например, `CmCategoryList`, `BibleTranslate`).
- Тексты: `src/back/locales/base/ru.ts` и т. д., собираются через `baseLocaleTemplate` (`src/shared/utils/locale/templates.ts`).
- Фронт: `translateBase` из `src/shared/utils/locale/base.ts`; провайдер словаря регистрируется через `setBaseLocaleProvider(() => takeBaseLanguageAtom().get())` в `src/front/basis/locale/index.ts`.
- Для реактивного использования в компонентах есть `useTranslateBase()` (`src/front/basis/locale/index.ts`).

## 5. Редакторский словарь (EditorLocaleKey)

- Enum: `src/shared/model/+locale/_EditorLocaleKey.ts`.
- Тип: `LocaleCmEditor` (`src/shared/model/+locale/editor.ts`) — тексты редактора композиций, категорий и дашборда посещений.
- Исходники: `src/back/locales/editor/*.ts`.
- Фронт: `translateEditorBase` (`src/shared/utils/locale/editor.ts`), провайдер — `setCmEditorLocaleProvider`.
- Доступ: словарь отдаётся только при праве `cm:EDIT` или `dash:DASH` (`throwIfNoEditorLocaleAccess` в `src/back/apps/index/tsjrpc.base/lib/requestFreshes.ts`); без прав сервер его не присылает.
- Особенность: у `EditorLocaleKey` нет поля `Langi`, поэтому «язык словаря» на фронте определяется только базовым словарём.

## 6. Динамический словарь (DynLocaleKey)

- Enum: `src/shared/model/+locale/_DynLocaleKey.ts`; все ключи — вложенные записи, а не плоские тексты: `Lang`, `CmComKind`, `BibleTitleFull`, `BibleTitleShort`, `BibleChapterNum`.
- Тип: `LocaleDynamic<L>` (`src/shared/model/+locale/dynamic.ts`).
- Перевод: `translateDynamic(langi)(it => it[DynLocaleKey.X][key], interp)` — язык указывается явно в каждом вызове, поэтому динамические тексты можно показывать на языке, отличном от языка интерфейса (например, названия блоков композиции на её собственном `langi`).
- Второй вариант вызова: `translateDynamic(langi, key, interp)` для плоского ключа.

## 7. Серверный словарь (BackLocaleKey)

- Enum: `src/shared/model/+locale/_BackLocaleKey.ts` — коды ошибок и служебные тексты (push, письма, OG-мета).
- Исходники: `src/back/locales/back/{ru,ua,kz,en}.ts`, сборка словаря — `src/back/locales/back/index.ts`.
- Перевод: `translateBackTexts(langi: Langi | nil, key, interp?)`; `nil` → `Ru`.
- **На фронт не доставляется.** Фронт видит серверные тексты только в виде уже переведённой строки: ошибка RPC и сообщения дашборда приходят готовым текстом на языке зрителя, payload остаётся внутри бэкенда.

## 8. Формат payload ошибки

`backLocaleError(key, interp?)` (`src/back/locales/back/index.ts`) возвращает **строку** с числовым префиксом вида payload'а:

```text
1 {"title":["ru-текст","ua-текст","kz-текст","en-текст"],"intr":{"n":5}}
```

- `1` — `LocalePayloadKind.LocaleError` (`src/shared/model/+locale/model.ts`): числовой вид payload'а, который отделяет его от обычного текста ошибки.
- Строку собирает `throwFormatter(kind, jsonStringify(payload))` (`src/shared/utils/locale/throwFormatter.ts`) по шаблону `${kind} ${json}`.
- `title` индексируется числами `Langi`: `Ru = 0`, `Ua = 1`, `Kz = 2`, `En = 3`.
- `intr` — значения интерполяции; шаблон разворачивается через `stringTemplater` на сервере перед отправкой, поэтому во фронт приходит уже готовый текст с выполненными `FUNCTION('dec')`/`IF`.
- Бросать нужно строкой: `throw backLocaleError(...)`, не `new Error(...)`; правило ESLint `error-throw-format/check` запрещает `throw new Error(...)` и бросок сериализованного payload'а сырой строкой.

Как payload живёт дальше:

| Этап             | Что происходит                                                                                                                                                                                                                                                                                                                            |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ошибка RPC       | `onErrorMessage` (`src/back/tsjrpc.base.server.ts`) пишет в дашборд исходную строку с payload и аргументами вызова                                                                                                                                                                                                                        |
| Ответ клиенту    | `SokiServer.sendInvokeEvent` (`src/back/complect/soki/SokiServer.ts`) заменяет payload на один текст на языке `visitInfo.langi` через `localizeBackLocaleErrorPayload`                                                                                                                                                                    |
| Хранение         | `dashErrorDB` хранит сырой payload — язык зрителя на момент записи неизвестен                                                                                                                                                                                                                                                             |
| Показ в дашборде | `makeDashMessageForViewer` (`src/back/dash/messageLocalization.ts`) готовит текст на языке запрашивающего (`visitInfo.langi`) ещё до отправки: для `DashMessageKind.Errors` — две строки (`Ru`, затем язык зрителя), для остальных видов — одна строка на языке зрителя. Фронт получает только готовый текст, payload'ов и JSON в нём нет |
| Фронт дашборда   | `src/front/basis/locale/backLocaleError.ts` + `src/front/apps/+index/03-pages/VisitsDashboardPage/ui/Page.tsx`: разворачивает только конверт Changes (экранирует готовый `t` и вставляет готовый HTML `d`), остальные секции показывает как есть; ничего не разбирает и не ищет payload'ы                                                 |
| Push об ошибке   | `takeErrorPushSummary` (`src/back/dash/errorPush.ts`) разворачивает payload в язык получателя и обрезает до 100 символов                                                                                                                                                                                                                  |

Payload может быть встроен в более длинный текст: парсер (`parseBackLocaleErrorPayload`) разбивает сообщение по `\n\n`; сегмент, который начинается с префикса `1 ` и содержит JSON с массивом ровно из четырёх строк, считается payload'ом, остальные сегменты остаются обычным текстом. Парсер и `localize*`-функции живут в `src/shared/utils/locale/backLocaleError.ts` и используются только бэком (дашборд, push, ошибки RPC) — фронт их не импортирует.

Дополнительно есть `backLocalePayload(makeText)` — тот же конверт без `intr`, для произвольных многоязычных текстов (используется в дневной сводке посещений).

## 9. Язык по каналам

| Канал                                           | Язык                                                                                         | Источник в коде                                                                                                  |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Интерфейс фронта                                | Выбранный пользователем; по умолчанию — из `navigator.language`                              | `currentLangiAtom` (`src/front/basis/locale/index.ts`), отправка — `src/front/shared/soki.ts`                    |
| Ошибка RPC пользователю                         | Язык пользователя, перевод на сервере                                                        | `localizeBackLocaleErrorPayload(raw, tool.visitInfo?.langi)`                                                     |
| Дашборд: `Errors`                               | `Ru` + язык зрителя                                                                          | `makeDashMessageForViewer` (`src/back/dash/messageLocalization.ts`) на сервере до отправки                       |
| Дашборд: `Log`/`Changes`/`Support`/`VisitError` | Язык зрителя                                                                                 | там же; фронт получает готовый текст                                                                             |
| Письмо-отчёт о посещениях                       | Язык запросившего админа                                                                     | `sendCurrentDashReport(auth.login, visitInfo?.langi)` (`src/back/apps/index/tsjrpc.base/lib/visitsDashboard.ts`) |
| Письмо об изменениях (`Changes`)                | Тема — язык инициатора (`visitInfo.langi`), тело — текст call-site (практически всегда `Ru`) | `sendChangesEmail(html, langi)` из `postJRPCMessage`                                                             |
| OTP: письмо                                     | Тема и хвост «код истечёт» — язык пользователя; основной текст письма — `Ru`                 | `src/back/apps/index/tsjrpc.base/lib/otp.methods.ts`                                                             |
| OTP: push                                       | Язык пользователя                                                                            | там же, `OtpPushTitle`                                                                                           |
| Push об ошибке (роль `TOP`)                     | `Ru`                                                                                         | `sendDashErrorPush` (`src/back/dash/visits.ts`)                                                                  |
| Push расписания                                 | `Ru`                                                                                         | `translateBackTexts(null, ...)` в `schedule-informer.ts`                                                         |
| Telegram-бот                                    | `Ru` (тексты захардкожены)                                                                   | `src/back/sides/telegram-bot/**`                                                                                 |
| OG-мета страниц `/track`, `/audio`              | Из `Accept-Language` запроса                                                                 | `takeRequestLangi` + `makePage` в `src/back/startExpressRouting/index.ts`                                        |

Почему push и бот — `Ru`: в базе нет языка пользователя. `userDB` (`src/back/drizzle/schema/user.ts`) и `pushSubscriptionsDB` (`src/back/drizzle/schema/pushSubscription.ts`) не содержат колонки `langi`; `visitDB` тоже её не хранит — язык есть только в живом подключении (`SokiVisit` в `src/shared/api/complect/soki.model.ts`).

## 10. Путь словаря до фронта

```
Исходники .ts  →  сервер (словари из бандла в памяти)  →  tsjrpc  →  атомы фронта  →  translate*()
       └--------→  файлы locales/<group>/<langi>.json (только md5-хэш; mtime = mod)
```

**Сервер.** `src/back/locales/file-storages.ts` (`takeLangLocaleFileStorages` в `file-storages.factory.ts`):

| Словарь      | Хранилище (только хэш)              | Путь                            |
| ------------ | ----------------------------------- | ------------------------------- |
| Базовый      | `FileStore<null \| string>` на язык | `/locales/base/{langi}.json`    |
| Редакторский | `FileStore<null \| string>` на язык | `/locales/editor/{langi}.json`  |
| Динамический | `FileStore<null \| string>` на язык | `/locales/dynamic/{langi}.json` |
| TOP          | `FileStore<null \| string>` на язык | `/locales/top/{langi}.json`     |
| Удалённый    | `FileStore<null \| string>` на язык | `/locales/remote/{langi}.json`  |

На диске в файлах `locales/<group>/<langi>.json` хранится **только хэш**: при старте бэкенд для каждой из пяти групп и каждого языка считает `md5(JSON.stringify(dict))` всего набора словаря и сравнивает с сохранённым значением (`checkIsEq`); при расхождении пишется лог «Изменён набор … переводов» и новый хэш перезаписывается (`FileStore<null | string>.setValue` сохраняет JSON-строку в кавычках; `null` — намеренный сентинел отсутствующего файла, который и запускает первую запись и самолечение), при совпадении файл не пишется и его mtime остаётся прежним. Сами словари всегда отдаются из вшитых в бандл TS-импортов (`src/back/locales/**`) в памяти и никогда не читаются обратно с диска; это же относится к динамической группе — прежний `DirStorage` с `getItem`/`getItemModTime` удалён, у неё тот же по-языковой `FileStore<null | string>`. Клиентский протокол свежести не изменился: `mod` — по-прежнему числовой mtime файла хэша, аргументы `requestFreshLocales`, payload `locConf`, фронтовые атомы/`localStorage` не тронуты, версии TSJRPC не поднимались. Легаси-RPC `reqLocaleBaseConfig` / `reqLocaleEditorConfig` / `reqLocaleDynConfig` также отдают настоящие словари, но теперь из бандла, а не через `FileStore.getValue()`.

Последствия хэш-хранилища:

- Первый запуск после деплоя перезаписывает все 20 файлов (5 групп × 4 языка): одноразовая волна перезапросов у клиентов и ~20 строк лога «Изменён набор … переводов» даже без изменения переводов.
- Старые файлы с полным JSON самолечатся в файлы хэшей — откат на прежнюю версию безопасен (полный JSON перезапишется обратно).
- Испорченный/пустой файл самолечится перезаписью хэша через значение по умолчанию (`null` → хэш).
- Ручная правка JSON локалей на диске больше НЕ даёт никакого эффекта: словари берутся только из TS-исходников.
- Electron-релей `src/electron-app/src/remote/locales.ts` работает только через RPC и в изменениях не нуждался.

**Отдача.** Основной путь — `requestFreshLocales` (`src/back/apps/index/tsjrpc.base/lib/requestFreshLocales.ts`): фронт присылает ОДНО число `lastModifiedAt` — минимум ненулевых отметок групп свежести (если все нули — `0`); сервер отдаёт только изменившееся после него. Правила свежести по группам прежние: словарь уходит, когда его mtime больше `lastModifiedAt` или сменился язык (`prevLangi !== langi`, для базового/редакторского/TOP); редакторский словарь по-прежнему требует права `cm:EDIT`/`dash:DASH`, TOP-словарь — роль `TOP`.

**Единый `locConf`.** Клиентам с `visitInfo.version >= locConfLocaleMinVersion` (`1382`) словари доставляются одним методом `locConf` — по одному пушу на каждый словарь:

```ts
{ key: LocaleGroupKey, value, mod: number, langi: Langi }
```

- `key` — `const enum LocaleGroupKey` (`src/shared/model/+locale/_LocaleGroupKey.ts`): `Base`, `Editor`, `Top`, `Dyn`, `Remote`. Значения — случайные двузначные числа (для обфускации, в духе `CheckKey`), полагаться на их порядок нельзя.
- `value` — сам словарь; его тип выбирается по `key` через дискриминированное объединение `LocConfArgs` (`src/shared/model/+locale/locConf.model.ts`): `base → LocaleBase<Langi>`, `editor → LocaleCmEditor`, `top → LocaleTop<Langi>`, `dyn → LocaleDynamic<Langi>`, `remote → LocaleRemote`.
- `mod` — mtime именно этого словаря. Прежняя dyn-пачка с одним общим `maxMod` для новых клиентов больше не используется: каждый динамический словарь несёт свою точную отметку.
- `langi` — язык словаря.

**Старые клиенты.** Для `visitInfo.version < 1382` сервер по-прежнему шлёт прежние пуши `baseLocConf` / `editorLocConf` / `dynLocConf` (`@deprecated`; отправляющего кода `topLocConf` нет — метод объявлен только в модели `src/shared/api/tsjrpc/index/tsjrpc.methods.model.ts`), их поведение не изменилось — динамические словари приходят пачкой `{ dyns, mod }` с одним общим `maxMod`; TOP-словарь старым клиентам не отправляется и доставляется только через `locConf` (порог группы `Top` — `1377`, но сам `locConf` доступен с `1382`). Легаси-запросы `reqLocaleBaseConfig` / `reqLocaleEditorConfig` / `reqLocaleDynConfig` в `src/back/apps/index/tsjrpc.base/index.ts` тоже помечены `@deprecated`, работают по-старому (отдают настоящие словари, но теперь из бандла — TS-импортов, а не через `FileStore.getValue()`, и прежний mtime файлов хэшей), вызовов с фронта у них нет.

**Приём.** `src/front/apps/+index/07-shared/tsjrpc/tsjrpc.shares.tsx`: один обработчик `locConf` разбирает пуш по `key`:

| `key`    | Атом фронта                                |
| -------- | ------------------------------------------ |
| `Base`   | `takeBaseLanguageAtom()`                   |
| `Editor` | `takeEditorLanguageAtom()`                 |
| `Top`    | `takeTopLanguageAtom()`                    |
| `Dyn`    | `takeDynamicLanguageAtom(langi)`           |
| `Remote` | `applyRemoteLocaleDict(langi, value, mod)` |

- Для `Base`/`Editor`/`Top` словарь пропускается, если его `langi` не совпадает с `currentLangiAtom` — так запоздавший словарь старого языка не перетирает свежий.
- Целостность проверяется по группе соответствующим `CheckKey` (`checkLocaleDictIntegrity`); при несовпадении словарь не применяется и пишется `console.error`.
- Атом словаря выставляется, отметка `localeGroupsModifiedAtAtom` двигается через `Math.max`; `localeIsLoadingAtom` уменьшается для базового словаря и для каждого dyn-словаря независимо от результата проверок.
- Четыре старых обработчика остаются зарегистрированными, поэтому свежий фронт работает и против старого бэка.

**Удалённый словарь (третий экран).** Участок сервер → 3kran-app работает через `requestFreshRemoteLocales` (`src/back/apps/index/tsjrpc.base/lib/requestFreshRemoteLocales.ts`): клиент отправляет ВСЮ карту `{ modByLangi }` своих отметок по языкам (из `remoteLocaleAtom`), сервер сравнивает с ней mtime каждого remote-словаря и отдаёт устаревшие пушем `locConf` с `key: LocaleGroupKey.Remote`. Участок 3kran-app → pult-app НЕ менялся: `remote-broadcast.relay.ts` по-прежнему использует легаси-форму запроса/ответа `requestFreshRemoteLocales` (`{ langi, mod }` → `{ texts, mod }`), а `applyRemoteLocaleDict` / `applyBaseLocaleDict` на принимающей стороне не тронуты.

**Кэш.** `src/front/basis/state/locale.ts` + `locale.storage.ts`: атомы держатся в памяти, гидратируются из трёх уровней (IndexedDB `locales` → Cache Storage `locales` → `localStorage` с префиксом `lc:`) и сохраняются в первый доступный уровень; остальные уровни при этом очищаются, чтобы устаревшая копия не пережила свежий перевод. Ключи кэша: `B`, `E`, `D0`…`D3`. Отметка свежести — `localeGroupsModifiedAtAtom` формы `{ base, editor, top, dyn: Record<Langi, number> }` (atomaric-ключ `app:localeGroupsModifiedAt`): `locConf` пишет поле своей группы через `Math.max` (для `Dyn` — `mod` именно пришедшего словаря), легаси-`dynLocConf` — batch-max в поле `dyn` каждого языка пачки; на провод уходит минимум ненулевых отметок.

**Смена языка.** `LangiPickerModal` (`src/front/basis/locale/LangiPickerModal.tsx`) пишет `currentLangiAtom`, сбрасывает `localeGroupsModifiedAtAtom` через `reset()` и перезагружает страницу; дальше сервер видит новый `visitInfo.langi` и присылает словари заново.

**Ограничитель версии.** `localeGroupMinVersions` (`src/back/apps/index/tsjrpc.base/lib/locale-version-blockers.ts`) задаёт пороги получения словарей по группам: `Base`/`Editor`/`Top`/`Dyn` — `1377`, `Remote` — `1381`. Порог сравнивается с `visitInfo.version` — версией клиента (`jversion.num`, которую фронт отправляет при подключении): клиент старее порога группы этот словарь не получает. `Base` проверяется в `requestFreshes`, `requestFreshLocales`, `requestFreshBaseLocalesFor` и `reqLocaleBaseConfig`; `Dyn` — в `requestFreshLocales` перед выдачей динамических словарей; `Editor` — в `requestFreshLocales` и `reqLocaleEditorConfig`; `Top` — в `requestFreshLocales` перед выдачей TOP-словаря; `Remote` — в `requestFreshRemoteLocales`. Отдельный порог единого пуша — `locConfLocaleMinVersion = 1382`: `locConf` уходит только клиентам с `visitInfo.version >= 1382` (текущий `num` в `src/shared/values/+version.json` — `1381`). Клиенты ниже порога продолжают получать легаси-пуши.

**Инициализация.** `src/front/app/app-initial-invokes.ts` вызывает `requestFreshLocales` после авторизации и на каждом открытии соединения; `src/front/app/AppComponent.tsx` перемонтирует дерево, когда приходит словарь без текстов (или в первые 20 секунд после старта).

## 11. Синтаксис текстов (stringTemplater)

Реализация: `src/shared/utils/stringTemplater/{index,concepts,const,model}.ts`.

- Плейсхолдеры: `$n`, `$c`, `$d` — одна буква, подставляется из объекта интерполяции.
- Конструкции в шаблоне: `IF`, `SWITCH`, `AND`, `OR`, `GENERATE`, функции (`dec`, `isGT` …). Сериализованно это имя плюс группы в фигурных скобках, например `$dec{{$n}{й}{е}}`; в коде словаря такие строки почти всегда собираются типизированными хелперами:

```ts
`Некорректны${FUNCTION('dec')('$n', 'й', 'е')} аккорд${FUNCTION('dec')('$n', '', 'ы')}: $c`
`Н${IF('$v').THEN`е н`}апоминать мне`
```

- Разделитель аргументов — `}{`, закрытие — `}}`; литеральные фигурные скобки в тексте экранируются автоматически.
- Интерполяция проверяется типами: `StringTemplaterInterpolation<{ n: number }>` в модели словаря гарантирует набор и типы плейсхолдеров; при четырёх и более ключах проверяется только наличие каждого (факториальный перебор вариантов исчерпывает чекер).

## 12. Правила работы с ключами

1. Новый ключ добавляется **в конец** `const enum` со следующим по порядку числом; существующие значения не меняются и не переиспользуются.
2. Только `const enum`, никаких строковых литералов и обычных `enum`.
3. Плейсхолдеры — одна буква (`$n`, `$c`, `$t`), описательные локальные переменные маппятся на них в месте вызова.
4. Пустых значений (`''`) в словарях быть не должно. Ненужный текст помечается `@deprecated <версия>` в словаре, где версия — `num` из `src/shared/values/+version.json`.
5. Одинаковые во всех языках тексты дублируются как есть — выдумывать переводы не нужно.
6. Перед добавлением ключа ищутся существующие: переиспользование предпочтительнее.
7. `IF`/`THEN`/`ELSE` не должны иметь пустой ветки — общая часть выносится наружу, булево значение инвертируется в месте вызова.
8. Сокращать слова в `FUNCTION('dec')` можно, когда общая часть ≈50 % и больше; иначе слова пишутся целиком.
9. `localeGroupMinVersions[LocaleGroupKey.Editor]`/`[LocaleGroupKey.Base]` не поднимаются. Изменения текстов доезжают за счёт `fileModifiedAt`, а не версии.
10. Группировка: новые ключи в словарях ставятся рядом со смысловыми соседями, но в enum — строго в конец.
11. Терминология: `coms`, не `songs`; в интерфейсе для людей показывается `fio | nick | email | login`, а не сырой логин.
12. Серверные ошибки бросаются строкой: `throw backLocaleError(BackLocaleKey.X, { n })`.

## 13. Расхождения с ожиданиями (проверено по коду)

1. **`reqLocale*` — легаси и не вызываются фронтом.** `reqLocaleBaseConfig` / `reqLocaleEditorConfig` / `reqLocaleDynConfig` помечены `@deprecated` и оставлены для клиентов с `visitInfo.version < 1382`; актуальная доставка идёт через `requestFreshLocales` → единый `locConf` (а для старых клиентов — через прежние `baseLocConf`/`editorLocConf`/`topLocConf`/`dynLocConf`). Клиентских вызовов у `reqLocale*` нет.
2. **OTP-письмо локализовано частично.** Тема (`OtpEmailSubject`), хвост об истечении кода (`OtpEmailExpireTail`) и push (`OtpPushTitle`) — на языке пользователя; основной текст — случайная русская фраза из `src/back/apps/index/tsjrpc.base/const/emailSentOTPLetters.ts`.
3. **Тело письма `Changes` не локализовано.** `langi` влияет только на тему письма; HTML собирается call-site и на практике русский, как и тексты Telegram-бота.
4. **`EditorLocaleKey` не содержит `Langi`.** Язык редакторского словаря определяется только по базовому (`BaseLocaleKey.Langi`), отдельного поля нет.
5. **У `BackLocaleKey` нет служебных полей.** Нумерация начинается сразу с текстов, поэтому индексы ошибок и `Langi` не связаны.
6. **Заголовок загрузки локалей захардкожен.** `langCodeLoadingTitleDict` в `src/shared/const/+locale/index.ts` содержит четыре строки прямо в коде (используется в `AppComponent.tsx`) — единственное место интерфейса с инлайновыми переводами.
7. **`@deprecated`-записей в словарях сейчас нет.** Правило действует, но фактических помеченных ключей в `src/back/locales/**` не осталось.
8. **`LocaleVersion`/`Version` в словарях не влияют на доставку.** Ограничитель — версия клиента, а свежесть определяется `fileModifiedAt`. У клиентов с версией `>= 1382` каждый словарь приходит отдельным `locConf` со своим точным mtime; у старых клиентов динамические словари по-прежнему идут пачкой с одним общим `maxMod` (приближение сохраняется только для них).

## 14. Шпаргалка «что править»

| Задача                         | Файлы                                                                                                                                                 |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Текст интерфейса               | `src/shared/model/+locale/_BaseLocaleKey.ts`, `src/back/locales/base/*.ts`, `src/shared/model/+locale/base.ts`                                        |
| Текст редактора/дашборда       | `src/shared/model/+locale/_EditorLocaleKey.ts`, `src/back/locales/editor/*.ts`, `src/shared/model/+locale/editor.ts`                                  |
| Названия блоков, книг, языков  | `src/shared/model/+locale/_DynLocaleKey.ts`, `src/back/locales/dynamic/*.ts`, `src/shared/model/+locale/dynamic.ts`                                   |
| Серверная ошибка, push, письмо | `src/shared/model/+locale/_BackLocaleKey.ts`, `src/back/locales/back/*.ts`                                                                            |
| Показ ошибки в дашборде        | `src/back/dash/messageLocalization.ts`, `src/front/basis/locale/backLocaleError.ts`, `src/front/apps/+index/03-pages/VisitsDashboardPage/ui/Page.tsx` |
| Доставка словарей              | `src/back/apps/index/tsjrpc.base/lib/requestFreshLocales.ts`, `src/back/locales/file-storages.ts`, `src/front/basis/state/locale.ts`                  |
| Выбор языка пользователем      | `src/front/basis/locale/index.ts`, `src/front/basis/locale/LangiPickerModal.tsx`                                                                      |
