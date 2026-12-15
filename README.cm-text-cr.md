# README.cm-text-cr.md

Нормализация переводов строк в текстах песен перед отправкой на сервер.

- `\r\n` и одиночный `\r` в текстах песен заменяются на `\n` (структура строк сохраняется) через общий util `textToNormalizedNewlines` (`src/shared/utils/string.utils.ts`) — решение разработчика 2026-12-15.
- Фронт нормализует тексты в `beforeSend`-хуках `CmEditCom` (`changeTextBlock`, `changeChordBlock`, `textCaps`, `newCom`) до записи буфера истории и отправки запроса, а также в точке вызова `checkTextEe`; бэкенд повторно нормализует тексты в сохраняющих обработчиках (`changeTextBlock`, `changeChordBlock`, `textCaps`, `newCom`) до валидации и записи.
