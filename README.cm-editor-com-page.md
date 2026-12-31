# README.cm-editor-com-page.md

Страница композиции редактора песен `/cm/edit/coms/$comw/$tab` — компонент `CmEditorCompositionPage` (`src/front/apps/cm+editor/03-pages/CompositionPage/ui/Page.tsx`).
Читай этот файл перед изменением поведения страницы при неизвестном id композиции.

## Неизвестный id композиции

> Поведение согласовано с разработчиком 2026-12-15.

- Если композиция по id из URL не найдена и её НЕТ в карте локально удалённых (`removedCompositionsAtom`), страница 2,5 секунды остаётся пустой, после чего показывает заглушку «не найдено» — переиспользуемый компонент `CmComNotFoundPage` из `$cm/entities/com` (иконка `FileNotFound` + текст «Песня не найдена»).
- Ранее в этой ситуации через 2,5 с происходил автоматический выброс на список `/cm/edit/coms` — это действие УДАЛЕНО (навигация `useNavigate` убрана из компонента).
- Оба подслучая покрыты одинаково: нечисловой id в URL (например `/cm/edit/coms/abc/track`) и числовой id несуществующей композиции (удалена на сервере / чужая база) — условие одно: `checkIsNaN(ccomw) || removedComs[ccomw] == null`.
- Экран для ЛОКАЛЬНО удалённых композиций (с кнопкой «Вернуть» / `bringBackToLife`) не изменился: он показывается сразу, без задержки.
- Стрелка «назад» в шапке заглушки ведёт на список `/cm/edit/coms/`: у `CmComNotFoundPage` появился опциональный проп `backButtonPath`, который страница редактора передаёт как `"/cm/edit/coms/"` (без пропа, как в `TheCom`/`TheComposition`, стрелка по умолчанию ведёт на `..` и попадает в цикл переадресации `/cm/edit/coms/$comw` → `/cm/edit/coms/$comw/watch`).

## Запись песни как текущей при открытии

- При открытии песни в редакторе (любым способом: из списка песен редактора, из умного поиска, после создания новой песни, из пункта «Правка» контекстного меню лица песни, из хвоста проблемы во встрече, по прямой ссылке) песня записывается как текущая: в эффекте монтирования компонента маршрута `/cm/edit/coms/$comw/$tab` (`src/front/routes/tree/cm/edit/coms/$comw/$tab/index.lazy.tsx`) в атом `cmComLastOpenComwAtom` (ключ хранилища `cm:lastOpenComw`) пишется номер песни — так же, как это делает эффект вложенного маршрута обычных списков (`cmComNestedRouteMaker.tsx`).
- Если номер песни в адресе неверный (не число, ноль или отрицательное — `extractNumber` может вернуть исходную строку для мусора), запись в атом не выполняется и прежняя текущая песня сохраняется.
- Пишется ТОЛЬКО атом последней открытой песни; отдельное состояние аудиоплеера (`cmComAudioPlayerCurrentComwAtom`) и навигация трансляции не затрагиваются.
- Известная особенность: щелчок по песни в списке поиска по номерам категорий редактора (числовой запрос) песню не открывает и текущей её не делает — оставлено как есть по решению разработчика.
- Список песен с включённым слежением за текущей песней при открытии/смене текущей песни сам подстраивается: срез списка пересобирается вокруг текущей песни и вид плавно центрируется на ней; бесконечная прокрутка при этом работает в обе стороны — вверх и вниз от текущей песни.
- Как только пользователь сам начинает прокрутку (колесо мыши, касание или нажатие на области списка), плавное центрирование немедленно прекращается и дальнейшая прокрутка полностью управляется пользователем (отмена реализована в `useScrollToCurrentComFace.ts` на событиях `wheel`/`touchstart`/`pointerdown` через `addEventListenerPipe`).

## Заглушка «не найдено» и каркас загрузки на поверхностях просмотра песни

- Компонент `CmComNotFoundPage` (`src/front/apps/cm/06-entities/com/ui/ComNotFoundPage.tsx`) теперь ЧИСТАЯ мгновенная заглушка: прежний внутренний счётчик скрытия на 400 мс (`useState(Date.now())` с ранним выходом) удалён — он взводился один раз при монтировании и никогда не перезапускался при смене открытой песни, из-за чего заглушка мелькала на экране при каждом открытии песни.
- Пока данные песни грузятся, на поверхностях просмотра песни ВСЯ страница показывает каркас загрузки (`Skeleton` из `#shared/components`) — решение разработчика 2026-12-29: «на время загрузки надо показать каркас загрузки на всю страницу».
- Окно ожидания перед показом заглушки — 400 мс, решено разработчиком 2026-12-29 (варианты 700 мс и 2,5 с отклонены). Окно перезапускается при каждой смене номера открытой песни.
- Логику окна держит хук `useCmComNotFoundShown` (файл `src/front/apps/cm/06-entities/com/lib/useNotFoundShown.ts`, экспорт через ствол `06-entities/com/index.ts`): по образцу таймера страницы редактора (`hookEffectPipe` + `setTimeoutPipe`), по истечении 400 мс с момента смены `comw` хук разрешает показ заглушки. Имя хука `useCmComNotFoundShown` (а не `useNotFoundShown`) требуется правилом слайса `cm_06-entities_com-scoped-export-names`.
- Виджет страницы композиции `TheCmComComposition` (`src/front/apps/cm/04-widgets/com/ui/TheComposition.tsx`) при отсутствии данных песни рендерит `Skeleton` на всю страницу, а после окна — `CmComNotFoundPage`. Пограничные случаи: быстрый переход от песни А к песне Б — каркас до прихода Б; действительно отсутствующая песня — сначала каркас, потом заглушка.
- Внутренний виджет текста песни `TheCmCom` (`src/front/apps/cm/04-widgets/com/ui/TheCom.tsx`) больше НЕ рисует свою заглушку: пока песня не загрузилась, он не рендерит ничего (простой `return` по правилу пустых возвратов) — его заглушка была причиной мелькания шапки «К списку песен» ПО ЦЕНТРУ экрана внутри уже открытой страницы; состояниями каркаса и заглушки владеет только страничный `TheCmComComposition`.
- Не изменились: гейт доступа скрытых песен в `src/front/apps/cm/07-shared/lib/cmComNestedRouteMaker.tsx` (показывает заглушку сразу, без каркаса и без ожидания) и страница композиции редактора `CmEditorCompositionPage` (свои 2,5 секунды пустого экрана, описанные выше в этом файле).

## Занятость редакторов и затемнение страницы

- Если страницу правки одного и того же кома (`/cm/edit/coms/$comw/$tab`) открыли несколько администраторов, серверная часть (`src/back/apps/cm/complect/edit-com-busy.ts`) хранит упорядоченную карту наблюдающих клиентов (`clientToBusyMap`, первый подключившийся — `busies[0]`) и рассылает список наблюдателей через `cmShareEditorServerTsjrpcMethods.comBusies`; на стороне клиента список приходит в атом `comEditorBusiesAtom` (`src/front/apps/cm+editor/07-shared/state/com.ts`).
- Первый подключившийся (то же устройство) видит строку «Редактируют также: …» без затемнения; остальные видят красную строку «… редактирует» с классом `.com-editors-busy`, а содержимое вкладки затемняется правилом `&:has(.com-editors-busy) ${StyledOutlet} { opacity: 0.3 }` в `Page.tsx`.
- Поведение согласовано с разработчиком 2026-12-31: затемняется ТОЛЬКО содержимое вкладки (шапка, значки вкладок и строка занятости остаются яркими), а правка для затемнённых администраторов остаётся доступной — это чисто зрительное приглушение без блокировки ввода.
- Компонент `CmEditorCompositionBusyInfo` подписывается через `watchComBusies` при каждом открытии соединения (`soki.listenOnConnectionOpenEvent`), а при размонтировании снимается с учёта через `unwatchComBusies`; разметка сообщений вынесена в `EditCompositionBusyMessage.tsx` (ограничение в 50 строк на файл).
- Исправленные 2026-12-31 дефекты (вернули затемнение): 1) `SokiServer.send` не умел обрабатывать итераторы-селекторы (у `clientToBusyMap.keys()` нет `forEach`) — рассылка молча пропадала, добавлена ветка итераторов в `src/back/complect/soki/SokiServer.ts`; 2) сброс списка занятых выполнялся в `onResponse` и стирал только что пришедшую рассылку — перенесён в `beforeSend` со значением `null` (до прихода свежего списка показывается значок загрузки).

## Меню инструментов редактора в шапке страницы

> Реализовано 2026-12-31.

- В шапке страницы редактора песен (`/cm/edit/coms/$comw/$tab`) появилась кнопка «три точки» — `MoreVerticalCircle01` из контейнера страницы `PageContainerConfigurer` (передаётся через `onMoreClick`); `CmEditorCompositionPage` передаёт в `onMoreClick` открытие шторки. По нажатию открывается `BottomPopup` (`id="editor-com-tools-bottom-popup"`) с заголовком — названием песни (`ccom.name`), внутри над списком инструментов `CmEditorComToolList` (`src/front/apps/cm+editor/06-entities/com-tool/`) показывается подпись «Клик на иконку для добавления в быстрое меню» (`BaseLocaleKey.CmAddByClick`), как и в шторке обычной песни.
- В самом верху страницы редактора (в шапке рядом со стрелкой «назад») выводится только «#номер» песни (`CmComNumber`); название песни в этой верхней шапке не показывается.
- Рядом со значком состояния соединения в шапке страницы показывается быстрый ряд иконок ЗАКРЕПЛЁННЫХ инструментов (`useCmEditorComToolTop`, контейнер `#editor-com-tools-top-panel`); по умолчанию закреплён только плеер (`IsOpenPlayer`, атом `cmComEditorTopToolsAtom`, ключ `cm:editorComTopTools_v1`). Закреплённые инструменты рендерятся в режиме «только иконка» (общий контекст `CmComToolIsComToolIconItemsContext` из `src/front/apps/cm/06-entities/com-tool/`), строки шторки — в обычном режиме списка.
- Механика списка и быстрого ряда у редактора ОБЩАЯ с обычными песнями: контексты `CmComToolNameContext`, `CmComToolIsComToolIconItemsContext` (режим «только иконка») и `CmComToolItemAttrsContext` (`onIconClick`) берутся из `src/front/apps/cm/06-entities/com-tool/` как есть, рендер идёт через общий `CmComTool` оттуда же; собственный контекст редактора остался только один — `CmEditorComToolComContext` (`EditableCom`) в `src/front/apps/cm+editor/06-entities/com-tool/state/contexts.ts`. Хуки `useCmEditorComToolList` и `useCmEditorComToolTop` (`src/front/apps/cm+editor/06-entities/com-tool/lib/useEditorComTools.tsx`) собраны общими фабриками `makeCmComToolMigratableList` и `makeCmComToolMigratableTop` (`src/front/apps/cm/06-entities/com-tool/lib/`): словарь `cmEditorComToolDict` с ключами `CmEditorComToolName`, атом `cmComEditorTopToolsAtom` и сохранение `saveCmEditorComTools` передаются параметрами.

### Инструменты (перечисление `CmEditorComToolName`, `src/shared/model/cm/cm-editor-com-tool.enum.ts`)

- `Tracks` (`12`, иконка `Voice`) — выбор трека на вкладке текста (`txt`): дропдаун из `takeCmEditorComTabRpOptionItems(statuses)` — «**Текст песни**» (`null`) первым пунктом, затем треки в порядке аудио; пункты без замен неактивны, пункты с ошибками красные (`text-xKO`). Выбор пишется в общий атом `cmEditorComTabRpOptionAtom` (его же читает вкладка txt) и показывает тост с именем выбранного пункта.
- `TrackLine` (`28`, иконка `Computer`) — строка трека на вкладке замен текста (`rp`): дропдаун «**основной**» + хвосты треков (`takeCmEditorComTabRpLineItems(tails)`). Выбор пишется в общий атом `cmEditorComTabRpLineAtom` (его читают вкладка rp и список правил).
- `TrackSrc` (`35`, иконка `PinLocation01`) — трек меток на вкладке точек (`points`): пункты — md5-хвосты `com.audio`; выбор идёт через URL-параметр `?src=` (`useCmEditorComSrcSearchParam`) — тот же параметр читает вкладка points.
- `RpPreviewState` (`47`, иконка состояния `MinusPlusSquare02` / `CheckmarkBadge01` / `Text`) — вид текста в предпросмотре замен (замены → итог → оригинал): тап циклит состояние с тостом названия нового состояния; атом `cmEditorComTabRpPreviewStateAtom` общий с вкладкой rp и превью таба txt, в строке справа показана подпись текущего состояния.
- `IsOpenPlayer` (`56`, иконка `MusicNote03`, залитая при включённом плеере) — показ плеера: атом `cmEditorComIsOpenPlayerAtom` живёт только в памяти сессии (при перезагрузке сбрасывается в выкл.), тап показывает тост «плеер показан/скрыт». Кнопка плеера из шапки редактора убрана — плеер включается только этим инструментом.
- `ChordHardLevel` (`68`, иконка `BatteryFull` / `BatteryLow`) — уровень сложности аккордов (простые/сложные): общий атом `cmComIsChordHardLevelAtom` (ключ `cm:isChordHardLevel`) с обычным режимом песни; тап показывает тост с новым уровнем.
- `ShowHiddenBlocks` (`77`, иконка `View` / `ViewOff`) — показ скрытых блоков: атом `cmEditorShowHiddenBlocksAtom` (ключ `cm:editorShowHiddenBlocks`), по умолчанию ВЫКЛ; тап показывает тост «показаны/скрыты».
- `NlNameSpace` (`84`, иконка `LeftToRightListDash`) — разбивка строк (макс. пять/две): тап переключает общий атом `cmBroadcastCurrentNameSpaceiAtom` (`broadcast:nameSpacei`, 0/1), справа подпись текущей разбивки, тост с новым значением.
- `LookJSON` (`95`, иконка `Code`) — просмотр JSON песни: гейт `AccessRightRule.CmCom` + `CRUDOperation.D` (без права пункт не рендерится); тап открывает `FullContent` с JSON (`CmEditorComToolJsonContent`), тоста нет.

### Взаимодействие

- Клик по строке шторки у булевых и циклящих пунктов (`IsOpenPlayer`, `ChordHardLevel`, `ShowHiddenBlocks`, `NlNameSpace`, `RpPreviewState`) переключает настройку, показывает тост с новым состоянием и закрывает шторку.
- У трековых пунктов (`Tracks`, `TrackLine`, `TrackSrc`) клик по строке шторку не закрывает: справа в строке дропдаун, выбор в нём применяет значение и показывает тост с именем выбранного пункта. `LookJSON` открывает полноэкранный JSON.
- Клик по иконке пункта в шторке (кружок слева от строки, `onIconClick`) закрепляет/открепляет пункт в быстром ряду шапки: у закреплённой строки подсвечивается иконка; изменение списка сохраняется на сервер (см. ниже), без входа в аккаунт (`auth.login` пуст) — только локально.
- Иконки быстрого ряда в шапке работают так же, как иконки в списках: булевы/циклящие пункты переключают настройку с тостом; у трековых пунктов иконка ведёт себя так: два варианта — тап переключает на второй и показывает тост с его именем; больше двух — открывается выпадающий список; один вариант — тап показывает тост с именем этого варианта (значение не меняется).

### Хранение

- СОСТОЯНИЯ переключателей на сервере НЕ хранятся: каждое живёт в своём привычном месте — атомы памяти сессии (`cmEditorComIsOpenPlayerAtom`, `cmEditorComTabRpPreviewStateAtom`, `cmEditorComTabRpOptionAtom`, `cmEditorComTabRpLineAtom`, URL-параметр `src`) либо localStorage-атомы `cm:isChordHardLevel`, `broadcast:nameSpacei`, `cm:editorShowHiddenBlocks`.
- На сервере за пользователем хранится ТОЛЬКО список закреплённых иконок: числовой массив `CmEditorComToolName` в колонке `eTools` таблицы `userExt` (`src/back/drizzle/schema/userExt.ts`) с меткой `cmEToolsMod`; колонки создаются собственным механизмом разработчика, отслеживаемой миграции нет.
- Сохранение с клиента идёт с задержкой 1 секунда после закрепления (`saveCmEditorComTools` в `src/front/apps/cm+editor/07-shared/lib/saveCmEditorComTools.utils.ts`) — RPC-метод `eTools` базы `CmUserStore` (`src/back/apps/cm/user-store.tsjrpc.base.ts`), без версионного постфикса; сервер пишет `eTools` и `cmEToolsMod = Date.now()` и пушит другим клиентам того же пользователя (`cmShareServerTsjrpcMethods.eTools`) с версионным порогом 1408 (`makeFilter(tool, 1408)`).
- Фронтовый обработчик пуша `eTools` (`src/front/apps/cm/07-shared/tsjrpc/tsjrpc.shares.base.ts`) ставит атом `cmComEditorTopToolsAtom` и обновляет отметку свежести клиента (`updateMod`).
- При старте/переподключении клиент шлёт `requestFreshes` с отметкой `lastModfiedAt` (`src/front/apps/cm/07-shared/tsjrpc/cm-initial-invokes.ts`); бэкенд обратно пушит `eTools`, если `userExt.cmEToolsMod > lastModfiedAt` и версия клиента `>= 1408` (`src/back/apps/cm/tsjrpc.base/requestFreshes.ts`).
- При выходе из аккаунта атом закреплённых инструментов сбрасывается (`cmOnUserLogout` в `src/front/apps/cm/07-shared/lib/onUserLogout.ts`).
- Оффлайн-зеркало: в pull-push `user2Com/` список `eTools` вытягивается в `ext.eTools` и при пуше записывается обратно в колонку `userExt.eTools` (`src/back/startExpressRouting/lib/pull-push.configurer.ts`).

### Скрытые блоки

- Флаг `ShowHiddenBlocks` по умолчанию ВЫКЛ. Когда ВКЛ — скрытые блоки (`!ord.isVisible`) показываются зачёркнутыми общим классом `cmEditorHiddenBlockClassName` (`'*:line-through *:decoration-xKO *:decoration-2'`, `src/front/apps/cm+editor/07-shared/lib/consts.ts`) во всех вкладках редактора: `watch`, `main`, `txt`, `ord`, `aps`, `rep`, `tr`, `rp`, `points`. Когда ВЫКЛ — скрытые блоки не показываются.
- Серверный `makeRpPreview` (`src/back/apps/cm/edit-com.tsjrpc.base/rpPreview/makePreview.ts`) теперь ВСЕГДА включает невидимые блоки — отбрасываются только блоки без текста (`!ord.text`); фронт сам отсеивает скрытые блоки при выключенном флаге и рисует их зачёркнутыми при включённом (`takeCmEditorComTabRpVisiblePreviewBlocks` / `takeCmEditorComTabRpHiddenBlockClassName` в `04-widgets/com-tab/ui/rp/lib/hiddenBlocks.utils.ts`).
- Статусы вариантов `takeRpOptionsStatuses` (`src/back/apps/cm/edit-com.tsjrpc.base/rpPreview/takeOptionsStatuses.ts`) теперь считают и скрытые блоки (идёт через `makeRpPreview`).

### Плеер и общая шторка

- Кнопка плеера убрана из шапки редактора; состояние плеера — атом в памяти сессии (`cmEditorComIsOpenPlayerAtom`), при перезагрузке сбрасывается (плеер скрыт).
- Общая кнопка закрытия `BottomPopup` (крестик) получила отступ `m-3` — изменение на всё приложение по просьбе разработчика (`src/front/shared/ui/popup/bottom-popup/BottomPopup.tsx`).
