# README.jesmyl.md

Project-specific instructions for the jesmyl repo — read together with the universal `AGENTS.md` and every other `README.*.md` file of this project.

## Feature docs

- This repo keeps per-feature docs named `README.<feature>.md` (e.g. `README.broadcast-remote-control.md`).
- When working on a feature, ALWAYS pay attention to the `README.<feature>.md` whose `<feature>` matches the feature you are working on, and follow the rules recorded there.
- When a task clarifies or changes a feature's behavior, persist those clarifications into that feature's README.
- Never record removed UI texts or deprecated locale keys in feature READMEs (e.g. "key X is `@deprecated N`") — such bookkeeping lives only in the locale files themselves.
- Feature READMEs (`README.<feature>.md`) must be written in Russian.

## Commands

- `npm run start` — vite dev server, port **3627**, mode `test` (hosted with `--host`)
- `npm run lint` — `tsc --noEmit` + `eslint . --fix` (this IS the typecheck; there is no separate typecheck script)
- `npm run test` / `npm run test:watch` — vitest (jsdom, globals on; excludes `src/electron-app/**`)
- `npm run build` — outputs to **`build/`**, not `dist/`. `console.log` calls are stripped in builds (`esbuild.pure`).
- Deploy pipeline runs `lint → test → build` in that order (see `do/deploy-the-code.ts`); do the same before committing.

## Structure

- Single npm root, three targets:
  - **Frontend PWA**: `src/front/` — React 19 + TanStack Router + vite-plugin-pwa. Routes live in `src/front/routes/tree/`; the route tree `src/front/routes/routeTree.gen.ts` is **generated** — never edit `*.gen.ts` files (also `src/regexpert.gen/`, `src/attr-styler.gen/`). The contents of `src/regexpert.gen/` must not be modified manually — they regenerate automatically (e.g. on `vitest` runs), so just leave the generated output in place and never hand-edit it.
  - **Backend**: `src/back/` — Node/express (`back.index.ts`), runs from a compiled `back.index.cjs` built by `do/build-back-index.ts`; `start-local-back.ts` builds + runs it. In production it runs as systemd service `jesmyl_soki` (scripts `relog`/`re-start`/`re-status` in `src/back/package.json`). `src/back/**` contains live runtime data under `+case/` dirs (users, storages, configs as JSON) — these are data, not code; some are imported directly (e.g. `back/apps/index/+case/userRoles.json`).
  - **Electron app**: `src/electron-app/` has its **own package.json** and lockfile; use the `el-*` scripts from the root (`el-compile`, `el-test`, `el-build`, `el-deploy`), not plain npm there.
- Never change the database structure on your own initiative — before ANY structure change (Drizzle schema/migrations, or the shape/keys of stored runtime data JSON files like `src/back/apps/cm/coms/+case/*.json`), write exactly what will be changed and ask the developer for permission; proceed only after explicit approval. (Никогда не меняй структуру базы данных по своей инициативе — перед ЛЮБЫМ изменением структуры (Drizzle-схема/миграции или форма/ключи хранящихся runtime-JSON файлов данных вроде `src/back/apps/cm/coms/+case/*.json`) напиши, что именно будет изменено, и спроси разрешение у разработчика; действовать только после явного одобрения.)

## Config & env (not .env-based)

- Backend config comes from JSON: `src/back/.env.json` (local), `.env.server.json` (server), merged with `host-config.json`. Target host is selected via `freshHostConfig.ts` / `host-configs/*.json` (jesmyl.ru, we-in.ru). Root `.env*` files are for other tooling.
- Drizzle: schema `src/back/drizzle.schema.ts`, migrations output `drizzle.migrations/` (also mirrored inside `src/back/`); Postgres via `src/back/docker-compose.yml`. Many back files have compiled `.cjs` twins — edit the `.ts` source, not the `.cjs`.
- Path aliases (tsconfig `paths`, baseUrl `src`) — use them, they differ per feature-slice layer: `#shared/* #features/* #widgets/* #basis/* #routes/*`, app slices `$cm $cm+editor $bible $q $tuner $index $storages $gamer $freeshow` each with FSD layers `app/processes/pages/widgets/features/entities/shared`, plus `x/*`, `shared/*`, `front/*`, `back/*`, `bibles/*`.

## Routes

- Route placement applies to ALL route areas, not just `!other/$appName`: every page must live in the proper area of `src/front/routes/tree/` matching its app/feature slice — never create root-level routes for pages belonging to a specific area, e.g. `/schedule-users/1704636528751` goes under `src/front/routes/tree/!other.$appName/...` (substitute the correct area for each case).
- When a task requires creating a new section/page, ALWAYS ask the developer first what route (path) should be used for that new section — never choose the route yourself. (Когда задача требует создать новый раздел/страницу — всегда сначала спроси у разработчика, какой путь (route) сделать к этому разделу.)

## TSJRPC versioning

- TSJRPC method versioning: a method gets a `_1`/`_2`/`_3`... postfix ONLY when its request or response data type changed (breaking change). A brand-new method (e.g. `getDashReportRecipients`) must NOT have a `_1` postfix.

## OpenCode house rules

- `.opencode/opencode.jsonc` sets `instructions: .opencode/tools/philosophy.md` — before writing code you MUST load the matching skill: `frontend-philosophy` for UI work, `code-philosophy` for logic/backend. See `.opencode/README.md` for agent/profile details.

## Code writing rules

- When developing UI, always orient FIRST of all on the target devices — mobile phones (iPhone) with narrow screens — so design for responsiveness/adaptive layout first. (При разработке UI в первую очередь ориентируемся на то, что целевые устройства — мобильные телефоны (iPhone), они узкие, поэтому ориентируемся на адаптивность.)
- Write optimal code: reuse what already exists — search hard for an existing implementation (`shared/`, utils) before writing a new one.
- Prefer built-ins over hand-rolled code — before writing a helper, check for a native one (`Array.isArray`, `Object.hasOwn`, `structuredClone`, `at`, `flat`, etc.) and only then for an existing util in `shared/utils`.
- Whenever data is transmitted for humans to read (e-mails, digests, notifications, admin UIs), never show raw logins/ids — display a person's readable identity choosing the first non-empty value in the priority order: fio | nick | email | login.
- Never hand-write the fio | nick | email | login identity cascade (neither with `||` nor `??`) — always reuse `takeUserAuthName` from `src/shared/utils/user.utils.ts` when determining a username/readable identity.
- Never mask or replace e-mail addresses (no `***`) in push texts or dash messages — the readable identity rule applies and the e-mail is shown as-is; masking e-mails is not needed.
- Keep code local and minimal — the final bundle should contain as few characters as possible.
- Everything that ends up in the frontend bundle must be as small as possible — this is the core philosophy.
- Class fields that are not part of the public API must be `private`/`protected` — never expose a field that only the class itself reads or writes.
- State/identifier values should be numbers, not strings — use enums instead of string literals for state identifiers (e.g. `montserrat = 'montserrat'` is bad practice).
- Dates must be stored and passed to the frontend as numbers (timestamps), never as pre-formatted date strings — patterns like `const date = new Date(Date.now() + 3 * howMillisecondsInHour).toISOString().slice(0, 10);` (cutting an ISO string down to a date-only string) are bad practice.
- Encode string unions like `'prev' | 'next'` used as identifiers/state into numeric `const enum` instead of string literal unions.
- Use only `const enum`, never plain `enum`.
- Performance: hoist regexps out of functions (build once via `lazyInit`), build char-class regexps from object keys (`objectKeys(dict).join('')`), and prefer a single `.replace` pass with a replacer dict over chained `.replace` calls.
- Never wrap a single static regexp in `lazyInit(() => makeRegExp('...'))` — a module-scope `makeRegExp('...')` is already built once at load; keep `lazyInit` only where deferred building is genuinely required (e.g. regexps composed from object keys at runtime).
- makeRegExp already caches all regexps — never hoist a static makeRegExp(...) call into a named module-scope constant; call makeRegExp inline where needed.
- Reference example: `escapeHtmlLazy` in `src/shared/utils/string.utils.ts`.
- Never write redundant null-coalescing like `rows[0]?.mod ?? null` — `null` and `undefined` are treated as the same thing; use the `nil` type everywhere instead of `null | undefined`.
- If a type can be `nil`, its default value should be `null` (not `undefined`); prefer `null` over `undefined` wherever possible.
- Export types/interfaces ONLY from model files (`model.ts` / `*.model.ts`); component/UI files export only their components — except style/UI constants (e.g. `shadowStyle`), which never go into model files but into a `const.ts` file next to the component (or stay in the component file when unshared); model files export only data-model types/interfaces — runtime consts are never exported from them.
- Если одна и та же модель (DTO) используется больше чем в одном месте — сигнатуры tsjrpc-методов, аннотации параметров, типы атомов и т.п. — выноси её в именованный type в model-файле (`*.model.ts`) и переиспользуй этот тип ВЕЗДЕ; дублировать одну и ту же модель инлайном в разных местах запрещено.
- Never export runtime code (`const`/`function`/`let`/classes) and TS-code (`type`/`interface`/`enum`) from one and the same file — code and TS-code must be exported from different files, distributed per the FSD methodology. (Никогда не экспортируй рантайм-код (`const`/`function`/`let`/классы) и TS-код (`type`/`interface`/`enum`) из одного и того же файла — код и TS-код должны экспортироваться из разных файлов, распределённых по FSD-методологии.)
- All files that export types/interfaces must be named `*.model.ts`; `const enum`s must be exported from files named `*.enum.ts`; files with runtime code need no postfix (all enums are always `const enum` — see the dedicated rule above). (Все файлы, из которых экспортируются типы/интерфейсы, должны называться `*.model.ts`; `const enum`-ы должны экспортироваться из файлов вида `*.enum.ts`; файлам с рантайм-кодом приставка не нужна — все enum-ы всегда только `const enum`.)
- Re-export barrels (`index.ts`) MAY re-export both code and types from one file — the prohibition applies only to the file where the code/types are declared. (Re-export бочки (`index.ts`) МОГУТ реэкспортировать и код, и типы из одного файла — запрет касается только файла, где код/типы объявлены.)
- If anything conflicts with these code/TS-code split rules, these split rules take precedence. (Если что-то конфликтует с этими правилами разделения код/TS-код, приоритет имеют именно эти правила.)
- Helper/utility code must be exported from `*.utils.ts` files (plural postfix, matching the existing codebase convention like `string.utils.ts`). (Вспомогательный код надо экспортировать из файлов `*.utils.ts` (множественная приставка, соответствует существующей конвенции кодовой базы вроде `string.utils.ts`).)
- From `*.tsx` files only JSX functions (components) may be exported. (Из `*.tsx`-файлов можно экспортировать только JSX-функции (компоненты).)
- `*.tsjrpc.model.ts` files declare only RPC method signatures — never export extra types/interfaces there (e.g. `export interface CmEditorSmartSearchFilter`); inline simple shapes into the signatures or put such types in other model files (`model.ts`).
- Keep code maximally laconic: prefer compact literals (e.g. space-separated extension lists keyed by prefix) converted at runtime via `lazyInit`, over verbose hand-written dicts.
- Reuse existing object utils instead of `Object.entries(...).map(...)` — e.g. `mapObjectEntries` from `shared/utils/object.utils`.
- Instead of composing item lists with fields like `{ id, title }` and then iterating them via switch/case or if/else by id, create a dict keyed by the primary key (id): `{ [Id]: { action } }`; the title is added at the place of use via a map over `objectEntries` based on the object key; the action owns that item's functionality; split functionality into separate files within the 50-line limit. (Вместо составления списков пунктов с полями вида { id, title } с последующим перебором через switch/case или if/else по id — создавай dict по primary-key (id): {[Id]: {action}}; title добавляется в месте использования через map по objectEntries на основе ключа объекта; action отвечает за функционал пункта; функционал дели на отдельные файлы в пределах лимита 50 строк.)
- In JSX conditional rendering, avoid double negation (`!!cond && (<X/>)`): express a render-on-truthy condition as `!cond || (<X/>)` instead — when `cond` is truthy, `!cond` is `false` and the right side renders; when falsy, the expression short-circuits to `true`, which React renders as nothing. Same semantics, no `!!`.
- Icons: if a needed icon is missing from `knownStameskaIconNames`, just add it there rather than working around it.
- Never write `cursor: pointer;` in CSS/styles — use the `.pointer` utility class on the element instead.
- Never use raw `addEventListener`/`removeEventListener` — use the project's own `addEventListenerPipe` event/subscription system instead.
- Small styles — via Tailwind utility classes; complex `@keyframes` (e.g. `playingPulse`) — keep in `styled` from `@emotion/styled`, not in the global Tailwind entry.
- Decide between Tailwind classes and emotion `styled.*\`\``(or`css\`\``) by the FINAL production bundle size: prefer `styled.\*\`\``when its raw CSS is smaller than the Tailwind utilities that would be generated — e.g. complex computed arbitrary values like`[--size:min(calc(100vw/10),70px)]`, or many descendant-variant classes like `[&_.button]:…`, which each emit extra generated CSS.
- Never write blind type casts like `as CmAudioTail` (branded/type asserts on unverified data) — write proper types and parse/validate at the boundary so the casts become unnecessary.
- Never use `throw new Error('...')` — always throw the plain string: `throw '...'`. Catch-sites must treat thrown values as strings, not Error instances.
- In this project, the term `songs` is not used — the correct name is `coms` (short for "compositions"). Name variables, types, files and identifiers accordingly.
- Inside useLiveQuery the callback must contain no extra logic and must return raw Dexie values only (or undefined to skip querying when there is nothing to fetch); never wrap/transform results inside — do it outside via useMemo (e.g. new CmCat(icat)).
- NEVER modify, remove, or revert any code, files, or config beyond exactly what the user explicitly asked for. Only touch what the task requires. Before deleting or altering anything not directly requested, stop and ask the user. (Никогда не изменяй, не удаляй и не откатывай код/файлы/конфиги сверх того, что пользователь явно попросил.)
- No crutches: do not scan or regex-search formed/serialized text for magic markers (JSON fragments, placeholder bytes, separators) to recover structure. If data is structured, store, pass, and parse it as an explicit structure (typed fields/JSON envelope); if a format needs scanning to work, that is a signal to redesign the format, not to add another scanner.
- After modifying any file, format it with eslint-prettier (e.g. `npx eslint <file> --fix`) before finishing the task.
- When correcting song (com) texts in `src/back/apps/cm/coms/+case/`, first read the rules in `README.com-corrects.md`.
- Never write clever one-liner parsing tricks (e.g. `[...str.matchAll(regex)].at(-1)`, negative-lookahead chains) when a plain readable approach (`lastIndexOf`, `slice`, `parseInt`) solves it — prefer the simplest direct solution.
- Never write template boilerplate like "Комментарий (по-русски):" as a code-comment prefix. Code-block comments must be written directly in Russian, stating how the block works — no meta prefixes or labels.
- Never use raw HTML controls in JSX — always use the project's own components instead: `<input>` → `TextInput` (`#shared/ui/TextInput`); `<textarea>` → `TextInput` with `multiline`; `<select>` → `Dropdown` (`#shared/ui/dropdown`); `<input type=checkbox>` / radio → `IconCheckbox` (`#shared/ui/the-icon/IconCheckbox`, `isRadio`); buttons → `Button` / `TheButton` (`#shared/ui/TheButton`) / `TheIconButton` for icon-only buttons; `<input type=file>` → `FileInput` (`#shared/ui/FileInput`); `alert()` → `toast(...)` (sonner); `prompt()`/confirm dialogs → `Modal` / `ConfirmContent` / `usePrompt` from `#shared/ui/modal`.
- Raw HTML elements are acceptable ONLY inside the UI-kit components themselves (e.g. inside `TextInput`, `FileInput`, `DebouncedSearchInput`) and for hidden/native-typed inputs (file/color/range in configurators) — not in regular feature code.
- All enums whose values cross device boundaries (server / client / other-client), i.e. transmitted via HTTP/WebSocket, must have explicit concrete values assigned (not just enumerated keys) and doc comments (`/** ... */`) describing each value.
- Every `.ts`/`.tsx` file must be at most 50 lines — if it is larger, split the logic: for `.tsx` files break the component into small components per the FSD system; for lib-files the file must consist of functions and be exported via an `index.ts` from a file (folder) named after the functionality.
- Test files (`*.test.ts` / `*.test.tsx`) are exempt from the 50-line limit — they may be arbitrarily long. (Тестовые файлы (`*.test.ts` / `*.test.tsx`) не подпадают под лимит 50 строк — они могут быть сколь угодно длинными.)
- Item lists with actions: NEVER compose an array of items with precomputed fields (e.g. `{ id: BackLocaleKey.CmSmartSearchNoSecondTextSplit, title: translateBackTexts(visitInfo?.langi, BackLocaleKey.CmSmartSearchNoSecondTextSplit) }`) and then iterate over these items by id via `switch`/`case` or `if`/`else` — instead create a dict keyed by that id (`{ [BackLocaleKey.CmSmartSearchNoSecondTextSplit]: { action: () => void }, ... }`), where `action` is responsible for implementing the functionality that this item is responsible for; to get the `title`, at the place of use make a map over `objectEntries` of the dict (via `mapObjectEntries`) adding the `title` based on the object key (e.g. `translateBackTexts(visitInfo?.langi, key)`); and the functionality must be split into separate files so the per-file line limit is not exceeded. (Пункты с действиями: никогда не составляй массив пунктов с заранее посчитанными полями (вида `{ id: ..., title: translateBackTexts(...) }`) с последующим перебором по id через `switch`/`case` или `if`/`else` — вместо этого создавай словарь по этому id (`{ [BackLocaleKey...]: { action: () => void }, ... }`), где `action` отвечает за реализацию функционала, за который отвечает этот пункт; для получения `title` в месте использования делай map по `objectEntries` (через `mapObjectEntries`), добавляя `title` на основе ключа объекта (например, `translateBackTexts(visitInfo?.langi, key)`); а функционал надо разделять на отдельные файлы, чтобы не превышать лимит строк на файл.)

## Access-gated components (lazy + preload)

1. Every access-gated component (useIsTopUser / useCheckUserAccessRightsInScope) MUST be lazy (dynamic import, reference ssh.tsx) and registered in the app-start rights-gated preload in app-initial-invokes.ts — preloaded only for rights-holders, with atom subscription for late rights. (Каждый компонент за правами (useIsTopUser / useCheckUserAccessRightsInScope) обязан быть ленивым (динамический импорт, референс ssh.tsx) и зарегистрированным в прогрузке на старте в app-initial-invokes.ts — прогрузка только для holders прав, с подпиской на атом прав для прав, пришедших позже.)
2. Gated chunks must be SW-cacheable: prefix in vite.config.ts, cache lib like sshPageCache.ts, handler in sw.ts, postMessage on rights match. (Чанки за правами должны кэшироваться service worker'ом: префикс в vite.config.ts, кэш-либа по образцу sshPageCache.ts, обработчик в sw.ts, postMessage при наличии прав.)
3. New gated components follow the same recipe in the same change. (Новые компоненты за правами делаются по той же схеме в том же изменении.)
4. Exception: small gated widgets inside already-gated slices stay as-is. (Исключение: мелкие виджеты за правами внутри уже закрытых слайсов остаются как есть.)

## Communications

- All communications between app parts must happen via tsjrpc exchange over the appropriate transport; plain HTTP requests (frontend `fetch`/`axios`, express routes serving app APIs) must not be used — expose a tsjrpc method and call it through the tsjrpc client instead.

## Locale rules

- Locale strings: always write user-facing text translations via `translateBase` / `translateDynamic` — never inline raw text.
- Any text that clarifies or is shown to the user on the front (hints, labels, messages, confirmations, etc.) MUST be stored in ALL current locales — add the translation to every locale dictionary, never leave one locale missing.
- Do not add translations for a new locale key if the text is identical in all languages — just keep the single same value in each locale file (no need to invent per-language variants).
- Do not add new locale texts when existing keys can be reused — search the existing BaseLocaleKey entries first and only add a new key if no existing text fits.
- In translated text/locale keys, name interpolation placeholders with single letters — e.g. `$d`/`$t`/`$f` instead of `$track`/`$total`/`$free` — and map descriptive local variables to them at the call site (e.g. `Удалено: $d МБ. Занято: $t МБ. Свободно: $f МБ.`).
- In conditional locale texts, maximally contract `IF(...).THEN\`...\`.ELSE\`...\` templates — move the shared part out of the branches and keep only the differing prefix/suffix inside them (e.g. `Уведомления в приложении: ${IF('$v').THEN\`в\`.ELSE\`от\`}ключены`, `App notifications: ${IF('$v').THEN\`en\`.ELSE\`dis\`}abled`).

### Locale / locale-key work

- Locale keys (`EditorLocaleKey`/`DynLocaleKey`/`BaseLocaleKey`): only ADD new numeric keys. Group new keys next to related existing entries ONLY in the dictionaries (`localeEditorRu`/`localeEditorEn`/... and `src/back/locales/base/{ru,en,kz,ua}.ts`), never in the `const enum`s: enum keys always go strictly in sequential order, so a new key is appended at the END with the next sequential value (never a big value between small ones).
- Версия (`localeGroupMinVersions[LocaleGroupKey.Editor]`/`[LocaleGroupKey.Base]` в `src/back/apps/index/tsjrpc.base/lib/locale-version-blockers.ts`) поднимается ТОЛЬКО при сдвиге индексов в locale-`const enum`s: когда существующие ключи перенумеровываются или новый ключ вставляется между существующими, из-за чего числовые значения меняют смысл. Простое добавление новых ключей В КОНЕЦ enum подъёма версии НЕ требует — о подъёме в этом случае не спрашивай.
- Write `@deprecated #version` markers ONLY above `const enum` keys (`BaseLocaleKey`/`EditorLocaleKey`/`DynLocaleKey` etc.) — never above dictionary text entries in the locale files.
- When cleaning locales: remove every key that is not referenced anywhere in the code and every `@deprecated #version` entry; never give a locale entry an empty string value `''` (mark unused entries `@deprecated #version` instead).
- Renumber locale `const enum`s (`BaseLocaleKey`/`EditorLocaleKey`/`DynLocaleKey`) sequentially from 0 with no gaps; never rename enum keys, only change their values; never touch `[BaseLocaleKey.Langi]: Langi.Ru` or `[BaseLocaleKey.LocaleVersion]: 0`.
- `BackLocaleKey` keys (the back-only locale enum) and their entries in `src/back/locales/back/{ru,en,kz,ua}.ts` may be removed IMMEDIATELY as soon as they become unused — no `@deprecated` marker, no waiting for a cleanup command; the client-delivered locale enums (`BaseLocaleKey`/`EditorLocaleKey`/`DynLocaleKey`/`TopKey`) keep the existing `@deprecated #version` flow. (Ключи `BackLocaleKey` — единственный бэкендовый enum локалей — и их записи в `src/back/locales/back/{ru,en,kz,ua}.ts` можно удалять СРАЗУ, как только они стали неиспользуемыми — без маркера `@deprecated` и без ожидания команды чистки; доставляемые клиенту enum-ы локалей (`BaseLocaleKey`/`EditorLocaleKey`/`DynLocaleKey`/`TopKey`) сохраняют существующий поток `@deprecated #version`.)
- Group same-meaning texts together, separated from other groups by a blank line.
- Prefer toggle texts (`IF`/`THEN`/`ELSE`) for interchangeable texts that differ in a small part; prefer the INVERTED form — the negative/exceptional fragment sits inside `.THEN` and the call site passes the NEGATED boolean (e.g. `${IF('$v').THEN\`не\`}видимой?` → «видимой?» (`$v` falsy) / «невидимой?» (`$v`truthy = «make invisible»)), rather than keeping a positive-valued prop in`.ELSE`. A locale `IF`toggle MAY OMIT the branch that would be empty — write only`.THEN`or only`.ELSE`, and the omitted branch is simply empty automatically, with no need to move the shared prefix/suffix outside the `IF`(e.g.`URL-адрес${IF('$v').THEN':'}` → «URL-адрес» / «URL-адрес:»).
- Locale boolean interpolation values are typed `boolean | Bool` — call sites pass raw boolean expressions directly; never write `cond ? Bool.True : Bool.False` conversions for locale interpolations.
- Where possible, locale interpolation types and values use the `Bool.True`/`Bool.False` constants instead of plain `boolean`: static call sites pass `Bool.True`/`Bool.False` directly, dynamic boolean expressions still pass raw booleans, and the prohibition of `cond ? Bool.True : Bool.False` conversions stays in force.
- Спрашивай у пользователя о подъёме `localeGroupMinVersions[LocaleGroupKey.Editor]`/`[LocaleGroupKey.Base]` в `src/back/apps/index/tsjrpc.base/lib/locale-version-blockers.ts` ТОЛЬКО при сдвиге индексов в locale-`const enum`s (см. правило выше); при простом добавлении новых ключей в конец enum не спрашивай — и никогда не поднимай версию по своей инициативе.
- Contract words in `FUNCTION('dec')`/plural and `IF` constructions when the shared part is ~50% or more of the words; below that keep full words (e.g. `видим`/`невидим`, `song`/`songs` → `song${...'', 's'}` are contractible; do not contract pairs with less than half shared).
- Locale entries must NEVER be given an empty string value `''` (e.g. `[BaseLocaleKey.CmComReplaceConfirm]: '',` is forbidden): for any locale key whose text is no longer needed (unused/unreferenced), instead mark the entry as `@deprecated #version`, where `#version` is the current `num` value read from `src/shared/values/+version.json` (e.g. `@deprecated 12`).

#### TopKey (TOP-only dictionary)

- `TopKey` is a separate `const enum` (`src/shared/model/+locale/_TopLocaleKey.ts`) with its own type file `top.ts`, dictionaries `src/back/locales/top/{ru,en,kz,ua}.ts`, and the `translateTop` provider (`src/shared/utils/locale/top.ts`, registered in `src/front/basis/locale/index.ts`); the front stores it in `takeTopLanguageAtom` (`src/front/basis/state/locale.ts`, tier key `'T'`).
- `TopKey` holds the texts of TOP-rule sections and any text that must not ship to regular users (e.g. the whole SSH feature); it is delivered ONLY to TOP-role users — via `locConf` with `key: LocaleGroupKey.Top` inside `requestFreshLocales` (the legacy `topLocConf` push only for clients below version 1382), gated by `throwIfNotTopUser` — never reuse the scope-based editor access check for it.
- All the locale rules above apply to `TopKey` the same way: append new keys at the END with RU doc comments in the enum file only, fill all four dictionaries, never leave empty values, keep sequential numbering, keep doc comments only in the enum key files.
- `BaseLocaleKey` must never contain texts belonging to TOP-only features (SSH, role management); texts of surfaces visible to regular users — including the console settings entry and dashboard extras (`IndexConsole`, `OtherFooterIconTitle`, `DownFilesRemoveAllButton`, `DownFilesRemoveConfirm`, `DownFilesRemoved`) — belong to `BaseLocaleKey` even when rendered inside TOP-only pages.
- Versions: `localeGroupMinVersions[LocaleGroupKey.Base]` AND `[LocaleGroupKey.Top]` (`src/back/apps/index/tsjrpc.base/lib/locale-version-blockers.ts`) are bumped (`num` from `src/shared/values/+version.json` plus 1) when `BaseLocaleKey` indices shift; `TopKey` has no i18next namespace entry (like the editor dictionary).

#### Locale key hierarchy

- Before adding a NEW locale key anywhere, first search the EXISTING enums lower in the hierarchy — `BaseLocaleKey` first (the public dictionary), then `EditorLocaleKey` — and REUSE a fitting key via `translateBase`/`translateEditor` instead of recreating it in a higher-level enum: a generic **Сохранить** / **'Save'** button label must reuse the `BaseLocaleKey` entry if present and must never be duplicated into `TopKey`.
- Lookup order for any new text is `BaseLocaleKey` → `EditorLocaleKey` → `TopKey`; a new key is added only when no lower enum fits, and only into the enum matching its scope: _generic texts go to `BaseLocaleKey`, cm-editor texts to `EditorLocaleKey`, TOP-only texts to `TopKey`_.

#### CheckKey (служебный ключ целостности)

- Член `CheckKey` в каждом фронтовом locale-`const enum` (`BaseLocaleKey`, `EditorLocaleKey`, `DynLocaleKey`, `TopKey`, `RemoteLocaleKey` и ЛЮБОМ новом фронтовом locale-enum в будущем) обязан быть самым последним членом и иметь ЦЕЛОЕ значение, равное значению последнего текстового ключа + 1 — последовательная нумерация СОХРАНЯЕТСЯ, исключения из неё нет. Doc-комментарий над ним: `/** Служебный ключ сверки целостности словаря. */`. Пример: в `BaseLocaleKey` последний текстовый ключ `CmComListEmpty = 806`, значит `CheckKey = 807`.
- В записях словарей по этому ключу лежит захардкоженный числовой sentinel `[X.CheckKey]: 3.16,` (без комментариев — комментарии в словарях запрещены). Головки типов (`base.ts` / `editor.ts` / `top.ts` / `dynamic.ts` + тип remote-словаря) объявляют поле `[X.CheckKey]: number;`.
- Фронт при каждой проверке сверяет пришедшее `dict[X.CheckKey]` именно с захардкоженным `3.16`; несовпадение (включая случай, когда на месте слота оказался текст или `undefined` из-за расхождения наборов ключей бэкенда/фронта) → словарь НЕ применяется, пишется `console.error`, отметка группы не обновляется.
- Проверка выполняется при каждом ПРИХОДЕ словарей: обработчик `locConf` в `tsjrpc.shares.tsx` (по каждой группе), легаси-обработчики `baseLocConf`/`editorLocConf`/`topLocConf`/`dynLocConf` и каждый словарь dyn-пачки, плюс пути пульта `remote-locale.ts` и место применения словаря `RemoteLocaleKey`. Гидрация кэша НЕ проверяется.
- `BackLocaleKey` (только бэкендовые тексты, клиенту не доставляются) CheckKey НЕ имеет.
- Дописывание CheckKey в КОНЕЦ enum не требует подъёма `localeGroupMinVersions[LocaleGroupKey.Editor]`/`[LocaleGroupKey.Base]`/`[LocaleGroupKey.Top]`.

#### Доставка словарей (locConf)

- All front locale dictionaries are delivered by the unified `locConf` push with payload `{ key: LocaleGroupKey, value, mod: number, langi: Langi }`; запрос без пропа `mods` (старые клиенты) не получает никаких словарей вовсе.
- `LocaleGroupKey` is a dedicated `const enum` in `src/shared/model/+locale/_LocaleGroupKey.ts` (`Base`/`Editor`/`Top`/`Dyn`/`Remote`; its values are deliberately random two-digit numbers, so never rely on their order), and each key's `value` type is the discriminated union `LocConfArgs` in `src/shared/model/+locale/locConf.model.ts` (`base → LocaleBase<Langi>`, `editor → LocaleCmEditor`, `top → LocaleTop<Langi>`, `dyn → LocaleDynamic<Langi>`, `remote → LocaleRemote`).
- One push per dictionary: `mod` is the mtime of exactly that dictionary and `langi` is its language. Каждый динамический словарь доставляется со своим собственным точным mtime — пачка `{ dyns, mod }` с общим `maxMod` удалена вместе с легаси-пушами.
- The client `locConf` handler in `src/front/apps/+index/07-shared/tsjrpc/tsjrpc.shares.tsx` switches by `key`; for `Base`/`Editor`/`Top` the dictionary is skipped when its `langi` differs from `currentLangiAtom` (a stale in-flight dictionary of the old language must not overwrite the fresh one), and integrity is checked per group with the corresponding `CheckKey`.
- The remote-screen leg server → 3kran-app also uses `locConf`: `requestFreshRemoteLocales` accepts the WHOLE `{ modByLangi }` map of the client's per-language mods and pushes every stale remote dictionary with `key: LocaleGroupKey.Remote`. The 3kran-app → pult-app leg is UNCHANGED: `remote-broadcast.relay.ts` still uses the legacy `requestFreshRemoteLocales` request/response shape (`{ langi, mod }` → `{ texts, mod }`), and `applyRemoteLocaleDict`/`applyBaseLocaleDict` on the receiving side are untouched.

#### Свежесть локалей по группам

- Отметка свежести хранится в одном атоме `localeGroupsModifiedAtAtom` (`src/front/basis/state/locale.ts`) формы `{ base: number; editor: number; top: number; dyn: Record<Langi, number> }` (нули как начальное значение); atomaric-ключ — `app:localeGroupsModifiedAt`. Поля `remote` в нём нет — отметки remote-словарей живут в `remoteLocaleAtom.modByLangi`.
- Обработчик `locConf` пишет СВОЁ поле через `Math.max` по ключу группы (`Base` → `base`, `Editor` → `editor`, `Top` → `top`); для `Dyn` в `dyn[langi]` идёт `mod` именно пришедшего словаря. Легаси-обработчики ведут себя как раньше, а `dynLocConf` применяет batch-`maxMod` к полю `dyn` каждого языка из пачки — это приближение (один mod на все словари пачки) осталось только для старых бэкендов.
- `requestFreshLocales` с фронта шлёт ВЕСЬ объект отметок из `localeGroupsModifiedAtAtom` (`app:localeGroupsModifiedAt`) под пропсом `mods` (тип `LocaleGroupsModifiedAt` из `src/shared/model/+locale/locConf.model.ts`, все поля опциональны); бэк сопоставляет каждый timestamp с соответствующим серверным mtime (base/editor/top — со своими полями объекта, dyn — с mtime каждого языка) и пушит только те словари, чей серверный mtime новее. Отсутствующие поля и отметки считаются 0 (полный перезапрос = пустой объект `{}`). Запрос без пропа `mods` (старые клиенты) не получает НИЧЕГО. Версия метода НЕ поднимается (без `_1`-постфикса) — явное решение разработчика, несмотря на общее правило версионирования TSJRPC. Нулевые (недоставленные) отметки покрываются существующим fallback: пустой словарь → `requestFullLocales()`, который шлёт пустой `{}`.
- Пульт: `remote-locale.ts` обновляет только поле `base`; `remote-broadcast.relay.ts` отправляет пультам `baseMod` из поля `base` и остаётся без изменений (легаси-форма запроса/ответа `{ langi, mod }` → `{ texts, mod }`); `LangiPickerModal` сбрасывает атом через `reset()`.
- Ключ хранилища переименован с `app:localesModifiedAt` на `app:localeGroupsModifiedAt` НАМЕРЕННО: atomaric применяет `map` только к set, а значение из `localStorage` загружает напрямую, поэтому старое числовое значение попало бы в объектный атом и сломало его (`NaN`). Старый ключ в `localStorage` специально НЕ вычищается — никакой миграционный код не нужен.

### Locale key comments

- Doc comments belong ONLY above keys in the `const enum` key files: `_BaseLocaleKey.ts`, `_EditorLocaleKey.ts`, `_DynLocaleKey.ts`, `_BackLocaleKey.ts` in `src/shared/model/+locale/` (e.g. above `NewVersionAvailable = 812,`). Above EVERY such key entry there MUST be a doc comment `/** русский текст */` containing the RUSSIAN translation of that key's text (taken from the ru dictionary, e.g. `src/back/locales/base/ru.ts`). Keys marked `@deprecated` are exempt — no comment above them. Комментарий обязан ВСЕГДА совпадать с текущим русским текстом ключа: при смене ru-текста он правится в том же изменении, причём это касается КАЖДОГО ключа всех locale-`const enum` (`BackLocaleKey`, `BaseLocaleKey`, `EditorLocaleKey`, `TopKey`/`_TopLocaleKey.ts` и любых других файлов ключей локалей).
- Добавление и синхронизацию таких doc-comments агент выполняет САМОСТОЯТЕЛЬНО, без запроса одобрения разработчика — явное исключение из правила согласования.
- NEVER add these doc comments to the type dictionary files (`src/shared/model/+locale/base.ts`, `editor.ts`, `dynamic.ts` — the `LocaleBase`/`LocaleCmEditor`/`LocaleDynamic` types) and NEVER to the locale dictionaries (`src/back/locales/**` and any other `*.ts` translation files): comments there are prohibited, the enum key files are the single place for them.
- NEVER write inline comments (e.g. `// Трансфер: кнопка скачивания полученного файла.`) inside the locale dictionary files themselves (`ru.ts`, `en.ts`, etc. under `src/back/locales/**` and any other translation files) — such comments are unnecessary there and forbidden.
- ALL explanations for locale texts must be written only as doc comments (`/** ... */`) above the keys in the `const enum` key files (`_BaseLocaleKey.ts`, `_EditorLocaleKey.ts`, `_DynLocaleKey.ts`, `_BackLocaleKey.ts` in `src/shared/model/+locale/`).
- In documentation (docs), render the translations themselves in Russian in **bold** font, while all explanations/clarifications go in _italic_.

## Command aliases

- When the user writes "upor9do4i locales" (or "upor9do4i translates" / "упорядочи локали"): remove empty locales (keys whose translation is `''`) and any `@deprecated` keys (entries marked `@deprecated #version`) — but only keys that are not referenced anywhere in the code; group translations; renumber the `const enum BaseLocaleKey` entries sequentially from 0 to the last one; and in `indexTSJRPCBaseRequestFreshes` replace the literal `#` in `visitInfo.version < #` with the HARDCODED number read from `src/shared/values/+version.json` (`num` field) plus 1 (e.g. num=12 → `visitInfo.version < 13`).
