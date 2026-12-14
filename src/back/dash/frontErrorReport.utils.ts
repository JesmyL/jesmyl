import { makeRegExp } from 'regexpert';
import type { FrontErrorReport } from 'shared/api';
import { escapeHtmlLazy } from 'shared/utils/string.utils';

export const frontErrorPushBodyMaxLength = 500;

const pushHtmlTagReg = makeRegExp('/<[^>]*>/g');

const takePlainPushLine = (line: string | nil) => line?.replace(pushHtmlTagReg, ' ').trim() || null;

export const makeFrontErrorReportContent = (report: FrontErrorReport, url: string | nil) => {
  const escapeHtml = escapeHtmlLazy();
  const dashMessage = [report.message, report.stack, url]
    .flatMap(line => (line ? [escapeHtml(line)] : []))
    .join('\n\n');
  const pushBodyText = [report.message, report.stack, url]
    .flatMap(line => {
      const plainLine = takePlainPushLine(line);
      return plainLine ? [plainLine] : [];
    })
    .join('\n');
  const pushBody =
    pushBodyText.length > frontErrorPushBodyMaxLength
      ? `${pushBodyText.slice(0, frontErrorPushBodyMaxLength - 1)}…`
      : pushBodyText;

  return { dashMessage, pushBody };
};
