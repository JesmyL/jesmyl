import { Langi } from 'shared/api';
import { langCodeDict } from 'shared/const/+locale';
import { checkIsArray, checkIsNumber, checkIsObject, checkIsString } from 'shared/utils/checkIs';
import { type JsonString, jsonParse } from 'shared/utils/utils';

export type IndexVisitsDashboardVisit = {
  deviceId: string;
  deviceEmoji: string;
  urls: string[];
  version: number;
  agent: string;
  langi: Langi;
};

const checkIsLangi = (it: unknown): it is Langi => checkIsNumber(it) && it in langCodeDict;

const checkIsStringArray = (it: unknown): it is string[] => checkIsArray(it) && it.every(checkIsString);

export const takeIndexVisitsDashboardVisit = (raw: string): IndexVisitsDashboardVisit | null => {
  if (!raw) return null;

  let parsed: unknown;

  try {
    parsed = jsonParse<unknown>(raw as JsonString<unknown>);
  } catch {
    return null;
  }

  if (!checkIsObject(parsed)) return null;

  const { deviceId, deviceEmoji, urls, version, agent, langi } = parsed;

  if (!checkIsString(deviceId) || !checkIsString(deviceEmoji) || !checkIsString(agent)) return null;
  if (!checkIsNumber(version) || !checkIsLangi(langi) || !checkIsStringArray(urls)) return null;

  return { deviceId, deviceEmoji, urls, version, agent, langi };
};
