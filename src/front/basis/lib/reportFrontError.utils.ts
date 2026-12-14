import { indexTsjrpcClientMethods } from '$index/shared/tsjrpc/tsjrpc.methods';
import { emptyFunc } from 'shared/utils';
import { makeFrontErrorReport } from './frontErrorReport.utils';

export const reportFrontError = (message: string, stack: string | nil) => {
  const report = makeFrontErrorReport(message, stack);
  if (report.isDuplicate) return;

  indexTsjrpcClientMethods.reportFrontError(report).catch(emptyFunc);
};
