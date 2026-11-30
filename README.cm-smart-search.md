# README.cm-smart-search.md

Серверный умный поиск по базам комов в редакторе: список фильтров и селектор фильтра.
Читай этот файл перед изменением набора фильтров умного поиска или компонента `CmEditorSmartSearchFilterSelector`.

## Устройство

- `getSmartSearchFilters` возвращает список фильтров `{ id, title }`, `getSmartSearchComws_1` — комы под выбранный фильтр; оба метода живут в `src/back/apps/cm/editor.tsjrpc.base.ts`.
- `id` фильтра — ключ `BackLocaleKey`, а заголовок сервер переводит сам по языку посетителя (`translateBackTexts(visitInfo?.langi, ...)`); на фронт приходит готовый текст, собственных подписей фильтров фронт не хранит.
- Отбор всегда идёт по `comDB` только среди неудалённых комов (`isRemoved = false`) и возвращает `CmComWid[]` по возрастанию `w`.
- Три фильтра вынесены в `src/back/apps/cm/smart-search/*` (`takeChordsMismatchComws`, `takeIncorrectYoYeComws`, `takeNoAudioComws`; экспорт через `index.ts`), остальные шесть реализованы ветками `switch` прямо в `getSmartSearchComws_1`; неизвестный `filterId` бросает `BackLocaleKey.CmSmartSearchUnknownFilter` (**Неизвестный фильтр умного поиска**).
- Список фильтров фронт кеширует на сессию (`filtersCache` в `useCmEditorSmartSearchFilters`).
- Подробности по фильтрам, привязанным к своим фичам, — в `README.com-audio.md`, `README.cm-ord-visibility.md`, `README.cm-chords.md` и `README.cm-ee-rules.md`.

## Список фильтров

| `BackLocaleKey`                | Русский заголовок                                            |
| ------------------------------ | ------------------------------------------------------------ |
| `CmSmartSearchNoSecondTextSplit` | **Только с первой разбивкой текстов на слайды**              |
| `CmSmartSearchNoTextSplits`      | **Без разбивок текстов на слайды**                           |
| `CmSmartSearchIncorrectChords`   | **Некорректные аккорды**                                     |
| `CmSmartSearchTooFewSlides`      | **Мало слайдов на трек**                                     |
| `CmSmartSearchImpreciseMarkTimes` | **Неточное время временных меток для слайдов**               |
| `CmSmartSearchAnchorsAndAnchorPlus` | **Песни с якорями и якорь+**                              |
| `CmSmartSearchNoAudio`           | **Песни без аудио**                                          |
| `CmSmartSearchChordsMismatch`    | **Количество аккордов не равно аппликатуре**                 |
| `CmSmartSearchIncorrectYoYe`     | **Некорректные Ё-Е**                                         |

## Доступ

- `getSmartSearchComws_1` проверяет право чтения редактора той же схемой, что и `setChords`: `if (await throwIfNoUserScopeAccessRight(auth, 'cm', 'EDIT', 'R')) throw '';`.
- Список фильтров (`getSmartSearchFilters`) проверки прав не требует — фильтры нужны для отрисовки селектора.

## Селектор

- `CmEditorSmartSearchFilterSelector` (`src/front/apps/cm+editor/07-shared/ui/CmEditorSmartSearchFilterSelector.tsx`) — это `Dropdown` с placeholder `BaseLocaleKey.CmSmartSearch` (**Умный поиск**).
- Выбранный фильтр хранится в `smartSearchFilterIdAtom`, результат — в `smartSearchComwsAtom`.
- Умный поиск подключается списком комов (`CmComListSearchFilterInput`) только в режиме `SearchMode.Smart`; пока фильтр не выбран, список пуст.
- Ошибка RPC при отборе показывается тостом.

## Проверка

- [ ] Все девять фильтров отдают комы только среди `isRemoved = false`.
- [ ] Заголовки приходят с сервера уже переведёнными на язык посетителя.
