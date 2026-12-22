import { SokiAuthLogin } from 'shared/api';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { cmScheduleEventProblemFilterKeys } from './cmScheduleEventProblemFilterKeys';
import { takeReadableSmartSearchFilterKeys } from './takeReadableSmartSearchFilterKeys';

export const takeCmScheduleEventReadableFilterKeys = (login: SokiAuthLogin | nil): Promise<BackLocaleKey[]> =>
  takeReadableSmartSearchFilterKeys(cmScheduleEventProblemFilterKeys, login);
