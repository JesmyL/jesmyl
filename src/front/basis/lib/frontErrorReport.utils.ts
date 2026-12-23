import type { FrontErrorReport } from 'shared/api';
import { howMillisecondsInMin } from 'shared/const/ms';

const duplicateTtl = howMillisecondsInMin * 10;
const sentFrontErrors = new Map<string, number>();

const pruneExpiredFrontErrors = (now: number) => {
  sentFrontErrors.forEach((sentAt, key) => {
    if (now - sentAt < duplicateTtl) return;
    sentFrontErrors.delete(key);
  });
};

export const registerFrontErrorAndCheckDuplicate = (message: string, stack: string | nil) => {
  const now = Date.now();
  pruneExpiredFrontErrors(now);

  const key = JSON.stringify([message, stack, location.href]);
  if (sentFrontErrors.has(key)) return true;

  sentFrontErrors.set(key, now);
  return false;
};

export const makeFrontErrorReport = (message: string, stack: string | nil): FrontErrorReport => ({
  message,
  stack: stack ?? undefined,
  url: location.href,
  isDuplicate: registerFrontErrorAndCheckDuplicate(message, stack),
});
