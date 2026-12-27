# README.cm-chord-images.md

Фича «Аппликатура аккордов» (`MenuComToolName.ChordImages`) приложения cm: инструмент поиска и списка аппликатур, генератор аккордовых грифов, дорожная карта дефолтных вариантов и карточка с тремя слайдами.
Читай этот файл перед изменением генерации аппликатур, `roadmap` и карточки аккорда.

## Поверхность

- Инструмент меню кома `MenuComToolName.ChordImages` («Аппликатура аккордов») — `CmComToolChordImages` (`src/front/apps/cm/06-entities/com-tool/ui/ChordImagesComTool.tsx`), открывается в `FullContent`.
- Внутри: кнопка поиска (`TheIconButton` с иконкой `SearchFocus`) с полем `TextInput` для имени аккорда — при валидном имени сразу показывается `CmChordCard`; ниже `CmChordCardImageList` — список аппликатур всех использованных аккордов текущего кома (`useCmComLastOpenComw`, `useCmCom`).
- Переключатель инструмента — `Dropdown` со значениями `ChordInstrument.Guitar` («Гитара», по умолчанию) и `ChordInstrument.Ukulele` («Укулеле»); выбранный инструмент передаётся и в карточку поиска, и в список кома.
- Валидация имени аккорда в пикере — только `parseChordName` в try/catch (`checkIsChordName`): при ошибке парсинга выводится `BaseLocaleKey.InvalidChordName` с нормализованным именем. Regexp-предфильтр `correctBemoleChords` убран; `correctBemoleChordRegsLazy` (`src/shared/utils/cm/com/const.ts`) не тронут — им пользуется `checkIsChordLine` в `src/shared/utils/cm/com/chordLine.utils.ts`.
- Пока пикер открыт, список аппликатур кома скрыт.

## Генерация

- Алгоритм лежит в папке `src/shared/utils/cm/com/chordTrack/` (вместо прежнего файла `chordTrack.ts`); путь импорта `shared/utils/cm/com/chordTrack` сохранён — реэкспорт через `index.ts`.
- `chordNameToTracks` / `findChordTracks` возвращает до 3 сгенерированных вариантов (для всех 339 аккордов пака — ровно 3) (`maxTracksCount = 3`), без дублей декодированных аппликатур.
- Словарь качеств аккордов расширен: `maj6/9`, `7sus2`, `sus7`, `m4`, `mmaj7`, `m7sus4`, `add59` и другие (`qualityIntervalsA.ts`, `qualityIntervalsB.ts`, `qualityIntervals.ts`); парсятся все 339 ключей `src/back/apps/cm/+case/chordTracks.json`.
- Новые качества словаря: `madd2`, `madd4`, `madd6`, `madd11`, `madd13`, `add6`, `6/9`, `m6/9`, `sus4/6`, `6sus4`, `13sus4`, `sus4add9`, `sus24`, `maj7sus4`, `maj9sus4`, `7add6`, `7no5`, `9no5`, `13no5`, `mmaj9`, `maj13`, `7#11`, `9#11`, `13#11`, `7b13`, `13b9`, `7#5#9`, `7alt`, `alt7`, `7#5b9`, `7#9b13`, `7b9b13`, `9b5`, `m9b5`, `maj7b5`, `maj9#11`, `maj7#11`, `m7b6`, `m9b6`, `mb6`; `qualityIntervals.ts`, `qualityIntervalsA.ts`–`qualityIntervalsE.ts` переименованы по содержимому: `qualityIntervalsAddSus.ts` (add/sus/no5), `qualityIntervalsAltered.ts` (альтерации), `qualityIntervalsJazzAliases.ts` (джазовые псевдонимы).
- 45 джазовых псевдонимов в словаре качеств: `M7`, `Maj7`, `ma7`, `Δ`, `Δ7`, `M9`, `Δ9`, `^9`, `Maj9`, `M13`, `Δ13`, `^13`, `Maj13`, `Madd9`, `mi`, `mi7`, `°`, `o`, `°7`, `o7`, `ø`, `ø7`, `h`, `h7`, `ø9`, `h9`, `+5`, `+7`, `7+`, `aug7`, `mMaj7`, `mM7`, `mΔ`, `mΔ7`, `m/ma7`, `m/maj7`, `minMaj7`, `mMaj9`, `mM9`, `mΔ9`, `9+4`, `9#4`, `13+4`, `13#4`, `7#4`.
- Регистр ключей качества чувствителен: `m` — минор, `M` — мажор (`Cm7` и `CM7` дают разные наборы интервалов).
- Дефисные имена невалидны: дефис разделяет два разных аккорда, поэтому `D-7` парсер отклоняет.
- Unicode-псевдонимы (`Δ`, `^`, `°`, `ø`) и `o`/`h`-сокращения понимает только парсер (`parseChordName`), но не regex валидации строк кома.
- Regex строк кома (`const.ts`) принимает только проектную нотацию ключевого словаря: добавлены `alt7`/`7alt`, `maj7sus4`/`maj9sus4`, `mb6`/`m7b6`/`m9b6`, `7no5`/`9no5`/`13no5`, `add6`, `sus4/6`, `sus24`, `sus4add9`; `madd6` валиден через ключ словаря; голый `alt` и дефис остаются невалидными.
- Прежний захардкоженный `classicChordTracks` и параметр `classicTrack` удалены: курируемые аппликатуры больше не попадают в бандл.

## Дорожная карта дефолтных вариантов (`roadmap`)

- `chordTrackRoadmap` (`src/shared/utils/cm/com/chordTrack/roadmap.ts`) — `Record<0 | 2, ReadonlySet<string>>` (по смыслу `{ [index: number]: ReadonlySet<string> }`): только нормализованные имена аккордов (`Hb` → `A#`), сгруппированные по индексу 0 или 2 — где их дефолтная аппликатура естественно встаёт в генерации.
- Аккорды, чей дефолтный вариант встаёт на индекс 1, в `roadmap` отсутствуют; `roadmap` применяется только к гитаре.
- `roadmap.test.ts` защищает от дрейфа: заново выводит `roadmap` из реального `chordTracks.json` и сверяет наборы групп 0 и 2 с `chordTrackRoadmap`, требует нормализованные имена и отсутствие индекса 1 в `roadmap`, а несколько индексов у одного имени допускает только если все они 0 или 2.
- Известная коллизия: `A#6` и `A#9` есть в обеих группах (0 и 2) из-за нормализации паковых ключей (`Hb6`/`A#6`, `Hb9`/`A#9` — разные паковые аппликатуры у одного нормализованного имени). В `takeCmChordCardTracks` группа 0 проверяется первой, поэтому для этих имён центрируется вариант группы 0.

## Карточка и показ

- `CmChordCard` (`src/front/apps/cm/06-entities/chord-card/ui/ChordCard.tsx`) — карусель ровно из 3 слайдов (`slidesCount = 3`); недостающие слайды заполняются `emptyChordTrack = [0]` — пустой гриф выбранного инструмента (6 струн для гитары, 4 для укулеле), минимальная сетка 3 лада (намеренное решение разработчика).
- `takeCmChordCardTracks` (`takeCmChordCardTracks.utils.ts`) центрирует дефолтный `roadmap`-вариант на индексе 1: для группы 0 — `[t1, t0, t2]`, для группы 2 — `[t0, t2, t1]`; аккорды вне `roadmap` возвращаются как есть; для укулеле порядок не меняется.
- По умолчанию всегда открыт средний слайд (индекс 1): переключают клик по левой/правой зоне, свайп и точки под каруселью; при смене имени аккорда или инструмента выбор сбрасывается на средний слайд.
- `CmChordCardImageList` (`ChordImagesList.tsx`) строит карточки по `com.usedChords` и подписывает число использований; если `chordNameToTracks` пуст, вместо карточки выводится `CmChordCardUndefined` («Неизвестный аккорд», ссылка на `/cm/edit/chord` при праве `AccessRightRule.CmChords` + `CRUDOperation.U`).

## Отрисовка

- `CmChordCardTracked` (`ChordCardTracked.tsx`) обрезает баррэ по непрерывным незаглушенным струнам: заглушенные струны разрывают баррэ на отдельные отрезки; пример `Hmaj7 [1.16,-15,3,24]` — баррэ рисуется по струнам 2–5.
- `decodeChordTrack` выводит базовый лад (`baseFret`) из самой аппликатуры (`minPressed - 1`, если есть прижатые струны и открытая позиция не удерживает базовый лад на 0); 7 аномалий сырого базового лада в паке больше не влияют на показ.

## Данные и синхронизация

- `chordTracks.json` (`src/back/apps/cm/+case/chordTracks.json`, тип `ChordPack`) — рантайм-данные бэка (`chordPackFileStore` `/apps/cm/chordTracks.json`).
- RPC-синхронизация `refreshChordPack` → `cmIDB.chordPack` сохранена ТОЛЬКО для редакторской страницы аккордов (`EditChordPage`, `SearchUnknownChordsModalTrigger`) и не участвует в карточках: аппликатуры карточек генерируются локально из имени аккорда, pack для них не читается; у простых пользователей pack не появляется.

## Тесты

- `chordTrack.test.ts` (`src/shared/utils/cm/com/chordTrack.test.ts`) читает реальный `src/back/apps/cm/+case/chordTracks.json` read-only и требует 339/339 попаданий паковых аппликатур в 3 сгенерированных варианта (равенство декодированных аппликатур), а также покрывает `normalizeChordName`, `parseChordName`, `decodeChordTrack`, канонические грифы укулеле и отсутствие дублей.
- `roadmap.test.ts` — сверка `chordTrackRoadmap` со свежим выводом из реального JSON.
- `reorderChordTracks.test.ts` фиксирует перестановку `takeCmChordCardTracks` для групп 0 и 2, аккордов вне `roadmap` и укулеле.

## Известное ограничение укулеле

- Семейства `11`/`13` физически не имеют 4-струнной аппликатуры: 5 обязательных классов высоты на 4 струнах не размещаются — `chordNameToTracks` для укулеле возвращает пустой список, и карточка показывает пустые грифы.
