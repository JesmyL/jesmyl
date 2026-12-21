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
  /** Известные ресурсы: */
  CmEditorKnownResources = 62,
  /** MP3 */
  CmEditorMp3 = 63,
  /** Ё-Е правила */
  CmEditorYoYeRules = 64,
  /** Ударов в минуту */
  CmEditorBeatsPerMinute = 65,
  /** Redirect */
  CmEditorRedirect = 66,
  /** Query (mp3): */
  CmEditorQueryMp3 = 67,
  /** Аттрибут с URL (mp3): */
  CmEditorAttributeUrlMp3 = 68,
  /** Аттрибут (текст): */
  CmEditorAttributeText = 69,
  /** Замена в строке URL (RegExp): */
  CmEditorReplaceUrlRegExp = 70,
  /** Заменить в строке URL (на текст): */
  CmEditorReplaceUrlText = 71,
  /** Песня не воспроизводилась */
  CmEditorComNotPlayed = 72,
  /** Не нашлось некорректного времени */
  CmEditorNoIncorrectTime = 73,
  /** Такой URL-адрес уже есть */
  CmEditorUrlAlreadyExists = 74,
  /** Ссылка должна начинаться с https:// */
  CmEditorUrlMustBeHttps = 75,
  /** Ссылка должна быть на корень сайта (без $u) */
  CmEditorUrlMustBeRoot = 76,
  /** Невалидный URL-адрес */
  CmEditorInvalidUrl = 77,
  /** Редирект должен быть на известный ресурс */
  CmEditorRedirectKnown = 78,
  /** Неизвестный источник */
  CmEditorUnknownSource = 79,
  /** Редактор MP3 правил */
  CmEditorMp3RulesEditor = 80,
  /** Новое правило */
  CmEditorNewRule = 81,
  /** Проверить */
  CmEditorCheck = 82,
  /** Применить */
  CmEditorApply = 83,
  /** Новое значение */
  CmEditorNewValue = 84,
  /** Сброс */
  CmEditorReset = 85,
  /** Сбросить повторения блока "$h"? */
  CmEditorResetRepeats = 86,
  /** Очистить собственные правила повторения? */
  CmEditorClearOwnRepeats = 87,
  /** Удалить ссылку? */
  CmEditorRemoveReference = 88,
  /** Переместить (удалить из этой группы) */
  CmEditorMoveOutGroup = 89,
  /** Статистика использования */
  CmEditorStatistics = 90,
  /** Этот список уже загружен */
  CmEditorListLoaded = 91,
  /** Удалить эту запись? */
  CmEditorRemoveRecord = 92,
  /** Обновил: */
  CmEditorUpdatedBy = 93,
  /** Следующий блок - продолжение */
  CmEditorNextIsContinuation = 94,
  /** Удалить блок */
  CmEditorDeleteBlock = 95,
  /** Скрыть блок */
  CmEditorHideBlock = 96,
  /** Показать блок */
  CmEditorShowBlock = 97,
  /** Скрыть блок $h? */
  CmEditorHideBlockConfirm = 98,
  /** Ссылка на $h */
  CmEditorLinkToBlock = 99,
  /** Текстовый блок для блока */
  CmEditorTextForBlock = 100,
  /** Скрывать в свёрнутом режиме */
  CmEditorHideInCollapsed = 101,
  /** Показывать в свёрнутом режиме */
  CmEditorShowInCollapsed = 102,
  /** $h будет тут */
  CmEditorBlockWillBeHere = 103,
  /** Убрать название блока */
  CmEditorRemoveBlockName = 104,
  /** Вернуть название блока */
  CmEditorRestoreBlockName = 105,
  /** Установить смену типа тональности */
  CmEditorSetTonalitySwitch = 106,
  /** Снять смену типа тональности */
  CmEditorRemoveTonalitySwitch = 107,
  /** В этом блоке и после него тип тональности будет */
  CmEditorTonalityTypeWillBe = 108,
  /** диезный */
  CmEditorSharp = 109,
  /** бемольный */
  CmEditorFlat = 110,
  /** Тип тональности - */
  CmEditorTonalityTypeIs = 111,
  /** Тональность — $t */
  CmEditorComTonalityLabel = 112,
  /** Песня не проигрывается */
  CmEditorComNotPlaying = 113,
  /** При переименовании привязка к блоку будет утеряна */
  CmEditorRenameUnbinds = 114,
  /** Удалить точку $t? */
  CmEditorRemovePoint = 115,
  /** Новый блок */
  CmEditorNewBlock = 116,
  /** Следующий этап */
  CmEditorNextStage = 117,
  /** Др. набор */
  CmEditorOtherSet = 118,
  /** Показывать другие метки */
  CmEditorShowOtherMarks = 119,
  /** Лад $n */
  CmEditorFretNumber = 120,
  /** Редактирование интерпретации для мероприятия */
  CmEditorInterpretationEdit = 121,
  /** включать библейские слова */
  CmEditorIncludeBibleWords = 122,
  /** Отправить $n слово */
  CmEditorSendWords = 123,
  /** Это действие повлечёт за собой уничтожение аппликатуры в данном блоке. */
  CmEditorAppliqueDestroyed = 124,
  /** innerHTML (Не innerText): */
  CmEditorHtmlMode = 125,
  /** Категории */
  CmEditorCategories = 126,
  /** Создать категорию */
  CmEditorCategoryCreate = 127,
  /** Вид категории */
  CmEditorCategoryKind = 128,
  /** Название категории */
  CmEditorCategoryTitle = 129,
  /** Песен: $c */
  CmEditorCategoryComsCount = 130,
  /** Редактировать категорию */
  CmEditorCategoryEdit = 131,
  /** Удалённые категории */
  CmEditorRemovedCats = 132,
  /** Посмотреть JSON */
  LookJSON = 133,
  /** Вернуться к редактированию */
  BackToEdit = 134,

  /** Вид нельзя изменить: в категории есть песни */
  CmEditorCategoryKindLocked = 135,
  /** Удалить $x */
  DeleteX = 136,
  /** Изменений нет */
  NoChanges = 137,
  /** Отправить $s */
  ToSendSomething = 138,
  /** Некорректное название */
  IncorrectName = 139,
  /** Тексты */
  Texts = 140,
  /** Много строк */
  ManyLines = 141,
  /** Максимальное количество строк */
  MaximumLinesCount = 142,
  /** Мало строк */
  FewLines = 143,
  /** Сборники */
  Collections = 144,
  /** Запрещено */
  Denied = 145,
  /** Язык */
  Language = 146,

  /** Дашборд */
  VisitsDashboard = 147,
  /** Онлайн */
  VisitsOnline = 148,
  /** Визитов сегодня */
  VisitsToday = 149,
  /** Уникальных посетителей */
  VisitsUnique = 150,
  /** Посещения за сегодня, по часам */
  VisitsTodayByHour = 151,
  /** Поддержка */
  VisitsSupport = 152,
  /** Лог */
  VisitsLog = 153,
  /** Ошибки */
  VisitsErrors = 154,
  /** аноним */
  VisitsAnonymous = 155,
  /** Отметить прочитанным */
  VisitsMarkAllRead = 156,
  /** Загрузить более старые */
  VisitsOlderMessages = 157,
  /** Система */
  VisitsSystem = 158,
  /** $f-$t - $c посещений */
  VisitsHourPeriod = 159,
  /** История посещений */
  VisitsHistory = 160,
  /** Дни */
  VisitsPeriodDay = 161,
  /** Недели */
  VisitsPeriodWeek = 162,
  /** Месяцы */
  VisitsPeriodMonth = 163,
  /** Годы */
  VisitsPeriodYear = 164,
  /** $l - $c посещений */
  VisitsHistoryCount = 165,
  /** Средние посещения */
  VisitsAverage = 166,
  /** $l - $c в среднем в день */
  VisitsAveragePeriod = 167,
  /** Визиты */
  VisitsVisitErrors = 168,
  /** $u уникальных, $v посещений */
  VisitsAnonSummary = 169,
  /** Визиты по версиям */
  VisitsVersions = 170,
  /** Минимальные версии по дням */
  VisitsMinVersions = 171,
  /** Отправить отчёт на e-mail */
  VisitsSendReport = 172,
  /** Отправлено на $e */
  VisitsReportSent = 173,
  /** Онлайн по часам */
  VisitsOnlineByHour = 174,
  /** $f-$t - мин $n — макс $x */
  VisitsOnlineHourPeriod = 175,
  /** Изменения */
  VisitsChanges = 176,
  /** Получатели отчёта */
  VisitsReportRecipients = 177,
  /** Список получателей сохранён */
  VisitsRecipientsSaved = 178,
  /** Не отправлено: $e */
  VisitsReportNotSent = 179,
  /** Удалить получателя $e из списка? */
  VisitsReportRecipientRemoveConfirm = 180,
  /** Проверка PUSH-уведомлений */
  PushCheck = 181,
  /** Копировать из «$t» */
  CmEditBroadcastCopyNl = 182,
  /** Отчёт */
  VisitsReportKindReport = 183,
  /** Простой сервисов */
  VisitsReportKindWatchdog = 184,

  /** Сделать $n-ю часть ссылки на $h видимой/невидимой? */
  CmEditorLinkPartVisibility = 185,
  /** URL-адрес или URL-адрес: */
  CmEditorUrlText = 186,
  /** Вставить новый блок в самое начало/сюда? */
  CmEditorInsertNewBlock = 187,
  /** Сделать песню бемольной/диезной? */
  CmEditorComTone = 188,
  /** Правило замены невалидно */
  CmRpInvalidRule = 189,

  /** @deprecated 1384 */
  CmRpTextMode = 190,
  /** @deprecated 1384 */
  CmRpTrackTextMode = 191,
  /** Текст песни */
  CmRpScopeSimpleText = 192,
  /** @deprecated 1384 */
  CmRpScopeTrackSlides = 193,
  /** Добавить правило */
  CmRpAddRule = 194,
  /** Удалить правило замены? */
  CmRpRemoveRule = 195,
  /** Трек */
  CmRpTracks = 196,
  /** Регулярное выражение */
  CmRpRegExp = 197,
  /** Заменить на */
  CmRpReplaceTo = 198,
  /** Некорректная опция замены текста: $v */
  CmRpInvalidOption = 199,
  /** Правила замены текста сохранены */
  CmRpRulesSaved = 200,
  /** Не удалось загрузить предпросмотр */
  CmRpPreviewError = 201,
  /** Блок $b */
  CmRpBlock = 202,
  /** Выберите блоки песни, к которым применится правило */
  CmRpSelectOrders = 203,
  /** Замены */
  CmRpPreviewStateDiff = 204,
  /** Итог */
  CmRpPreviewStateText = 205,
  /** Оригинал */
  CmRpPreviewStateOriginal = 206,
  /** Отключить правило */
  CmRpDisableRule = 207,
  /** Включить правило */
  CmRpEnableRule = 208,
  /** Присутствуют ошибки */
  CmRpHasErrors = 209,
  /** Изменений не происходит */
  CmRpNoChanges = 210,
  /** Правило отключено */
  CmRpRuleDisabled = 211,
  /** Блокирующих ошибок не осталось. Можно разблокировать это правило */
  CmRpNoErrorsLeft = 212,
  /** Разблокировать */
  CmRpUnlockRule = 213,
  /** $n-й повтор / Не повторение */
  CmEditorRepeatNumber = 214,
  /** Основной */
  CmRpMainLine = 215,
  /** Переименовать */
  CmEditorRenameMark = 216,
  /** Закрепить */
  CmEditorPinMark = 217,
  /** @deprecated 1386 */
  CmEditorMakePlaceholder = 218,
  /** Добавить плейсхолдер к этому слайду */
  CmEditorAddPlaceholderToSlide = 219,
  /** Не ссылка */
  CmEditorUnsetAnchor = 220,
  /** Сделать ссылкой */
  CmEditorMakeAnchor = 221,
  /** Создать собственную аппликатуру? */
  CmEditorCreateOwnApplikatura = 223,
  /** Удалить собственную аппликатуру? */
  CmEditorRemoveOwnApplikatura = 224,
  /** У ссылки нет собственной аппликатуры */
  CmEditorLinkNoOwnApplikatura = 225,
  /** Аппликатура полностью повторяет оригинальную. Собственную можно удалить */
  CmEditorOwnApplikaturaRepeatsOriginal = 226,
  /** Индексы совпадений */
  CmRpRegExpFlagD = 227,
  /** Глобальная замена */
  CmRpRegExpFlagG = 228,
  /** Игнор высоты букв */
  CmRpRegExpFlagI = 229,
  /** Многострочность (^ и $ на каждой строке) */
  CmRpRegExpFlagM = 230,
  /** Точка захватывает переводы строк */
  CmRpRegExpFlagS = 231,
  /** Юникод-режим */
  CmRpRegExpFlagU = 232,
  /** Юникод-наборы */
  CmRpRegExpFlagV = 233,
  /** Совпадение только с текущей позиции */
  CmRpRegExpFlagY = 234,
  /** Флаги */
  CmRpRegExpFlagsPlaceholder = 235,
  /** В результатах совпадения доступны индексы: позиции начала и конца для всего совпадения и для каждой группы. */
  CmRpRegExpFlagDDescription = 236,
  /** Глобальная замена: обрабатываются все совпадения в тексте, а не только первое. Без него заменится только первое вхождение шаблона. */
  CmRpRegExpFlagGDescription = 237,
  /** Игнор регистра: "abc" совпадёт и с "ABC", и с "Abc" — высота букв не учитывается. */
  CmRpRegExpFlagIDescription = 238,
  /** Многострочность: якоря ^ и $ срабатывают в начале и конце каждой строки текста, а не только всего текста целиком. */
  CmRpRegExpFlagMDescription = 239,
  /** Точка захватывает переводы строк (dotAll): шаблон a.b совпадёт, даже если "a" и "b" разделены переводом строки. */
  CmRpRegExpFlagSDescription = 240,
  /** Юникод-режим: регулярка обрабатывается по правилам юникода — корректно работают кодовые точки вида \u{1F600} и суррогатные пары. */
  CmRpRegExpFlagUDescription = 241,
  /** Юникод-наборы: расширенные классы символов с пересечениями и вычитанием множеств. Несовместим с флагом u — вместе их выбрать нельзя. */
  CmRpRegExpFlagVDescription = 242,
  /** Позиционный поиск: совпадение ищется строго с текущей позиции (lastIndex), без сканирования дальше по тексту. */
  CmRpRegExpFlagYDescription = 243,
  /** Флаги u и v нельзя выбрать одновременно — JavaScript не допускает их вместе */
  CmRpRegExpFlagsUVConflict = 244,

  /** Индекс */
  CmRpLastIndex = 246,
  /** Флаг недоступен */
  CmRpRegExpFlagUnavailable = 247,

  /** Старый текст */
  CmEditorSlideChangeOldText = 248,
  /** Новый текст */
  CmEditorSlideChangeNewText = 249,
  /** Изменил: $u */
  CmEditorSlideChangeAuthor = 250,
  /** Удалить эту пометку */
  CmEditorSlideChangeRemove = 251,
  /** Разница */
  CmEditorSlideChangeDiff = 252,
  /** Удалить эту пометку? */
  CmEditorSlideChangeRemoveConfirm = 253,
  /** Было-стало */
  CmEditorSlideChangeBeforeAfter = 254,

  /** Служебный ключ сверки целостности словаря. */
  CheckKey = 255,
}
