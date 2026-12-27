# README.index-downloads.md

Страница загрузок десктопных версий приложения (`src/front/apps/+index/03-pages/DownloadsPage/ui/Page.tsx`): две кнопки — Windows и Linux.

## Источник ссылок

- Ссылки берутся из `IndexValues` (`src/shared/model/index/other.ts`): поля `desktopWindowsDownLink` и `desktopLinuxDownLink`.
- Значения хранятся в файл-хранилище `values` на бэкенде (`src/back/apps/index/file-stores.ts`).

## Поведение кнопок

- У КАЖДОЙ кнопки свой НЕЗАВИСИМЫЙ fallback на случай отсутствия своего значения: проверка на ложность (`||`) срабатывает и на `undefined`, и на пустую строку.
- Fallback для Windows: `https://${window.location.host}/down/JESMYL_PRO.exe`.
- Fallback для Linux: `https://${window.location.host}/down/JESMYL_PRO.AppImage`.
- `host` берётся из текущей открытой страницы (`window.location.host`).
- Если значение в `values` есть (непустое) — используется оно, fallback не срабатывает.

## Бэкендовое сеяние

- Сеяние значений по умолчанию при старте бэкенда (`src/back/apps/index/file-stores.ts`) сохранено: отсутствующие поля `desktopWindowsDownLink` и `desktopLinuxDownLink` заполняются полными URL вида `https://<host>/down/JESMYL_PRO.exe` / `https://<host>/down/JESMYL_PRO.AppImage`.
- Фронтовый fallback — страховка в месте использования кнопок, а не замена сеяния.
