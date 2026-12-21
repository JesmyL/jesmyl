import { IExportableCom } from 'shared/api';

export const stripComSlideChanges = (com: IExportableCom): IExportableCom => {
  const next = { ...com };
  delete next.sc;
  return next;
};
