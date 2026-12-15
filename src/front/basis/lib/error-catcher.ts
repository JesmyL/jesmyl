import { makeFrontErrorLogAppender } from './front-error-log.utils';
import { reportFrontError } from './reportFrontError.utils';

type FrontErrorLogAppender = ReturnType<typeof makeFrontErrorLogAppender>;

let appendErrorLine: FrontErrorLogAppender | nil = null;

const attachUncaughtErrorReporters = () => {
  window.onerror = function myErrorHandler(errorMessage, url, lineNumber, columnNumber, error) {
    reportFrontError(`${errorMessage}`, error?.stack ?? `${url}:${lineNumber}:${columnNumber}`);

    if (appendErrorLine == null) return false;

    const div = appendErrorLine(`${error?.stack || ''}\n${errorMessage}\n\n${url}\n\nline:${lineNumber}`, 'red');
    let clicks = 7;
    div.onclick = () => {
      if (clicks-- === 0) div.innerText += `\n\n\n${window.location.href}\n\nlocation`;
    };

    return false;
  };

  window.addEventListener('unhandledrejection', event => {
    const errorReason = event.reason;
    const reasonText = `${errorReason}`;
    // '#closed' — отклонение soki-запросов при обрыве соединения; такие ошибки полностью игнорируются (решение разработчика).
    if (reasonText.includes('#closed')) return;
    reportFrontError(reasonText, errorReason instanceof Error ? errorReason.stack : undefined);

    appendErrorLine?.(
      `[Async Error]\n${errorReason?.stack || errorReason?.message || errorReason}\n\nURL: ${window.location.href}`,
      'orange',
    );
  });
};

const attachDomLogger = () => {
  const container = document.getElementById('error-log-list');
  if (container == null) return;

  appendErrorLine = makeFrontErrorLogAppender(container);
};

export const logFrontErrors = () => {
  attachUncaughtErrorReporters();
  attachDomLogger();
};
