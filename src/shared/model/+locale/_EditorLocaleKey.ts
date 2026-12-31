export const enum EditorLocaleKey {
  /** Версия локали */
  LocaleVersion = 0,
  /** Не совпадает количество аккордов по строкам в версиях сложности в строке $n */
  CmChordLengthMismatch = 1,
  /** Размерность */
  CmSize = 2,
  /** Интенсивность */
  CmIntensity = 3,
  /** Текст в [квадратных скобках] не показывается в слайдах, но приводится к (тексту в круглых скобках) в тексте песен. Используйте [[две открывающие скобки] для переноса строки. Перед "[" должен быть пробел, а после "]" быть ничего не должно */
  CmEditSquareBracketsHint = 4,
  /** Удалить новый блок? $t */
  CmEditIsRemoveTextBlock = 5,
  /** Удалённые песни */
  CmEditRemovedComs = 6,
  /** Восстановить эту песню */
  CmEditBackup = 7,
  /** Уничтожить эту песню */
  CmEditDestroy = 8,
  /** Вставка предыдущего текста */
  CmEditInsertPreviousText = 9,
  /** Заменить на этот текст */
  CmEditReplaceText = 10,
  /** Будет очищено при вставке новых блоков */
  CmEditWillClearOnInsert = 11,
  /** Удалённые аудио */
  CmEditRemovedAudios = 12,
  /** Добавить аудио */
  CmEditAddAudio = 13,
  /** Конфиг стр $n */
  CmEditConfigStringNumber = 14,
  /** Очистить номер из сборника $n */
  CmEditClearCollectionNumber = 15,
  /** Вставить новый блок сюда */
  CmEditInsertBlockX = 16,
  /** Новая песня */
  CmEditorNewCom = 17,
  /** Нет разобранных порядковых блоков */
  CmEditorNewNoParsed = 18,
  /** Нет прикреплённых аудио */
  CmEditorNewNoAudio = 19,
  /** Начни писать или вставь текст для создания песни */
  CmEditorNewStartWrite = 20,
  /** Разобрать текст */
  CmEditorNewParseTextHeap = 21,
  /** Прикреплённые аудио */
  CmEditorNewBoundAudio = 22,
  /** Нет треков */
  CmEditorNewNoTracks = 23,
  /** Новые аудио */
  CmEditorNewNewAudios = 24,
  /** Опубликовать песню */
  CmEditorNewPublishCom = 25,

  /** Аккорды */
  CmChords = 26,
  /** Вернуть аккорд */
  CmComeBackChord = 27,
  /** Удалить аккорд */
  CmDeleteChord = 28,
  /** Такой аккорд существует */
  CmChordExists = 29,
  /** Неправильное написание аккорда */
  CmIncorrectChord = 30,
  /** Выбери аккорд для редактирования */
  CmSelectChordEdit = 31,
  /** Неизвестные аккорды ($n) */
  CmUnknownChordsCount = 32,
  /** Больше редактирующих нет */
  CmNoEditorsMore = 33,
  /** Редактирует также $l */
  CmEditsToo = 34,
  /** Редактирует $f */
  CmEdits = 35,
  /** Песня удалена */
  CmComRemoved = 36,
  /** Восстановить */
  CmComeBack = 37,
  /** Порядковые блоки */
  CmOrderBlocks = 38,
  /** Устанавливаем Аккорды для блока */
  CmEditorSetBlockChords = 39,
  /** Значение модуляции */
  CmEditorModulationValue = 40,
  /** Установка значения модуляции */
  CmEditorModulationValueSetting = 41,
  /** Тип блока */
  CmEditorBlockKind = 42,
  /** Заменить текст */
  CmEditorReplaceText = 43,
  /** Переместить блок */
  CmEditorMoveBlock = 44,
  /** Текст для нового блока */
  CmEditorNewBlockText = 45,
  /** Блок аккордов */
  CmEditorChordBlock = 46,
  /** Тип нового блока */
  CmEditorNewBlockType = 47,
  /** Текстовый блок */
  CmEditorTextBlock = 48,
  /** Аккордный блок */
  CmEditorChordedBlock = 49,
  /** Тональность песни */
  CmEditorComKey = 50,
  /** Нет упоминаний этого блока */
  CmEditorNoBlockReferences = 51,
  /** Отправить выбранные песни */
  CmEditorSendSelected = 52,
  /** История дня */
  CmEditorDayHistory = 53,
  /** Отправка песен в событие */
  CmEditorSendingToEvent = 54,
  /** Показать ещё */
  CmEditorShowMore = 55,
  /** Другая группа ассоциации */
  CmEditorOtherGroup = 56,
  /** Данная песня состоит в другой группе ассоциаций */
  CmEditorComInOtherGroup = 57,
  /** Ссылок нет */
  CmEditorNoReferences = 58,
  /** Сброс границ */
  CmEditorResetBounds = 59,
  /** Начальный лад */
  CmEditorStartFret = 60,
  /** Обзор URL */
  CmEditorObserveUrl = 61,
  /** Ё-Е правила */
  CmEditorYoYeRules = 62,
  /** Ударов в минуту */
  CmEditorBeatsPerMinute = 63,
  /** Песня не воспроизводилась */
  CmEditorComNotPlayed = 64,
  /** Не нашлось некорректного времени */
  CmEditorNoIncorrectTime = 65,
  /** Невалидный URL-адрес */
  CmEditorInvalidUrl = 66,
  /** Неизвестный источник */
  CmEditorUnknownSource = 67,
  /** Проверить */
  CmEditorCheck = 68,
  /** Применить */
  CmEditorApply = 69,
  /** Новое значение */
  CmEditorNewValue = 70,
  /** Сброс */
  CmEditorReset = 71,
  /** Сбросить повторения блока "$h"? */
  CmEditorResetRepeats = 72,
  /** Очистить собственные правила повторения? */
  CmEditorClearOwnRepeats = 73,
  /** Удалить ссылку? */
  CmEditorRemoveReference = 74,
  /** Переместить (удалить из этой группы) */
  CmEditorMoveOutGroup = 75,
  /** Статистика использования */
  CmEditorStatistics = 76,
  /** Этот список уже загружен */
  CmEditorListLoaded = 77,
  /** Удалить эту запись? */
  CmEditorRemoveRecord = 78,
  /** Обновил: */
  CmEditorUpdatedBy = 79,
  /** Следующий блок - продолжение */
  CmEditorNextIsContinuation = 80,
  /** Удалить блок */
  CmEditorDeleteBlock = 81,
  /** Скрыть блок */
  CmEditorHideBlock = 82,
  /** Показать блок */
  CmEditorShowBlock = 83,
  /** Скрыть блок $h? */
  CmEditorHideBlockConfirm = 84,
  /** Ссылка на $h */
  CmEditorLinkToBlock = 85,
  /** Текстовый блок для блока */
  CmEditorTextForBlock = 86,
  /** Скрывать в свёрнутом режиме */
  CmEditorHideInCollapsed = 87,
  /** Показывать в свёрнутом режиме */
  CmEditorShowInCollapsed = 88,
  /** $h будет тут */
  CmEditorBlockWillBeHere = 89,
  /** Убрать название блока */
  CmEditorRemoveBlockName = 90,
  /** Вернуть название блока */
  CmEditorRestoreBlockName = 91,
  /** Установить смену типа тональности */
  CmEditorSetTonalitySwitch = 92,
  /** Снять смену типа тональности */
  CmEditorRemoveTonalitySwitch = 93,
  /** В этом блоке и после него тип тональности будет */
  CmEditorTonalityTypeWillBe = 94,
  /** диезный */
  CmEditorSharp = 95,
  /** бемольный */
  CmEditorFlat = 96,
  /** Тип тональности - */
  CmEditorTonalityTypeIs = 97,
  /** Тональность — $t */
  CmEditorComTonalityLabel = 98,
  /** Песня не проигрывается */
  CmEditorComNotPlaying = 99,
  /** При переименовании привязка к блоку будет утеряна */
  CmEditorRenameUnbinds = 100,
  /** Удалить точку $t? */
  CmEditorRemovePoint = 101,
  /** Новый блок */
  CmEditorNewBlock = 102,
  /** Следующий этап */
  CmEditorNextStage = 103,
  /** Др. набор */
  CmEditorOtherSet = 104,
  /** Показывать другие метки */
  CmEditorShowOtherMarks = 105,
  /** Лад $n */
  CmEditorFretNumber = 106,
  /** Редактирование интерпретации для мероприятия */
  CmEditorInterpretationEdit = 107,
  /** включать библейские слова */
  CmEditorIncludeBibleWords = 108,
  /** Отправить $n слово */
  CmEditorSendWords = 109,
  /** Это действие повлечёт за собой уничтожение аппликатуры в данном блоке. */
  CmEditorAppliqueDestroyed = 110,
  /** Категории */
  CmEditorCategories = 111,
  /** Создать категорию */
  CmEditorCategoryCreate = 112,
  /** Вид категории */
  CmEditorCategoryKind = 113,
  /** Название категории */
  CmEditorCategoryTitle = 114,
  /** Песен: $c */
  CmEditorCategoryComsCount = 115,
  /** Редактировать категорию */
  CmEditorCategoryEdit = 116,
  /** Удалённые категории */
  CmEditorRemovedCats = 117,
  /** Посмотреть JSON */
  LookJSON = 118,
  /** Вернуться к редактированию */
  BackToEdit = 119,

  /** Вид нельзя изменить: в категории есть песни */
  CmEditorCategoryKindLocked = 120,
  /** Удалить $x */
  DeleteX = 121,
  /** Изменений нет */
  NoChanges = 122,
  /** Отправить $s */
  ToSendSomething = 123,
  /** Некорректное название */
  IncorrectName = 124,
  /** Тексты */
  Texts = 125,
  /** Много строк */
  ManyLines = 126,
  /** Максимальное количество строк */
  MaximumLinesCount = 127,
  /** Мало строк */
  FewLines = 128,
  /** Сборники */
  Collections = 129,
  /** Запрещено */
  Denied = 130,
  /** Язык */
  Language = 131,

  /** Дашборд */
  VisitsDashboard = 132,
  /** Онлайн */
  VisitsOnline = 133,
  /** Визитов сегодня */
  VisitsToday = 134,
  /** Уникальных посетителей */
  VisitsUnique = 135,
  /** Посещения за сегодня, по часам */
  VisitsTodayByHour = 136,
  /** Поддержка */
  VisitsSupport = 137,
  /** Лог */
  VisitsLog = 138,
  /** Ошибки */
  VisitsErrors = 139,
  /** аноним */
  VisitsAnonymous = 140,
  /** Отметить прочитанным */
  VisitsMarkAllRead = 141,
  /** Загрузить более старые */
  VisitsOlderMessages = 142,
  /** Система */
  VisitsSystem = 143,
  /** $f-$t - $c посещений */
  VisitsHourPeriod = 144,
  /** История посещений */
  VisitsHistory = 145,
  /** Дни */
  VisitsPeriodDay = 146,
  /** Недели */
  VisitsPeriodWeek = 147,
  /** Месяцы */
  VisitsPeriodMonth = 148,
  /** Годы */
  VisitsPeriodYear = 149,
  /** $l - $c посещений */
  VisitsHistoryCount = 150,
  /** Средние посещения */
  VisitsAverage = 151,
  /** $l - $c в среднем в день */
  VisitsAveragePeriod = 152,
  /** Визиты */
  VisitsVisitErrors = 153,
  /** $u уникальных, $v посещений */
  VisitsAnonSummary = 154,
  /** Визиты по версиям */
  VisitsVersions = 155,
  /** Минимальные версии по дням */
  VisitsMinVersions = 156,
  /** Отправить отчёт на e-mail */
  VisitsSendReport = 157,
  /** Отправлено на $e */
  VisitsReportSent = 158,
  /** Онлайн по часам */
  VisitsOnlineByHour = 159,
  /** $f-$t - мин $n — макс $x */
  VisitsOnlineHourPeriod = 160,
  /** Изменения */
  VisitsChanges = 161,
  /** Получатели отчёта */
  VisitsReportRecipients = 162,
  /** Список получателей сохранён */
  VisitsRecipientsSaved = 163,
  /** Не отправлено: $e */
  VisitsReportNotSent = 164,
  /** Удалить получателя $e из списка? */
  VisitsReportRecipientRemoveConfirm = 165,
  /** Проверка PUSH-уведомлений */
  PushCheck = 166,
  /** Копировать из «$t» */
  CmEditBroadcastCopyNl = 167,
  /** Отчёт */
  VisitsReportKindReport = 168,
  /** Простой сервисов */
  VisitsReportKindWatchdog = 169,

  /** Сделать $n-ю часть ссылки на $h видимой/невидимой? */
  CmEditorLinkPartVisibility = 170,
  /** URL-адрес или URL-адрес: */
  CmEditorUrlText = 171,
  /** Вставить новый блок в самое начало/сюда? */
  CmEditorInsertNewBlock = 172,
  /** Сделать песню бемольной/диезной? */
  CmEditorComTone = 173,
  /** Правило замены невалидно */
  CmRpInvalidRule = 174,

  /** @deprecated 1384 */
  CmRpTextMode = 175,
  /** @deprecated 1384 */
  CmRpTrackTextMode = 176,
  /** Текст песни */
  CmRpScopeSimpleText = 177,
  /** @deprecated 1384 */
  CmRpScopeTrackSlides = 178,
  /** Добавить правило */
  CmRpAddRule = 179,
  /** Удалить правило замены? */
  CmRpRemoveRule = 180,
  /** Трек */
  CmRpTracks = 181,
  /** Регулярное выражение */
  CmRpRegExp = 182,
  /** Заменить на */
  CmRpReplaceTo = 183,
  /** Некорректная опция замены текста: $v */
  CmRpInvalidOption = 184,
  /** Правила замены текста сохранены */
  CmRpRulesSaved = 185,
  /** Не удалось загрузить предпросмотр */
  CmRpPreviewError = 186,
  /** Блок $b */
  CmRpBlock = 187,
  /** Выберите блоки песни, к которым применится правило */
  CmRpSelectOrders = 188,
  /** Замены */
  CmRpPreviewStateDiff = 189,
  /** Итог */
  CmRpPreviewStateText = 190,
  /** Оригинал */
  CmRpPreviewStateOriginal = 191,
  /** Отключить правило */
  CmRpDisableRule = 192,
  /** Включить правило */
  CmRpEnableRule = 193,
  /** Присутствуют ошибки */
  CmRpHasErrors = 194,
  /** Изменений не происходит */
  CmRpNoChanges = 195,
  /** Правило отключено */
  CmRpRuleDisabled = 196,
  /** Блокирующих ошибок не осталось. Можно разблокировать это правило */
  CmRpNoErrorsLeft = 197,
  /** Разблокировать */
  CmRpUnlockRule = 198,
  /** $n-й повтор / Не повторение */
  CmEditorRepeatNumber = 199,
  /** Основной */
  CmRpMainLine = 200,
  /** Переименовать */
  CmEditorRenameMark = 201,
  /** Закрепить */
  CmEditorPinMark = 202,
  /** @deprecated 1386 */
  CmEditorMakePlaceholder = 203,
  /** Добавить плейсхолдер к этому слайду */
  CmEditorAddPlaceholderToSlide = 204,
  /** Не ссылка */
  CmEditorUnsetAnchor = 205,
  /** Сделать ссылкой */
  CmEditorMakeAnchor = 206,
  /** Создать собственную аппликатуру? */
  CmEditorCreateOwnApplikatura = 207,
  /** Удалить собственную аппликатуру? */
  CmEditorRemoveOwnApplikatura = 208,
  /** У ссылки нет собственной аппликатуры */
  CmEditorLinkNoOwnApplikatura = 209,
  /** Аппликатура полностью повторяет оригинальную. Собственную можно удалить */
  CmEditorOwnApplikaturaRepeatsOriginal = 210,
  /** Индексы совпадений */
  CmRpRegExpFlagD = 211,
  /** Глобальная замена */
  CmRpRegExpFlagG = 212,
  /** Игнор высоты букв */
  CmRpRegExpFlagI = 213,
  /** Многострочность (^ и $ на каждой строке) */
  CmRpRegExpFlagM = 214,
  /** Точка захватывает переводы строк */
  CmRpRegExpFlagS = 215,
  /** Юникод-режим */
  CmRpRegExpFlagU = 216,
  /** Юникод-наборы */
  CmRpRegExpFlagV = 217,
  /** Совпадение только с текущей позиции */
  CmRpRegExpFlagY = 218,
  /** Флаги */
  CmRpRegExpFlagsPlaceholder = 219,
  /** В результатах совпадения доступны индексы: позиции начала и конца для всего совпадения и для каждой группы. */
  CmRpRegExpFlagDDescription = 220,
  /** Глобальная замена: обрабатываются все совпадения в тексте, а не только первое. Без него заменится только первое вхождение шаблона. */
  CmRpRegExpFlagGDescription = 221,
  /** Игнор регистра: "abc" совпадёт и с "ABC", и с "Abc" — высота букв не учитывается. */
  CmRpRegExpFlagIDescription = 222,
  /** Многострочность: якоря ^ и $ срабатывают в начале и конце каждой строки текста, а не только всего текста целиком. */
  CmRpRegExpFlagMDescription = 223,
  /** Точка захватывает переводы строк (dotAll): шаблон a.b совпадёт, даже если "a" и "b" разделены переводом строки. */
  CmRpRegExpFlagSDescription = 224,
  /** Юникод-режим: регулярка обрабатывается по правилам юникода — корректно работают кодовые точки вида \u{1F600} и суррогатные пары. */
  CmRpRegExpFlagUDescription = 225,
  /** Юникод-наборы: расширенные классы символов с пересечениями и вычитанием множеств. Несовместим с флагом u — вместе их выбрать нельзя. */
  CmRpRegExpFlagVDescription = 226,
  /** Позиционный поиск: совпадение ищется строго с текущей позиции (lastIndex), без сканирования дальше по тексту. */
  CmRpRegExpFlagYDescription = 227,
  /** Флаги u и v нельзя выбрать одновременно — JavaScript не допускает их вместе */
  CmRpRegExpFlagsUVConflict = 228,

  /** Индекс */
  CmRpLastIndex = 229,
  /** Флаг недоступен */
  CmRpRegExpFlagUnavailable = 230,

  /** Старый текст */
  CmEditorSlideChangeOldText = 231,
  /** Новый текст */
  CmEditorSlideChangeNewText = 232,
  /** Изменил: $u */
  CmEditorSlideChangeAuthor = 233,
  /** Удалить эту пометку */
  CmEditorSlideChangeRemove = 234,
  /** Разница */
  CmEditorSlideChangeDiff = 235,
  /** Удалить эту пометку? */
  CmEditorSlideChangeRemoveConfirm = 236,
  /** Было-стало */
  CmEditorSlideChangeBeforeAfter = 237,
  /** Скрытая */
  CmEditorComHidden = 238,
  /** Для подтверждения введите код $c */
  CmEditorAudioRemoveCodePrompt = 239,
  /** Открепить трек от песни? */
  CmEditorAudioDetachConfirm = 240,
  /** Данный трек используется в других песнях. Удалить безвозвратно? */
  CmEditorAudioDeleteUsedConfirm = 241,
  /** Недопустимый формат аудиофайла */
  CmEditorAudioUploadWrongExtension = 242,
  /** Аудиофайл слишком большой */
  CmEditorAudioUploadTooLarge = 243,
  /** Не удалось загрузить аудио */
  CmEditorAudioUploadFailed = 244,
  /** Скрыть песню "$n"? */
  CmEditorComHideConfirm = 245,
  /** Вернуть песню "$n" в общий доступ? */
  CmEditorComUnhideConfirm = 246,
  /** Глубокий поиск */
  CmEditorDeepSearch = 247,
  /** Разрешать символы в тексте */
  CmRpAllowSymbols = 248,
  /** Подсказка по тексту замены */
  CmRpReplaceToHelpTitle = 249,
  /** Подсказка по регулярному выражению */
  CmRpRegExpHelpTitle = 250,
  /** $r - $n */
  CmRpBareNamedGroupRef = 251,
  /** Неиспользуемая группа (?<$n> */
  CmRpUnusedNamedGroupError = 252,
  /** Удалена $d */
  CmEditorRemovedComSubtitle = 253,

  /** Строка трека */
  CmEditorToolTrackLine = 254,
  /** Трек меток */
  CmEditorToolTrackSrc = 255,
  /** Вид текста */
  CmEditorToolPreviewState = 256,
  /** Плеер показан */
  CmEditorPlayerShown = 257,
  /** Плеер скрыт */
  CmEditorPlayerHidden = 258,
  /** Скрытые блоки */
  CmEditorShowHiddenBlocks = 259,
  /** Скрытые блоки показаны */
  CmEditorShowHiddenBlocksShown = 260,
  /** Скрытые блоки скрыты */
  CmEditorShowHiddenBlocksHidden = 261,

  /** Служебный ключ сверки целостности словаря. */
  CheckKey = 262,
}
