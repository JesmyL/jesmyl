# README.ios-safe-area.md

Поведение фронтовой PWA по системным отступам iOS (safe area) в установленном на iPhone приложении.

## Проблема

`index.html` задаёт `viewport-fit=cover` и `apple-mobile-web-app-status-bar-style: black-translucent`, поэтому в установленном PWA контент рендерится от края до края — под статус-баром с часами и уведомлениями.

Токен `interactive-content=resizes-content` в meta viewport не является валидной директивой (корректное имя — `interactive-widget`), и по решению разработчика (2026-12-25) он оставлен как есть — не исправлять его без явного запроса. Диагностика на устройстве (красная тестовая полоса, уходящая за нижний край layout viewport) доказала: контент страницы физически не может рисоваться ниже края layout viewport — «растянуть» сайт в зону «домой» невозможно; эту зону красит только фон canvas (фон `html`).

## Верхний отступ

- В `src/front/app/App.scss` на верхнем уровне объявлена переменная `--safe-top: env(safe-area-inset-top, 0px)`.
- Корню приложения `.application-container` задан `padding-top: var(--safe-top)`. На Android/десктопе `env()` возвращает 0 — поведение не меняется.

## Полноэкранный режим

- Внутренний фулскрин (`st-fullscreen` на `.application-container`) обязан оставаться настоящим edge-to-edge: внутри `&[st-fullscreen]` задаётся `padding-top: 0` (решение разработчика).

## Фиксированные элементы cm-приложения

- Фиксированные элементы, привязанные верхом к `--header-height`, учитывают сдвиг через `calc(... + var(--safe-top))`: `ComPlayerWithMarks.tsx`, `CatPage.tsx`, `PlayerTextSlides/ui/Feature.tsx`, `AudioPlayer.tsx` (className мержится через twMerge в fixed-компонент `CmComAudioPlayerWithMarks`).
- При появлении новых fixed-элементов у верха вьюпорта — добавлять `var(--safe-top)` в их `top`.

## Нижний край

- Дефолт футера: `--footer-bottom: 5px` в `src/front/shared/style/complect/variableStyles.ts` (решение разработчика, 2026-12-25: вариант «вплотную 0px» был опробован и откачен).
- Тонкая тёмная полоса ниже контента на iPhone — это зона вне layout viewport страницы (полоса «домой»); страница не может рисовать в ней, и она окрашивается фоном canvas — см. раздел «Фон canvas»: с фиксом фона полоса сливается с цветом темы и перестаёт быть чёрной.
- Подъём футера через `env(safe-area-inset-bottom)` не применяется — разработчик отклонял этот вариант.
- Потребители, следующие за переменной автоматически: `AppFooter.tsx` (`bottom-(--footer-bottom)`) и `PlayerTextSlides/ui/Feature.tsx` (`bottom-[calc(var(--footer-height)+var(--footer-bottom))]`); переопределения в `App.scss` (скрытый футер и фулскрин) сохранены.
- Если приложение работает как установленное на iPhone (iOS standalone, `navigator.standalone`) и есть зазор ниже layout viewport (`screen.height − window.innerHeight > 0`), футер опускается на его величину: модуль `src/front/app/footerScreenBand.ts` (вызывается из `app-initial-invokes`, пересчитывается на `resize`) выставляет на html переменную `--screen-band` (в px, `0px` без зазора), а правило `.footer-menu { bottom: calc(var(--footer-bottom) - var(--screen-band, 0px)) }` в `App.scss` сдвигает панель футера вниз. Подписка на `resize` — через `addEventListenerPipe` (сырые `addEventListener` запрещены).
- Сдвиг применяется ТОЛЬКО на iOS standalone (решение разработчика, 2026-12-25): в обычных браузерах (десктоп, Android) `screen.height − innerHeight` измеряет интерфейс браузера/ОС, а не зазор под страницей, поэтому там `--screen-band` всегда `0px` (без защиты футер ошибочно выпадал из виду). Внимание: если устройство не отрисовывает контент ниже края layout viewport, сдвинутая часть футера будет обрезана — в этом случае сдвиг нужно уменьшить или убрать.

## Фон canvas

- При монтировании приложения `src/front/front.index.tsx` задаёт `html` фон `var(--color--5, #000)` (с `important`): зона вне layout viewport (полоса «домой») окрашивается в цвет темы приложения вместо принудительно чёрного, поэтому визуально сливается с контентом.
- До инъекции стилей emotion действует фолбэк `#000` — чёрная вспышка до загрузки сохраняется (стартовый скрипт и инлайновые защиты в `index.html` не тронуты; runtime-переопределение срабатывает при монтировании).
- С body и `#root` при монтировании снимаются инлайновые фоновые свойства — дальше ими управляют стили приложения (`initialStyles`: `background-color: var(--current-bg)`).
- Инлайновые фоны в `index.html` и стартовый скрипт остаются нетронутыми — они защищают экран до монтирования React.

## Не трогать без запроса

`index.html` (meta viewport), `pult.html`, `src/electron-app/**`, тостер sonner, модалки/дровер.
