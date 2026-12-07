import { Langi } from 'shared/api';
import { dashMessageSectionSeparator } from 'shared/model/index/visitsDashboard';
import { makeChangesMessage, parseChangesMessage } from 'shared/utils/changesMessage';
import { checkIsString } from 'shared/utils/checkIs';
import {
  type BackLocaleErrorPayload,
  localizeBackLocalePayloads,
  mapBackLocalePayloadSegments,
  takeBackLocaleErrorTitleHtml,
  takeBackLocaleErrorTitleText,
} from 'shared/utils/locale/backLocaleError';
import { makeDiffSectionHtml } from 'shared/utils/textDiff';

/** HTML заголовка payload: готовый дифф из `intr.j` сохраняется, остальной текст экранируется. */
const makePayloadHtml = (payload: BackLocaleErrorPayload, langi = Langi.Ru) => {
  const titleText = takeBackLocaleErrorTitleText(payload, langi);

  if (checkIsString(payload.intr?.j)) {
    const legacyDiffHtml = makeDiffSectionHtml(titleText, false, true);
    if (legacyDiffHtml !== null) return legacyDiffHtml;
  }

  return takeBackLocaleErrorTitleHtml(payload, langi);
};

const localizeSection = (section: string, langi = Langi.Ru) => {
  const changes = parseChangesMessage(section);
  if (changes) return makeChangesMessage(localizeBackLocalePayloads(changes.t, langi), changes.d ?? '');

  const legacyDiffHtml = makeDiffSectionHtml(section);
  if (legacyDiffHtml !== null) return legacyDiffHtml;

  return mapBackLocalePayloadSegments(section, payload => makePayloadHtml(payload, langi));
};

/**
 * Готовит сохранённое сообщение дашборда к показу на языке зрителя: payload заменяется готовым текстом,
 * у конверта Changes локализуется заголовок, а legacy-секции диффа превращаются в готовый HTML.
 */
export const makeDashMessageForViewer = (message: string, langi = Langi.Ru) =>
  message
    .split(dashMessageSectionSeparator)
    .map(section => localizeSection(section, langi))
    .join(dashMessageSectionSeparator);
