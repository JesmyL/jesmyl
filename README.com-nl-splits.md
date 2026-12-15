# README.com-nl-splits.md

Разбивка текстов кома на слайды по nl-разбивкам: `makeExpandSlides` раскладывает строки текста в слайды по конфигу выбранной разбивки, а `makeNewlinerSets` достаёт конфиг строки из `com.top.nl`.
Читай этот файл перед изменением `makeExpandSlides` / `makeNewlinerSets`, логики фолбэка между разбивками или селектора разбивки `CmBroadcastShowNlNameSpaceSelector` (`src/front/apps/cm/04-widgets/broadcast/ui/ShowNlNameSpaceSelector.tsx`).

## API вариантов разбивки

- `makeExpandSlides(nameSpaceiVariants: number[], isShowInvisibleSlides, textCase?, expandLines?, originalExpandLines?)` (`src/shared/const/cm/Com/parents/40-Texts.ts`) принимает ПЕРВЫМ аргументом массив вариантов номера разбивки, а не один номер: `[nameSpacei, 0]`, `[1, 0]`, `[nli]`. Одноэлементная форма `makeExpandSlides(1, …)` не поддерживается и не компилируется.
- `makeNewlinerSets(nameSpaceiVariants: number[], line, linei, repeati, originalLine?)` (`src/shared/const/cm/order/Order.ts`) получает тот же массив и ищет конфиг строки по формуле `(this.com.top.nl?.[nameSpaceiVariants[0]] ?? this.com.top.nl?.[nameSpaceiVariants[1]])?.[this.wid]`.
- Фолбэк — вторая половина формулы: если разбивки `variants[0]` в коме нет целиком (`nl?.[variants[0]]` — `undefined` или `null`), берётся конфиг `variants[1]`; при одноэлементном массиве `variants[1]` — `undefined`, и подстановки нет вообще.
- Конфиг — `com.top.nl[namespacei][wid]`; `nl` индексируется номером разбивки, внутри — по `wid` блока.

## Правило фолбэка

- Подстановка работает на уровне ПРОСТРАНСТВА ИМЁН (nl), а не отдельного блока: выбор между `nl[variants[0]]` и `nl[variants[1]]` происходит ДО того, как из выбранного nl берётся конфиг по `wid`.
- «Макс. две» (`BaseLocaleKey.CmBroadcastDuo`, namespace 1 в `CmBroadcastShowNlNameSpaceSelector`) выбран, у кома нет `nl[1]` → показывается разбивка `nl[0]`. Это основной практический случай: текущий дисплей передаёт `[1, 0]`, и второй вариант — всегда первая разбивка.
- Нет ни `nl[1]`, ни `nl[0]` → блоки выводятся как есть, без разбиения на слайды.
- `nl[1]` СУЩЕСТВУЕТ, но конфига для конкретного `wid` в нём нет → этот блок показывается неразбитым и НЕ берёт конфиг из `nl[0]`: подстановка отключается, как только выбранное пространство имён существует. Фолбэк по отдельным блокам между существующими разбивками не работает — восстановленное поведение совпадает со старым кодом один в один.
- Отсутствие невыбранной разбивки ничего не ломает: `?.` даёт `undefined`, и `makeNewlinerSets` уходит в ветку без собственного набора (блок остаётся неразбитым либо делит набор с блоком того же текста внутри прогона).

## Где какой массив передаётся

| Место вызова                                                                                                                        | Массив                | Фолбэк на `nl[0]` |
| ----------------------------------------------------------------------------------------------------------------------------------- | --------------------- | ----------------- |
| Слайды трансляции — `SlidesContext` (`src/front/apps/cm/05-features/broadcast/ui/SlidesContext.tsx`)                                | `[nameSpacei, 0]`     | да                |
| Текстовые слайды плеера — `PLAYER_NAME_SPACEI_VARIANTS = [1, 0]` (`src/front/apps/cm/05-features/PlayerTextSlides/ui/Feature.tsx`) | `[1, 0]`              | да                |
| `useCmComMarkTextValuesMaker` — дефолт (`src/front/apps/cm/07-shared/lib/useCmComMarkTextValuesMaker.ts`)                          | `[nameSpacei, 0]`     | да                |
| Другие разбивки в табе аудио-меток — `takeCmEditorTabComAudioMarksOtherNameSpaceiIndex` по `nameSpaceSlides`                       | `[nli]`               | нет               |
| `outerBoundSlideIds` в `useCmComAudioMarkSlides` (`src/front/apps/cm/07-shared/lib/useCmComAudioMarkSlides.ts`)                      | `[nli]` по каждому nl | нет               |
| `nameSpaceSlides` таба `TabComAudioMarks` (`[0, 1].map(nli => …)`)                                                                  | `[nli]`               | нет               |
| Серверные сканы умного поиска — `takeTooFewSlidesBothResult`, `takeTooFewSlidesOneResult`, `takeNoTrackTimemarksComws`              | `[nli]`               | нет               |
| Серверные сканы умного поиска — `hasAwkwardLineBreaks` («Неуклюжие переносы строк»)                                                 | `[effectiveNamespacei]` (1 при наличии `nl[1]`, иначе 0) | нет (эффективный namespace выбирается вручную) |

- Текущий выбор дисплея всегда передаёт первым СВОЙ namespace, а вторым — `0`: при выбранном «Макс. две» это `[1, 0]`, поэтому ком без `nl[1]` показывает `nl[0]`.
- Сканы «другой разбивки» (метки чужих разбивок, `outerBoundSlideIds`, `nameSpaceSlides`, обратные проверки умного поиска) передают одноэлементный `[nli]` намеренно: скан несуществующей разбивки не должен молча выдавать себя за `nl[0]`, иначе чужие слайды и границы посчитались бы по чужому конфигу.
- Редакторские табы кома (`TabComBroadcast`, `BroadcastTrackCopies`) и одноразбивочные серверные проверки тоже передают один номер (`[nameSpacei]`, `[0]` или `[1]`): им нужна конкретная разбивка, а не выбор с подстановкой.

## Изоляция прогонов разбора

- `makeExpandSlides` сохраняет `newlinerSetHolder` перед `_expandSlides`, обнуляет его на время прогона и восстанавливает в `finally`: кеш наборов по тексту строки (`setHolder[upperLine]`) не переносится из одного вызова в другой.
- Поэтому последовательные разборы одного и того же кома независимы: `makeExpandSlides([0], …)`, а затем `makeExpandSlides([1], …)` дают ровно то же, что `makeExpandSlides([1], …)` на свежем коме. Обратный порядок так же безопасен.
- Внутри одного прогона кеш по тексту сохраняется: он нужен, чтобы одинаковые строки разных блоков делили один набор разбивки.
- Независимость зафиксирована тестами `Order.makeNewlinerSets.test.ts`, `useCmComAudioMarkSlides.test.ts`, `BroadcastTrackCopies.test.ts` и `takeCmEditorTabComAudioMarksMissingSlideIds.live-com.test.ts`.

## Проверка

- [ ] `makeExpandSlides` и `makeNewlinerSets` первым аргументом принимают `number[]`; вызовов с одиночным номером разбивки нет.
- [ ] Формула конфига — `(nl?.[variants[0]] ?? nl?.[variants[1]])?.[wid]`; проверка идёт по пространству имён, а не по `wid`.
- [ ] При выбранном «Макс. две» и отсутствии `nl[1]` видны слайды `nl[0]`.
- [ ] Ком без `nl[0]` и без `nl[1]` показывает блоки как есть, без разбиения.
- [ ] Блок без своего `wid` внутри существующего `nl[1]` показан неразбитым и не берёт конфиг из `nl[0]`.
- [ ] Слайды трансляции получают `[nameSpacei, 0]`, текстовые слайды плеера — `[1, 0]`, дефолт `useCmComMarkTextValuesMaker` — `[nameSpacei, 0]`.
- [ ] Чужие разбивки в табе меток (`takeCmEditorTabComAudioMarksOtherNameSpaceiIndex`, `outerBoundSlideIds`, `nameSpaceSlides`) и серверные сканы чужой разбивки (`takeTooFewSlidesBothResult`, `takeTooFewSlidesOneResult`, `takeNoTrackTimemarksComws`) передают одноэлементный `[nli]` и в `nl[0]` не проваливаются; скан `hasAwkwardLineBreaks` выбирает эффективный namespace (1 при наличии `nl[1]`, иначе 0) и передаёт одноэлементный `[effectiveNamespacei]`.
- [ ] Два подряд разбора одного кома (`[0]`, затем `[1]`) дают тот же результат, что разбор `[1]` на свежем коме; `newlinerSetHolder` после вызова восстановлен.
