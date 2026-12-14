# README.cm-meetings.md

## Выбранные комы в меню страницы «События»

На странице «События» (маршруты `/cm/li/events`, создаваемые `makeCmEventNestedRoute`) пункт «Выбранные» есть и в меню открытого события (`CmMeetingControls`, «...» в шапке), и в меню страницы списка событий (`CmMeetingsPage`): он открывает Modal со списком выбранных комов (`cmComSelectedComwsAtom`). Пункт скрыт, когда список пуст. Модалка рендерится вне BottomPopup (общий модульный атом, `Modal isRenderHere`), поэтому живёт между закрытием попапа и навигацией.

## Ошибки умного поиска в событии

- В списке комов события (`CmMeetingEventComPackListBlock`, `src/front/apps/cm/06-entities/meeting/ui/`) подписи приходят из RPC `getSchEvComProblems` (`CmEditComExt`, аргументы `{ schw, dayi, eventMi }`) через `@tanstack/react-query`: ключ включает `QueryKey.CmMeetingEventComProblems`, `schw`/`dayi`/`eventMi` и `pack.w`; у запроса `refetchOnMount: 'always'`, поэтому после пересылки списка (`pack.w` меняется) подписи перезапрашиваются.
- Для проблемного кома под названием показывается красная подпись (`text-xKO`) — переведённые заглавия разрешённых пользователю совпавших фильтров через `, `; лайк-метка у такого кома заменена одной кнопкой Redact (`Edit02`), ведущей на `/cm/edit/coms/$comw/<tab>` (таб — первого совпавшего фильтра). Чистый ком сохраняет обычную лайк-метку.
- Пока данные подписей не получены, список выглядит как раньше (без `comDescription`). Проверка на сервере учитывает только права чтения по `tab` фильтра (общая карта таб → скоуп `cmEditorComTabScopes`) — см. `README.cm-smart-search.md`, раздел «Проверка комов события расписания».

## Интерпретация кома события

Ком, открытый с маршрута событий (когда `schw` есть в URL), отображается в интерпретации этого события: `makeCmComNestedRoute` предоставляет `CmComInterpretationSchwContext` из URL-`schw`, а `TheComposition` читает его через `useCmComInterpretationSchw()` и передаёт в `useCmCom(comw, ...)`. При этом `cmComLastOpenSchwAtom` на маршрутах событий сознательно не выставляется (`isIgnoreLastOpenSchw` — защита SchAlarm/WelcomeQR), поэтому интерпретация приходит только из контекста. Вне маршрутов событий поведение прежнее (фолбэк на `cmComLastOpenSchwAtom`).
