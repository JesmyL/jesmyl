# README.dash-email-report.md

Получатели писем дашборда посещений: администратор задаёт email, язык и виды писем, а каждая точка отправки берёт только своих получателей.

## Хранилище и формат

- Хранилище — `dashReportRecipientsFileStorage` (`src/back/apps/index/file-stores.ts`), тип `PRecord<string, DashReportRecipient>`: email → `{ langi, kinds }`.
- Старый формат `PRecord<string, Langi>` (email → число-язык) читается через `takeDashReportRecipients`: число превращается в `{ langi, kinds: все виды }`, ключи приводятся к нижнему регистру.
- При первой записи файл сохраняется уже в новом формате.

## Виды писем

`DashReportEmailKind` (`src/shared/model/index/visitsDashboard.ts`):

- `Report = 0` — дайджест и ручной отчёт по визитам: `sendVisitsDigest`, `sendCurrentDashReport` (`src/back/dash/visits.ts`).
- `Changes = 1` — письма с изменениями: `sendChangesEmail`. Письмо уходит только получателям с этим видом; тема и тело рендерятся на сохранённом языке каждого получателя, зеркальной копии на собственный ящик отправителя нет.
- `Watchdog = 2` — уведомления о простое сервисов: `sendDowntimeEmails` (`src/back/watchdog/inform.ts`).
- Все точки отправки фильтруют получателей через `takeDashReportKindRecipients(kind)`; пустой массив `kinds` означает, что получатель не получает никакие письма.

## UI (`src/front/apps/+index/03-pages/ReportRecipientsPage/ui/`)

- Отдельная страница получателей: маршрут `/!other/$appName/actions/dash/recipients`, доступ `dash.DASH`. Кнопка на дашборде посещений ведёт на неё через `Link`.
- `Page.tsx` — страница `IndexReportRecipientsPage`; `ReportRecipients.tsx` — контейнер `IndexReportRecipientsSection`, таблица получателей видна всегда (без сворачивания).
- `RecipientRow.tsx` — строка получателя: получатели выводятся строками-гридами; чекбоксы видов Отчёт/Изменения/Простой сервисов (`IconCheckbox`), Dropdown языка, удаление с подтверждением. На узких экранах контролы (язык + удаление) переносятся на вторую строку, на широких — выровнены в колонки.
- `AddRecipient.tsx` — ручной ввод email + Dropdown языка.
- `UsersSearch.tsx` — поиск по пользователям с отметкой уже добавленных получателей.
- `useIndexReportRecipients.ts` — запросы, сохранение и общий для блоков выбор языка; `const.ts` — общие константы.
- Мутирующие контролы (кнопка и Enter в `AddRecipient.tsx`, чекбоксы в `UsersSearch.tsx`) заблокированы, пока `getDashReportRecipients_v1` не завершился успешно (`isRecipientsLoaded`): сохранение заменяет весь набор получателей, и добавление до загрузки стёрло бы уже существующих.

## Поиск и выбор из списка пользователей

- `getDashReportSelectableUsers` (`IndexDashTsjrpcModel`, `src/shared/api/tsjrpc/index/dash.tsjrpc.model.ts`) возвращает только пользователей с непустым email в форме `{ id, name, email }`.
- Имя — через `takeUserAuthName` (fio → nick → email → login), сортировка по имени, доступ `dash.DASH`.
- Поиск на странице фильтрует всех пользователей с email по `name` и `email`; уже добавленные получатели не скрываются, а показываются с отмеченным чекбоксом (`addedUserIds`).
- Установка чекбокса пользователя добавляет его email получателем со всеми видами и текущим выбранным языком.
- Снятие чекбокса у уже добавленного получателя запрашивает подтверждение удаления (`EditorLocaleKey.VisitsReportRecipientRemoveConfirm` с его email): при подтверждении получатель удаляется, при отмене ничего не меняется и чекбокс остаётся отмеченным.

## RPC-версионирование

- `getDashReportRecipients_v1` / `setDashReportRecipients_v1` получили `_v1` из-за изменения типов данных.
- `setDashReportRecipients_v1` валидирует email, `langi` и виды (иные виды — ошибка) и приводит email к нижнему регистру.
- `null`/не-объект `recipients` отбрасывается гвардом до записи.

## Локаль

- `EditorLocaleKey.VisitsReportKindReport = 213` («Отчёт»), `VisitsReportKindWatchdog = 214` («Простой сервисов»).
- Заголовок Changes переиспользует `VisitsChanges`.

## Игнорирование ошибок #closed

- Ошибки фронта с текстом `#closed` — это отклонения soki-запросов при обрыве WebSocket-соединения (закрытие вкладки, потеря сети, рестарт сервера). По решению разработчика (2026-12-15) они полностью игнорируются.
- Фронт не отправляет такие ошибки: в `src/front/basis/lib/error-catcher.ts` обработчик `unhandledrejection` делает ранний возврат, если текст причины содержит `#closed` — не отправляется ни репорт на бэк, ни оранжевая строка `[Async Error]` в экранный лог.
- Бэк не сохраняет такие ошибки: в `src/back/apps/index/tsjrpc.base/lib/reportFrontError.methods.ts` гвард метода `reportFrontError` отбрасывает репорты, чьё сообщение содержит `#closed` (старые/SW-закэшированные клиенты ещё шлют такие репорты) — ни записи в даше, ни PUSH-уведомления.
- Критерий распознавания — подстрока `#closed` (сообщение СОДЕРЖИТ `#closed`), а не точное совпадение: устойчиво к префиксам/суффиксам, риск ложного срабатывания ничтожен.

## Репорты ошибок: URL и ручная отправка

- `FrontErrorReport` (`src/shared/api/complect/soki.model.ts`) получил необязательное поле `url` — полный текущий URL страницы (`location.href`, с query и hash), зафиксированный на фронте в момент создания отчёта (`makeFrontErrorReport`, `src/front/basis/lib/frontErrorReport.utils.ts`). Поле обратно совместимо: версии tsjrpc-методов не поднимались.
- `makeFrontErrorReportContent` (`src/back/dash/frontErrorReport.utils.ts`) для строки URL в сообщении дашборда и теле PUSH использует ТОЛЬКО `report.url`; фолбэка на `visitInfo.urls[0]` больше нет — у старых SW-закэшированных фронтов, не приславших поле, строка URL просто отсутствует. localhost-гварды (`isLocalhostVisit`, `isLocalhost(visitInfo?.urls[0])`) не изменились.
- По кнопке-вопросу (`MessageQuestion`) при открытии деталей ошибки в верхнем ряду фрейма «Упс...» (`src/front/routes/ErrorComponent.tsx`) появляются две иконочные кнопки: «Скопировать» (`CopyTextButton` с тем же полным текстом ошибки, что в блоке деталей) и «Отправить отчёт» (`ErrorSendReportButton`, иконка `Sent`).
- «Отправить отчёт» отправляет полный текст ошибки через существующий пайплайн фронт-ошибок (дашборд `VisitError` + PUSH, БЕЗ писем). Если отчёт определён как дубликат (`isDuplicate`), RPC `reportFrontError` не вызывается, но toast успеха показывается всё равно; на время отправки кнопка заблокирована лоадером; при ошибке запроса — toast с ошибкой.
- Новый ключ локали: `BaseLocaleKey.ErrorReportSent` («Отчёт отправлен» / «Report sent» / «Есеп жіберілді» / «Звіт надіслано»).
