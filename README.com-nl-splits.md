# README.com-nl-splits.md

Разбивка текстов кома на слайды по nl-разбивкам: `makeExpandSlides` раскладывает строки текста в слайды по конфигу выбранной разбивки, а `makeNewlinerSets` достаёт конфиг строки из `com.top.nl`.
Текущая разбивка на всех фронтовых поверхностях считается единым входом — `takeCmComNamespaceSlides`, а построчные наборы разбивки — единым резолвером `takeCmComNewlinerLineSets`.
Читай этот файл перед изменением `makeExpandSlides` / `makeNewlinerSets`, `takeCmComNamespaceSlides`, `takeCmComNewlinerLineSets`, логики фолбэка между разбивками или селектора разбивки `CmBroadcastShowNlNameSpaceSelector` (`src/front/apps/cm/04-widgets/broadcast/ui/ShowNlNameSpaceSelector.tsx`).

## Главное требование: разбивка везде одинаковая (2026-12-18)

1. Разбивка на слайды должна работать ОДИНАКОВО во всех местах, где формируются слайды: вкладки tr и points редактора, «слова-в-кнопках» вкладки tr, плеер, трансляция и любые другие поверхности.
2. Эталон разбиения — «слова-в-кнопках» вкладки tr: та же функция, что формирует слова-в-кнопках, должна использоваться ВЕЗДЕ, где формируются слайды. Если список слайдов расходится с разбиением слов-в-кнопках — неправилен именно список слайдов, а не слова-в-кнопках.
3. Конкретный наблюдённый случай (ком 1754072662813, страница /points?src=f85): до шестого слайда разбивка совпадала со словами-в-кнопках, а слайды 7 и 8 шли по одной строке — это в корне неверно; любое такое расхождение запрещено.
4. При любом изменении разбивки сначала сравнивать результат со словами-в-кнопках tr и добиваться полного совпадения на всех поверхностях.
5. Требование «слова-в-кнопках — эталон» выполняется конструктивно: и слова-в-кнопках, и списки слайдов (включая `_expandSlides`) идут через один резолвер `takeCmComNewlinerLineSets` и одни канонические строки, поэтому расхождение невозможно по построению.

### Clear-line — определение разработчика (2026-12-18)

1. Clear-line — «чистая» строка, состоящая ТОЛЬКО из букв в UPPERCASE: при вычислении clear-line отбрасываются ВСЕ прочие символы (пробелы, дефисы, знаки препинания, разметка, цифры), остаются только буквы, приведённые к верхнему регистру. Под "буквами" понимаются только славянские буквы (русские и украинские); казахские специфические буквы и латиница отбрасываются.
2. Все строки с одинаковой clear-line выравниваются друг по другу: разбивка такой строки берётся по первому вхождению той же clear-line в порядке текста.
3. Ключ выравнивания строк в `makeNewlinerSets` обязан соответствовать ровно этому определению clear-line (только буквы в верхнем регистре) — любое другое вычисление ключа (например, с сохранёнными пробелами или дефисами) недопустимо.

### Вывод текста слайда — только HTML

1. Везде, где текст слайда выводится на фронт, должно применяться HTML-отображение — тот же механизм, что `makeCmComTextInnerHtmlProp`; никогда не выводить сырой текст с тегами.
2. Показ сырых тегов в тексте слайда (например, аккордовых или повторных маркеров) в любом месте фронта недопустим.
3. При появлении новой поверхности вывода слайдов сразу подключать HTML-рендер текста.
4. Текст слайда на фронте выводится только через `makeCmComTextInnerHtmlProp`: модалка списка слайдов tr, копии трека Original (`BroadcastRpText`, `BroadcastChunkTrackCopies`), слова-в-кнопках вкладки tr — через этот util во внутреннем `span`, при этом обработчики клика остаются на внешнем элементе-кнопке.

## API вариантов разбивки

- `makeExpandSlides(nameSpaceiVariants: number[], isShowInvisibleSlides, textCase?, expandLines?, originalExpandLines?)` (`src/shared/const/cm/Com/parents/40-Texts.ts`) принимает ПЕРВЫМ аргументом массив вариантов номера разбивки, а не один номер: `[nameSpacei, 0]`, `[1, 0]`, `[nli]`. Одноэлементная форма `makeExpandSlides(1, …)` не поддерживается и не компилируется.
- `makeNewlinerSets(nameSpaceiVariants: number[], line, linei, repeati, originalLine?)` (`src/shared/const/cm/order/Order.ts`) получает тот же массив и ищет конфиг строки по формуле `(this.com.top.nl?.[nameSpaceiVariants[0]] ?? this.com.top.nl?.[nameSpaceiVariants[1]])?.[this.wid]`.
- Фолбэк — вторая половина формулы: если разбивки `variants[0]` в коме нет целиком (`nl?.[variants[0]]` — `undefined` или `null`), берётся конфиг `variants[1]`; при одноэлементном массиве `variants[1]` — `undefined`, и подстановки нет вообще.
- Конфиг — `com.top.nl[namespacei][wid]`; `nl` индексируется номером разбивки, внутри — по `wid` блока.

## Канонический помощник текущей разбивки

- `takeCmComNamespaceSlides(com, nameSpacei, tail, opts?)` (`src/shared/utils/cm/com/takeCmComNamespaceSlides.utils.ts`) — ЕДИНАЯ точка входа расчёта разбивки ТЕКУЩЕГО пространства имён на всех фронтовых поверхностях.
- Помощник вызывает `com.makeExpandSlides([nameSpacei, 0], isShowInvisibleSlides, textCase, com.makeExpandLines(textCase, { scope: CmComTextReplacementScope.TrackSlides, tail }), com.makeExpandLines(textCase))`.
- Значения по умолчанию: `opts.isShowInvisibleSlides = true`, `opts.textCase = TextCase.AsIs`.
- `opts.textCase` передаётся в ОБА вызова `makeExpandLines`; у них никогда не должно быть разного регистра, потому что `_expandSlides` сопоставляет трек-слайды с оригинальными строками по `totalLinei`.

## Единый резолвер построчных наборов

- `takeCmComNewlinerLineSets(com, nameSpaceiVariants, expandLines, originalExpandLines?)` (`src/shared/utils/cm/com/takeCmComNewlinerLineSets.utils.ts`) — ЕДИНСТВЕННОЕ место, где вычисляются построчные наборы разбивки; прямых вызовов `makeNewlinerSets` вне него нет.
- Резолвер сохраняет держатель `com.newlinerSetHolder`, подставляет пустой объект на время прогона (сброс на прогон), сопоставляет оригинальные строки по `totalLinei` (`Map<totalLinei, line>`), перебирает `expandLines` по порядку с пропуском аккордных блоков (`ord.isChBlock()`), вызывает `ord.makeNewlinerSets(nameSpaceiVariants, line, linei, repeati, originalLine)` и восстанавливает держатель в `finally`; возвращает `Map` по объекту строки (`expandLine` → наборы).
- `_expandSlides` (список слайдов) и «слова-в-кнопках» вкладки tr потребляют ЭТОТ ЖЕ резолвер с ОДИНАКОВЫМИ входами: одни канонические строки (`takeCmComNamespaceLines` — `TrackSlides` + `src`), одинаковые варианты `[nameSpacei, 0]` и переданный `originalLine`. Поэтому расхождение слов-в-кнопках и списка слайдов невозможно по построению: обе поверхности получают одинаковый `Map` по одним и тем же объектам строк и одинаковым входам.
- Серверные пересчёты используют тот же резолвер: `newlines.ts` (`switchNLBr_v1`, `[props.spacei, 0]`) и `hasAwkwardLineBreaks` (`[nameSpacei]` — намеренно одиночный, без фолбэка на `nl[0]`).

## Правило фолбэка

- Подстановка работает на уровне ПРОСТРАНСТВА ИМЁН (nl), а не отдельного блока: выбор между `nl[variants[0]]` и `nl[variants[1]]` происходит ДО того, как из выбранного nl берётся конфиг по `wid`.
- «Макс. две» (`BaseLocaleKey.CmBroadcastDuo`, namespace 1 в `CmBroadcastShowNlNameSpaceSelector`) выбран, у кома нет `nl[1]` → показывается разбивка `nl[0]`. Это основной практический случай: текущий дисплей передаёт `[1, 0]`, и второй вариант — всегда первая разбивка.
- Нет ни `nl[1]`, ни `nl[0]` → блоки выводятся как есть, без разбиения на слайды.
- `nl[1]` СУЩЕСТВУЕТ, но конфига для конкретного `wid` в нём нет → этот блок показывается неразбитым и НЕ берёт конфиг из `nl[0]`: подстановка отключается, как только выбранное пространство имён существует. Фолбэк по отдельным блокам между существующими разбивками не работает — восстановленное поведение совпадает со старым кодом один в один.
- Отсутствие невыбранной разбивки ничего не ломает: `?.` даёт `undefined`, и `makeNewlinerSets` уходит в ветку без собственного набора (блок остаётся неразбитым либо делит набор с блоком того же текста внутри прогона).

## Общий набор по «чистому» тексту строки

- Строка со своей конфигурацией разбивки (`ownSet` непустой) нарезается по ней — собственная конфигурация сильнее любой найденной по общему ключу.
- Строка без своей конфигурации берёт разбивку ПЕРВОГО вхождения того же «чистого» текста строки в порядке текста песни — даже если разбивка первого вхождения пустая (тогда строка остаётся неразбитой). Первое неразбиваемое вхождение регистрирует свой набор под чистым ключом даже пустым (`??=` сохраняет первое значение), и последующие вхождения его не перезаписывают.
- Унаследованные наборы не записываются обратно под ключ строки-потребителя.
- Для rp-заменённых строк поведение прежнее: собственная непустая конфигурация регистрируется под заменённым и оригинальным чистыми ключами; без своей конфигурации строка ищет набор сначала по заменённому ключу, затем по оригинальному (пустой набор тоже принимается), а пустые наборы заменённые строки не регистрируют. В слотах держателя хранятся и строки (сырая строка → чистый ключ), поэтому при поиске учитываются только значения `Set`.

## Редакторские табы `/tr` и `/points`

- Оба таба читают хвост трека из search-параметра `src` URL общего маршрута `cm/edit/coms/$comw/$tab` через общий хук `useCmEditorComSrcSearchParam` (`src/front/apps/cm+editor/07-shared/lib/useCmEditorComSrcSearchParam.ts`) и показывают строго одинаковые слайды.
- Селектор трека `/tr` (`useCmEditorComTabRpOptionSelection` с `tailSync`/`srcSync`) синхронизирован с параметром URL `src`: параметр URL — единственный источник истины, выбор трека обновляет URL.
- Предупреждения на `/tr` выводятся по каноническим слайдам (той же разбивке, которую видит пользователь), их id ord-строк совпадают с рендерингом `makeExpandGroupedLines`.
- Список меток на `/points`: провайдер `CmAudioMarkControlButtonsContext` (дочерний `src/front/apps/cm/06-entities/AudioMarkControlButtonsContext/ui/AudioMarkControlButtonsChild.tsx`) принимает необязательный проп `rpTail?: CmAudioTail | nil`; таб `/points` передаёт в него URL-шный `editSrc`.
- При переданном пропе эффективный хвост (проп) управляет поиском пакета меток, хвостом в `useCmComMarkTextValuesMaker` и гейтом `isActualSrc` (`effectiveTail ∈ com.audio`); поверхности без пропа (поверхность плеера `TheComposition.tsx`) сохраняют поведение по плеер-атому `cmComAudioPlayerPlaySrcAtom`.

## Живая трансляция (SlidesContext)

- `takeCmBroadcastSlides` (`src/front/apps/cm/05-features/broadcast/lib/takeCmBroadcastSlides.utils.ts`) передаёт опции помощника `{ isShowInvisibleSlides: false, textCase: <регистр текста компонента> }`: отображение трансляции продолжает скрывать слайды невидимых блоков и сохраняет настраиваемый пользователем регистр текста.
- Базис разбивки теперь — канонические TrackSlides + хвост трека трансляции (`cmPlayerBroadcastAudioSrcAtom`).
- Простые rp-правила, НЕ применённые уже в проходе трека, применяются после через `takeCmComSimpleRulesNotTrackApplied` (`src/shared/utils/cm/com/textReplacement/takeCmComSimpleRulesNotTrackApplied.utils.ts`): так правила только с `s` сохраняют видимые замены, а перекрывающиеся правила `s + t` никогда не применяются дважды.

## Кнопки переноса и серверное обновление

- Кнопки переноса строк (break) на `/tr`, их «слова-в-кнопках» и список слайдов вкладки tr получают наборы из общего резолвера `takeCmComNewlinerLineSets(com, [nameSpacei, 0], canonicalLines.expandLines, canonicalLines.originalExpandLines)`; серверный `switchNLBr_v1` (`src/back/apps/cm/edit-com.tsjrpc.base/newlines.ts`) использует тот же резолвер с `[props.spacei, 0]`.
- На коме БЕЗ `nl[spacei]` текущие цифры засеиваются из фолбэк-пространства `nl[0]`, а в `nl[spacei]` записывается ПОЛНАЯ итоговая конфигурация строк (засеянная конфигурация ± переключённый перенос): чтение всей конфигурации идёт через `(com.nl?.[props.spacei] ?? com.nl?.[0])?.[ordw]`, а `com.nl[spacei] ??= {}` откладывается до записи.
- Закреплено тестом «seeds the full per-line config from nl[0] fallback when writing switchNLBr_v1 to nl[1]» в `newlines.test.ts`.

## Намеренно одноэлементные `[nli]`-поиски

- Сканы и границы чужих разбивок передают одноэлементный `[nli]`: `useCmComAudioMarkSlides.outerBoundSlideIds`, границы чужого пространства имён в `ShowSlideListButton`, серверные сканы умного поиска (`takeTooFewSlidesBothResult`, `takeTooFewSlidesOneResult`, `takeNoTrackTimemarksComws`, `hasAwkwardLineBreaks`).
- Отсутствующая чужая разбивка не должна молча подменяться на `nl[0]`.
- Все такие вызовы идут через `takeCmComNewlinerLineSets`: изоляцию держателя (`newlinerSetHolder`) выполняет сам резолвер, ручного сохранения/обнуления/восстановления в потребителях нет — в `hasAwkwardLineBreaks` эффективный namespace лишь передаётся в резолвер одноэлементным `[nameSpacei]`.

## Где какой массив передаётся

| Место вызова                                                                                                                        | Массив                | Фолбэк на `nl[0]` |
| ----------------------------------------------------------------------------------------------------------------------------------- | --------------------- | ----------------- |
| Слайды трансляции — `SlidesContext` (`src/front/apps/cm/05-features/broadcast/ui/SlidesContext.tsx`), канонические TrackSlides+хвост через `takeCmComNamespaceSlides` с опциями трансляции | `[nameSpacei, 0]`     | да                |
| `BroadcastTrackCopies.utils` / `BroadcastTrackCopiesTails.utils` — пообъектные текстовые скоупы сохранены (копия SimpleText, оригинал, TrackSlides+tail) | `[nameSpacei, 0]`     | да                |
| Текстовые слайды плеера — `PlayerTextSlides` через `useCmComMarkTextValuesMaker`, `PLAYER_NAME_SPACEI_VARIANTS = [1, 0]` (`src/front/apps/cm/05-features/PlayerTextSlides/ui/Feature.tsx`) | `[1, 0]` (через `nameSpaceiVariants`) | да                |
| `useCmComMarkTextValuesMaker` — дефолт (`src/front/apps/cm/07-shared/lib/useCmComMarkTextValuesMaker.ts`)                          | `[nameSpacei, 0]`     | да                |
| `TabComBroadcast` — слайды, предупреждения, кнопки                                                                                 | `[nameSpacei, 0]` через `takeCmComNamespaceSlides` | да                |
| `TabComAudioMarks` — `nameSpaceSlides` (`[0, 1].map(nli => …)`), через `takeCmComNamespaceSlides`                                  | `[nli, 0]`            | да                |
| Другие разбивки в табе аудио-меток — `takeCmEditorTabComAudioMarksOtherNameSpaceiIndex` по `nameSpaceSlides`                       | `[nli, 0]` через `takeCmComNamespaceSlides` | да                |
| `outerBoundSlideIds` в `useCmComAudioMarkSlides` (`src/front/apps/cm/07-shared/lib/useCmComAudioMarkSlides.ts`)                      | `[nli]` по каждому nl | нет               |
| Границы чужого пространства имён в `ShowSlideListButton`                                                                            | `[nli]`               | нет               |
| Серверные сканы умного поиска — `takeTooFewSlidesBothResult`, `takeTooFewSlidesOneResult`, `takeNoTrackTimemarksComws`              | `[nli]`               | нет               |
| Серверные сканы умного поиска — `hasAwkwardLineBreaks` («Неуклюжие переносы строк»)                                                 | `[effectiveNamespacei]` (1 при наличии `nl[1]`, иначе 0) | нет (эффективный namespace выбирается вручную) |

- Текущий выбор дисплея всегда передаёт первым СВОЙ namespace, а вторым — `0`: при выбранном «Макс. две» это `[1, 0]`, поэтому ком без `nl[1]` показывает `nl[0]`.
- Сканы «другой разбивки» (`outerBoundSlideIds`, границы `ShowSlideListButton`, обратные проверки умного поиска) передают одноэлементный `[nli]` намеренно: скан несуществующей разбивки не должен молча выдавать себя за `nl[0]`, иначе чужие слайды и границы посчитались бы по чужому конфигу.
- Классификация меток чужих разбивок в табе аудио-меток (`takeCmEditorTabComAudioMarksOtherNameSpaceiIndex`) идёт не по одноэлементному скану, а по `nameSpaceSlides`: слайды обеих разбивок построены каноническим `takeCmComNamespaceSlides` с массивом `[nli, 0]` и фолбэком на `nl[0]`.
- Редакторские табы кома (`TabComBroadcast`, `nameSpaceSlides` таба `TabComAudioMarks`, `BroadcastTrackCopies.utils` / `BroadcastTrackCopiesTails.utils`) идут через `takeCmComNamespaceSlides` с `[nameSpacei, 0]`: каждый получает текущую разбивку с фолбэком на `nl[0]`, а свои текстовые скоупы копий сохраняет.

## Изоляция прогонов разбора

- Сброс держателя на прогон выполняет резолвер `takeCmComNewlinerLineSets`: он сохраняет `newlinerSetHolder`, подставляет пустой на время прогона и восстанавливает в `finally`: кеш наборов по тексту строки (`setHolder[upperLine]`) не переносится из одного вызова в другой. `makeExpandSlides` по-прежнему оборачивает вызов в такую же защиту, поэтому вложенный сброс безопасен (восстанавливается пустой держатель прогона, затем внешний).
- Поэтому последовательные разборы одного и того же кома независимы: `makeExpandSlides([0], …)`, а затем `makeExpandSlides([1], …)` дают ровно то же, что `makeExpandSlides([1], …)` на свежем коме. Обратный порядок так же безопасен.
- Внутри одного прогона кеш по тексту сохраняется: он нужен, чтобы одинаковые строки разных блоков делили один набор разбивки — набор ПЕРВОГО вхождения той же строки.
- Независимость и совместное использование резолвера зафиксированы тестами `Order.makeNewlinerSets.test.ts` (в том числе тест «CmComNewlinerLineSets shared resolver»: слова-в-кнопках и список слайдов дают одинаковую разбивку для каждого вхождения повторной строки), `useCmComAudioMarkSlides.test.ts`, `BroadcastTrackCopies.test.ts` и `takeCmEditorTabComAudioMarksMissingSlideIds.live-com.test.ts`.

## Проверка

- [ ] `makeExpandSlides` и `makeNewlinerSets` первым аргументом принимают `number[]`; вызовов с одиночным номером разбивки нет.
- [ ] Формула конфига — `(nl?.[variants[0]] ?? nl?.[variants[1]])?.[wid]`; проверка идёт по пространству имён, а не по `wid`.
- [ ] При выбранном «Макс. две» и отсутствии `nl[1]` видны слайды `nl[0]`.
- [ ] Ком без `nl[0]` и без `nl[1]` показывает блоки как есть, без разбиения.
- [ ] Блок без своего `wid` внутри существующего `nl[1]` показан неразбитым и не берёт конфиг из `nl[0]`.
- [ ] Текущая разбивка на фронтовых поверхностях считается через `takeCmComNamespaceSlides`; дефолты — `isShowInvisibleSlides = true`, `textCase = TextCase.AsIs`; `opts.textCase` уходит в оба вызова `makeExpandLines`.
- [ ] Слайды трансляции, предупреждения и кнопки `TabComBroadcast` идут через помощник с `[nameSpacei, 0]`; `nameSpaceSlides` таба `TabComAudioMarks` — `[nli, 0]`; `BroadcastTrackCopies.utils` и `BroadcastTrackCopiesTails.utils` — `[nameSpacei, 0]` со своими текстовыми скоупами (SimpleText-копия, оригинал, TrackSlides+tail); текстовые слайды плеера — `[1, 0]` через `nameSpaceiVariants`.
- [ ] Оба таба `/tr` и `/points` с одним и тем же `src` показывают строго одинаковые слайды; выбор трека на `/tr` обновляет search-параметр `src` URL.
- [ ] Рендеренный список меток `/points` следует URL `src` даже на простаивающем плеере; кнопки видны при `src ∈ com.audio`.
- [ ] Трансляция скрывает слайды невидимых блоков и сохраняет пользовательский регистр текста; простые `s`-правила не теряют видимые замены, пересекающиеся `s + t` правила не применяются дважды.
- [ ] `switchNLBr_v1` на коме без `nl[1]` засеивает конфигурацию строки из `nl[0]` и записывает полную конфигурацию в `nl[1]`; чтение конфигурации идёт через `(com.nl?.[props.spacei] ?? com.nl?.[0])?.[ordw]`, `com.nl[spacei] ??= {}` создаётся только при записи.
- [ ] Предупреждения на `/tr` соответствуют рендеренным группам строк (`groupCmExpandLines`), id ord-строк совпадают.
- [ ] Чужие разбивки в табе меток (`takeCmEditorTabComAudioMarksOtherNameSpaceiIndex`, `outerBoundSlideIds`, границы `ShowSlideListButton`) и серверные сканы чужой разбивки (`takeTooFewSlidesBothResult`, `takeTooFewSlidesOneResult`, `takeNoTrackTimemarksComws`) передают одноэлементный `[nli]` и в `nl[0]` не проваливаются; скан `hasAwkwardLineBreaks` выбирает эффективный namespace (1 при наличии `nl[1]`, иначе 0) и передаёт одноэлементный `[nameSpacei]` в `takeCmComNewlinerLineSets`.
- [ ] Слова-в-кнопках и список слайдов дают одинаковую разбивку для каждого вхождения повторной строки (тест «CmComNewlinerLineSets shared resolver» в `Order.makeNewlinerSets.test.ts`); `_expandSlides` и «слова-в-кнопках» tr используют один резолвер с одинаковыми входами (канонические строки `TrackSlides` + `src`, `[nameSpacei, 0]`, `originalExpandLines`).
- [ ] Прямых вызовов `makeNewlinerSets` вне `takeCmComNewlinerLineSets` нет; ручного управления `newlinerSetHolder` в потребителях (включая `hasAwkwardLineBreaks`) нет.
- [ ] Текст слайда нигде не рендерится сырыми тегами: на фронте только `makeCmComTextInnerHtmlProp` (модалка списка слайдов tr, копии трека Original, слова-в-кнопках — во внутреннем `span`, обработчики клика на внешнем элементе).
- [ ] Два подряд разбора одного кома (`[0]`, затем `[1]`) дают тот же результат, что разбор `[1]` на свежем коме; `newlinerSetHolder` после вызова восстановлен.
- [ ] Строка без своей конфигурации делит разбивку первого вхождения того же чистого текста — включая пустую разбивку первого вхождения; позднее настроенное вхождение не подменяет её для следующих строк.
