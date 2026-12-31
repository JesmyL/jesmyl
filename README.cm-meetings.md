# README.cm-meetings.md

## Выбранные песни в меню страницы «События»

На странице «События» (маршруты `/cm/li/events`, создаваемые `makeCmEventNestedRoute`) пункт «Выбранные» есть и в меню открытого события (`CmMeetingControls`, «...» в шапке), и в меню страницы списка событий (`CmMeetingsPage`): он открывает Modal со списком выбранных песен (`cmComSelectedComwsAtom`). Пункт скрыт, когда список пуст. Модалка рендерится вне BottomPopup (общий модульный атом, `Modal isRenderHere`), поэтому живёт между закрытием попапа и навигацией.

## Ошибки умного поиска в событии

- Список песен события с подписями проблем умного поиска живёт в общем компоненте `CmMeetingEventComList` (`src/front/apps/cm/06-entities/meeting/ui/EventComList.tsx`), который рендерится и в аккордеоне через `CmMeetingEventComPackListBlock` (путь `ListAccordion`), и в контенте одиночного события через `useCmMeetingEventParticipants` (`ui/OnlyEventContent.tsx`). Подписи приходят из RPC `getSchEvComProblems` (`CmEditComExt`, аргументы `{ schw, dayi, eventMi }`) через `@tanstack/react-query`: ключ включает `QueryKey.CmMeetingEventComProblems`, `schw`/`dayi`/`eventMi` и `pack.w`; у запроса `refetchOnMount: 'always'`, поэтому после пересылки списка (`pack.w` меняется) подписи перезапрашиваются.
- Для проблемной песни под названием показывается красная подпись (`text-xKO`), переданная через свойство `comSubtitle`, — переведённые заглавия разрешённых пользователю совпавших фильтров через `, `; хвост строки задаётся свойством `comAction` (перенесено со свойства `comDescription`): у проблемной песни лайк-метка заменена одной кнопкой Redact (`Edit02`), ведущей на `/cm/edit/coms/$comw/<tab>` (таб — первого совпавшего фильтра), а чистая песня получает в хвост обычную лайк-метку.
- Пока данные подписей не получены, список выглядит как раньше (без `comAction`). Проверка на сервере учитывает только права чтения по `tab` фильтра (общая карта таб → правило `cmEditorComTabScopes`) — см. `README.cm-smart-search.md`, раздел «Проверка песен события расписания». На клиенте подписи запрашиваются только для пользователя с ролью TOP или с правом `AccessRightRule.CmEvents` / `R` (зеркалит серверный обход TOP в `throwIfNoUserAccessRight`).

## Интерпретация песни события

Песня, открытая с маршрута событий (когда `schw` есть в URL), отображается в интерпретации этого события: `makeCmComNestedRoute` предоставляет `CmComInterpretationSchwContext` из URL-`schw`, а `TheComposition` читает его через `useCmComInterpretationSchw()` и передаёт в `useCmCom(comw, ...)`. При этом `cmComLastOpenSchwAtom` на маршрутах событий сознательно не выставляется (`isIgnoreLastOpenSchw` — защита SchAlarm/WelcomeQR), поэтому интерпретация приходит только из контекста. Вне маршрутов событий поведение прежнее (фолбэк на `cmComLastOpenSchwAtom`).
