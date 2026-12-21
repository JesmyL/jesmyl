# README.cm-corrects.md

Исправления слайдов песни (право `AccessRightRule.CmComCorrects`): пометки изначального текста изменённых слайдов, отложенная проверка ошибок, 5-минутный дебаунс с PUSH-уведомлением получателям дашборда и интерфейс в табе `/tr` редактора комов.

## Хранилище `sc`

- В таблицу `coms` добавлена nullable jsonb-колонка `sc` (тип `CmComSlideChanges` в `src/shared/api/complect/apps/cm/complect/basic.ts`, поле `IExportableCom.sc`).
- Форма: `{ dl?: number; sh?: Bool } & { [nameSpacei: number]: PRecord<string, CmComSlideChangeMark> | undefined }`.
- `CmComSlideChangeMark = { t: string; au: UserId }`: `t` — НАЧАЛЬНЫЙ текст слайда (первый записанный, промежуточный текст не хранится), `au` — числовой ID редактора, создавшего или последним изменившего пометку (автор всегда перезаписывается текущим редактором при изменении текста слайда, начальный текст остаётся прежним).
- `dl` — метка времени последнего изменения текста (`Date.now()`), якорь 5-минутного дебаунса; поле `m` не подходит, потому что двигается при любом изменении песни. `sh` — флаг `Bool` уже отправленного PUSH-уведомления по текущему циклу исправлений.
- Пометки хранятся раздельно по пространствам разбивки `nl` (ключи `0` и `1`) — каждое пространство ведёт свои пометки независимо.
- Ключи jsonb-объекта возвращаются строками (`"0"`/`"1"`): на границе они нормализуются через `Number(key)` (`normalizeCmComSlideChanges` в `src/shared/utils/cm/com/normalizeCmComSlideChanges.utils.ts`), без приведений типов; `takeCmComSlideChangesMarks` и `countCmComSlideChangesMarks` работают по нормализованной форме.
- Null-значение `sc` не доставляется: селектор экспортируемого кома отбрасывает `sc` при `IS NULL` (как `am`), поэтому в PUSH-upsert и broadcast `editedCom` ком без `sc` приходит без ключа `sc`; в pull-push выгрузках `coms/*.json` ключ `sc` дополнительно опускается, если в `sc` нет ни одной действительной пометки (`sc: {}`, пустые пространства, только `dl`/`sh`), а PUSH без ключа `sc` не затирает `sc` в строке сервера; нормализация на фронте отсутствие поля уже допускает.

## Запись различий слайдов

- Отслеживаются только 4 текстовых метода: `changeTextBlock`, `textCaps`, `insertTextBlock`, `removeTextBlock` — все через `modifyCom` (`src/back/apps/cm/edit-com.tsjrpc.base/lib/modifiers.ts`) с флагом отслеживания слайдов; аккорды, `nl`, орды и прочие методы пометки не создают.
- Внутри `modifyCom` после применения маппера сравниваются старый (`comClone`) и новый (`com`) составы слайдов отдельно для каждого пространства `0` и `1` через общее ядро `new CmCom(..., Bool.False).makeExpandSlides([ns], true, undefined, com.makeExpandLines(null))`.
- Сопоставление старого слайда с новым идёт по пересекающимся id (сначала точное равенство `slide.id`, затем пересечение наборов `ids`), правило по каждому старому слайду:
  - слайд сопоставлен и новый текст совпал с начальным текстом пометки `t` — пометка удаляется (изменения вернулись к изначальному тексту);
  - слайд сопоставлен, пометка уже есть и текущая правка изменила текст этого слайда (отклонение сохраняется) — `mark.t` не меняется, а `mark.au` перезаписывается ID текущего редактора;
  - слайд сопоставлен, пометка уже есть, но текущая правка текст этого слайда не меняла — пометка и `mark.au` остаются без изменений;
  - слайд сопоставлен, пометки нет и тексты отличаются — создаётся `{ t: oldSlide.text, au: текущийId }` под id старого слайда;
  - старый слайд не сопоставлен ни с одним новым — существующая пометка сохраняется без изменения `au`, а если её нет — создаётся `{ t: oldSlide.text, au: текущийId }` (устаревшие пометки остаются и показываются);
  - новые слайды сами по себе пометок не создают.
- Логин редактора резолвится в числовой `UserId` один раз на правку через `takeUserTiny`; если логин не резолвится в пользователя, `au` остаётся без изменений (fail-safe, без исключения), а новая пометка не создаётся.
- При сохранившемся изменении текста `sc.dl = Date.now()`, `sc.sh = Bool.False`, результат диффа сливается в `sc`, и заново запускается 5-минутный таймер этого кома.
- Обновление `sc` попадает в тот же `dbUpdate` изменения текста (через общий diff полей `modifyCom`) и в тот же broadcast `editedCom`, что и само изменение текста.

## Отложенная проверка ошибок

- Ошибки не проверяются во время правок — проверка выполняется только по истечении 5-минутного дебаунса (`evaluateComSlideChanges`).
- По срабатыванию таймера свежая строка загружается через `selectPgCheckedExportableCom`; если у `sc` нет `dl` или `sc.sh === Bool.True`, работа прекращается.
- Полный набор проверок (`takeComSlideChangesErrorsCount`, `comSlideChangesErrorChecks.utils.ts`), каждая проверка обёрнута в собственный `try/catch`, чтобы ошибка разбора одного раздела не срывала весь скан:
  - тексты: только ошибки `takeTextBlockIncorrects` (символы, непарные кавычки; ё/е через `eePackFileStore`), предупреждения/неизвестные не считаются;
  - аккорды: `takeChordsBlockIncorrects` по `com.c` (`Bool.False`) и непустым `com.c1` (`Bool.True`), считаются некорректные и сложные аккорды;
  - текст-замены: `hasTextReplacementErrors` (машинерия `rpValidation` и `smart-search`);
  - неуклюжие переносы строк: `hasAwkwardLineBreaks`;
  - несоответствие количества аккордов: `hasChordsCountMismatch`;
  - скрытые блоки: `new CmCom(...).setOrders()` с любым `ord.isVisible === false` (кроме синтетического `CmComOrderWidNever`).
- Решение о PUSH (`isComSlideChangesPushNeeded`): отправка выполняется, если пометок больше нуля ИЛИ ошибок больше нуля; разделения на TOP/не-TOP нет.
- Независимо от результата скана по его завершении записывается `sc.sh = Bool.True` одним `dbUpdate(comDB, { sc }, ...)` с условием `comDB.w = comw` и неизменности `sc->>'dl'` (если за время скана пришла новая правка, запись не выполняется и новый цикл продолжает жить) — внутренняя бухгалтерия без broadcast `editedCom`. Если ни пометок, ни ошибок нет, эта же запись завершает цикл молча.

## Дебаунс, восстановление при старте, жизненный цикл

- Таймеры — модульная карта `PRecord<CmComWid, TimeOut>` (`comSlideChangesDebounce.utils.ts`) по образцу `perComFeedbackLabel.utils.ts`; задержка 5 минут (`howMillisecondsInMin * 5`), повторная правка перезапускает таймер.
- При старте бэкенда (`initComSlideChangesDebounces`, вызывается в `src/back/back.index.ts`) выбираются комы, где `sc IS NOT NULL` и `sh` ложно (jsonb-проверка в SQL): при `dl <= now` проверка запускается сразу, при `dl > now` таймер ставится на оставшееся время `dl - now`.
- Мягкое удаление (`remove`) не очищает `sc` и не отменяет ожидающий цикл: при восстановлении через `bringBackToLife` уведомление всё равно сработает обычным порядком; `bringBackToLife` отдельной логики не требует.
- Уничтожение (`destroy`) удаляет строку и сбрасывает таймер кома из памяти (`clearComSlideChangesDebounce`).

## PUSH-уведомление

- Получатели — все получатели дашборда из `takeDashReportRecipients()`, сопоставленные с пользователями через `takeUsersByEmail()` (как в `takeCmSchEvComProblemPush`); отправка идёт `sendSchedulePush(userIds, langi => payload)` — тестовый режим, заглушённые и пользователи без подписок отфильтровываются им самим.
- Полезная нагрузка локализуется по `langi`: заголовок `BackLocaleKey.CmComCorrectsPushTitle` («Песня: «$n»»), тело — части, соединённые `', '`, только для ненулевых значений: `BackLocaleKey.CmComCorrectsPushErrors` («Ошибки: $e») и `BackLocaleKey.CmComCorrectsPushChanges` («Изменено слайдов: $s»); `url = /cm/edit/coms/${comw}/tr`, `tag = 'cm-com-corrects'`.
- Новые ключи `BackLocaleKey` добавлены в конец enum: `AccessRightRuleCmComCorrects`, `CmComCorrectsPushTitle`, `CmComCorrectsPushErrors`, `CmComCorrectsPushChanges`; переводы есть во всех четырёх словарях `src/back/locales/back/{ru,en,kz,ua}.ts`.

## Право доступа `CmComCorrects`

- Новый член `AccessRightRule.CmComCorrects` (значение 318) с комментарием «песня: исправления слайдов» в `src/shared/model/index/access-right-rule.enum.ts`.
- Зарегистрирован в `accessRightRuleLocaleKeys` (`BackLocaleKey.AccessRightRuleCmComCorrects`) и в группе комов `accessRightTitleGroups` рядом с `CmComBroadcast`/`CmComLinks`.
- Права выдаются только через верхнюю таблицу управления ролями; `src/back/apps/index/+case/userRoles.json` не трогается.
- Клиентская часть в табе `/tr` гейтится `useCheckUserAccessRights` с правом `CmComCorrects` и операцией чтения `R`; это мелкий виджет внутри уже закрытого слайса редактора, поэтому ленивая загрузка/preload не требуется.

## RPC удаления пометки

- В `CmEditComTsjrpcModel` (`src/shared/api/tsjrpc/cm/edit-com.tsjrpc.model.ts`) объявлен новый метод без версионного постфикса:
  `removeComSlideChangeMark: (args: { comw: CmComWid; nameSpacei: number; strid: CmBroadcastMonolineSlideOrdStrId }) => CmComWid;`
- Бэкенд проверяет право `CmComCorrects` с операцией `U` (`throwIfNoUserAccessRight` и право внутри `modifyCom`), затем в потоке `modifyCom` удаляет `sc[nameSpacei][strid]` и чистит опустевшее пространство; изменение проходит обычным broadcast `editedCom` и поднимает `m`.
- `nameSpacei` валидируется на границе (только `0` или `1`, иначе бросается строка); отсутствие ключа/пометки — молчаливый no-op.

## Интерфейс таба `/tr`

- Компоненты лежат в `src/front/apps/cm+editor/04-widgets/com-tab/sub-ui/` (`BroadcastSlidesPreview.tsx`, `BroadcastSlideChanges.utils.ts`, `BroadcastSlideChangeButtons.tsx`, `BroadcastSlideChangeButton.tsx`, `BroadcastSlideChangeModal.tsx`, `BroadcastSlideChangeModalBody.tsx`, `BroadcastSlideChangeModalContent.tsx`, `BroadcastSlideChangeModalModeToggle.tsx`, `BroadcastSlideChangeRemoveButton.tsx`, `BroadcastLineSlideChangeButtons.tsx`, `BroadcastLineSlideChangeMark.tsx`); список предпросмотра слайдов в `TabComBroadcast.tsx` заменён на `CmEditorComTabBroadcastSlidesPreview`.
- Всегда видимого зачёркивания изначального текста нет: показываются только кнопки-пометки (`TheIconButton` с иконкой `CreditCardChange`; иконка добавлена в `knownStameskaIconNames`).
- Для каждой пометки текущего пространства (`cmBroadcastCurrentNameSpaceiAtom`) кнопка рисуется НАД соответствующим слайдом списка предпросмотра (сопоставление через `takeCmBroadcastMonolineSlideByStrId`: `slide.id` или `slide.ids`); устаревшие пометки без слайда рисуются «на месте» — после последнего слайда того же семейства блока (по ведущему `ordw` в строковом id), а если такого семейства нет — в конце списка. Полноэкранный предпросмотр слайдов при этом не меняется.
- Инлайн в теле таба `/tr` (`TabComBroadcast.tsx`, строки из `groupCmExpandLines`) для КАЖДОГО помеченного слайда текущего пространства перед его фрагментом слов рисуется последовательность `hr → кнопка → фрагмент`: `<hr />` и кнопка изменения (класс `bg-xKO!` по образцу утилит таба) идут перед первым словом фрагмента. Границы фрагментов берутся из тех же `samei` при разборе слов кнопками (`makeCmBroadcastMonolineSlideOrdLineStrId`): первый фрагмент строки (`samei = 0`, id без сегмента `s`) получает `hr` и кнопку перед первым словом строки, каждый перенос, начинающий новый фрагмент, — перед первым словом нового фрагмента; фрагменты без пометок рисуются без `hr` и кнопки. Строка, разбитая на помеченные слайды `w0l2s1` и `w0l2s2`, даёт `hr → кнопка1 → фрагмент1 → hr → кнопка2 → фрагмент2`; целиком помеченная строка — `hr → кнопка → текст строки`. Принадлежность пометки строке определяется общими утилитами размещения (`takeCmEditorComTabBroadcastLineChangePlacements`, посегментный разбор по `ordw`, `linei` и `repeati` — не сравнение по префиксу, поэтому `w1l1` не матчит `w10l1`); устаревшие пометки без строки сохраняют прежнее размещение по семейству блока (`ordw`) или в конце списка и рисуются той же парой `hr → кнопка` с `bg-xKO!`. Отдельного flex-ряда над строкой больше нет.
- Размещение пометок у обоих поверхностей общее: `takeCmEditorComTabBroadcastMarkPlacements` (`BroadcastSlideChangesPlacements.utils.ts`) — ядро, `BroadcastSlideChanges.utils.ts` — обёртки для слайдов предпросмотра и строк инлайна; проверка права `CmComCorrects` с операцией `R` выполняется один раз в `TabComBroadcast` и передаётся в предпросмотр пропом `isCanRead`.
- Клик открывает модалку (`#shared/ui/modal`) с переключателем режимов `ButtonGroup` («Разница» / «Текст» / «Оригинал»): «Разница» показывает пословный дифф между начальным текстом `t` и текущим текстом слайда с подсветкой изменённых слов, «Текст» — текущий текст слайда как есть, «Оригинал» — сохранённый начальный текст `t`. Для устаревшей пометки (текущего слайда нет) доступен только режим «Оригинал».
- Строка автора (`takeUserAuthName` по `byId` из `useUserInfoDict`, без ручного каскада `fio|nick|email|login`) и кнопка удаления в футере общие для всех режимов.
- В футере модалки кнопка «Удалить эту пометку» обёрнута в стандартный `ConfirmContent` с вопросом «Удалить эту пометку?» и общими кнопками подтверждения (`Да`/`Нет` из базовых локалей); `removeComSlideChangeMark({ comw, nameSpacei, strid })` вызывается только после подтверждения, затем модалка закрывается.
- Живое обновление после удаления/правки приходит существующим потоком `editedCom` через Dexie/`useEditableCcom` и перерисовывает кнопки.
- Вёрстка мобильная (узкие экраны iPhone), `cursor:pointer` не используется — только утилитарный `.pointer`, сырых HTML-контролов нет; разделитель `<hr />` — обычный элемент отображения, а не контрол.
- Новые ключи `EditorLocaleKey` добавлены в конец enum: «Разница» (`CmEditorSlideChangeDiff`), «Удалить эту пометку?» (`CmEditorSlideChangeRemoveConfirm`); для «Текст» и «Оригинал» переиспользованы существующие `BaseLocaleKey.Text` и `EditorLocaleKey.CmRpPreviewStateOriginal`; переводы новых ключей есть во всех четырёх словарях `src/back/locales/editor/{ru,en,kz,ua}.ts`, сентинел `CheckKey` сдвинут на 254.
