import { CmComWid } from 'shared/api';
import { CmSmartSearchFilterAction } from './cmSmartSearchFilter.model';

export const makeCmSmartSearchFilterAction =
  (takeComws: () => Promise<CmComWid[]>): CmSmartSearchFilterAction =>
  async () => ({ comws: await takeComws() });
