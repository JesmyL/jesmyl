import { describe, expect, it } from 'vitest';
import { backLocaleError, backLocalePayload, translateBackTexts } from 'back/locales/back';
import { Langi } from 'shared/api';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { dashMessageSectionSeparator } from 'shared/model/index/visitsDashboard';
import { makeChangesMessage } from 'shared/utils/changesMessage';
import { frontErrorPushBodyMaxLength, makeFrontErrorReportContent } from './frontErrorReport.utils';
import { takeErrorPushSummary } from './errorPush';

const payload = backLocaleError(BackLocaleKey.CmComOrderParentNotFound, { p: 'Parent-1' });

/** Сообщение ровно в том виде, в каком его сохраняет onErrorMessage: payload склеен с секцией auth/visit. */
const errorMessage = `auth\ncom.editCom()\n\n${payload}${dashMessageSectionSeparator}https://example.com\n\n<code>{"url":"https://example.com"}</code>\n\n<code>{"login":"auth"}</code>\n\n\nАргументы:\n{"w":1}`;

describe('takeErrorPushSummary', () => {
  it('localizes the embedded payload and drops the auth/visit envelope with raw JSON', () => {
    const body = takeErrorPushSummary(errorMessage, Langi.Ru);

    expect(body).toContain('Не найден определённый родительский блок Parent-1');
    expect(body).not.toContain('{"title"');
    expect(body).not.toContain('1 {');
    expect(body).not.toContain('{"login"');
    expect(body).not.toContain('https://example.com');
    expect(body).not.toContain('Аргументы');
  });

  it('uses the recipient language for the payload text', () => {
    const body = takeErrorPushSummary(errorMessage, Langi.En);

    expect(body).toContain('The specified parent block Parent-1 was not found');
    expect(body).not.toContain('Не найден');
  });

  it('localizes a Changes envelope instead of pushing its raw JSON', () => {
    const body = takeErrorPushSummary(makeChangesMessage(payload, '<pre>diff</pre>'), Langi.En);

    expect(body).toBe('The specified parent block Parent-1 was not found');
    expect(body).not.toContain('{"t"');
    expect(body).not.toContain('diff');
  });

  it('keeps an envelope-less payload readable and drops the sender name line', () => {
    const body = takeErrorPushSummary(`auth\n${payload}`, Langi.Ru);

    expect(body).toBe('Не найден определённый родительский блок Parent-1');
  });

  it('keeps the push summary correct when the args label is a payload in the auth/visit section', () => {
    const argsLabelPayload = backLocalePayload(langi => translateBackTexts(langi, BackLocaleKey.DashArguments));
    const message = `auth\ncom.editCom()\n\n${payload}${dashMessageSectionSeparator}https://example.com\n\n<code>{"url":"https://example.com"}</code>\n\n${argsLabelPayload}\n\n{"w":1}`;
    const body = takeErrorPushSummary(message, Langi.En);

    expect(body).toContain('The specified parent block Parent-1 was not found');
    expect(body).not.toContain('Arguments');
    expect(body).not.toContain('{"title"');
  });
});

const makeReport = (message: string, stack?: string, url?: string) => ({ message, stack, url, isDuplicate: false });

describe('makeFrontErrorReportContent', () => {
  const url = 'https://example.com/page';

  it('composes the dash message and push body from message, stack and url lines', () => {
    const { dashMessage, pushBody } = makeFrontErrorReportContent(makeReport('Boom', 'at foo', url));

    expect(dashMessage).toBe(`Boom\n\nat foo\n\n${url}`);
    expect(pushBody).toBe(`Boom\nat foo\n${url}`);
  });

  it('omits the stack line when the report has no stack', () => {
    const { dashMessage, pushBody } = makeFrontErrorReportContent(makeReport('Boom', undefined, url));

    expect(dashMessage).toBe(`Boom\n\n${url}`);
    expect(pushBody).toBe(`Boom\n${url}`);
  });

  it('omits the url line when the report has no url', () => {
    const { dashMessage, pushBody } = makeFrontErrorReportContent(makeReport('Boom', 'at foo'));

    expect(dashMessage).toBe('Boom\n\nat foo');
    expect(pushBody).toBe('Boom\nat foo');
  });

  it('escapes html for the dash but strips tags and keeps line breaks for the push', () => {
    const { dashMessage, pushBody } = makeFrontErrorReportContent(makeReport('<b>Bad</b>', 'at <i>foo</i>', url));

    expect(dashMessage).toBe(`&lt;b&gt;Bad&lt;/b&gt;\n\nat &lt;i&gt;foo&lt;/i&gt;\n\n${url}`);
    expect(pushBody).not.toContain('<b>');
    expect(pushBody).not.toContain('<i>');
    expect(pushBody).toContain('Bad');
    expect(pushBody.split('\n')).toHaveLength(3);
  });

  it('truncates the push body to the max length with an ellipsis while keeping line breaks', () => {
    const { pushBody } = makeFrontErrorReportContent(makeReport('x'.repeat(600), 'stack', url));

    expect(pushBody).toHaveLength(frontErrorPushBodyMaxLength);
    expect(pushBody.endsWith('…')).toBe(true);
  });
});
