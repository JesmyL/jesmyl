import { translateBase } from '#basis/locale';
import { makeFrontErrorReport } from '#basis/lib/frontErrorReport.utils';
import { makeToastKOMoodConfig, makeToastOKMoodConfig } from '#shared/ui/modal';
import { SendButtonContentMaker } from '#shared/ui/sends/send-button-content-maker/maker';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { indexTsjrpcClientMethods } from '$index/shared/tsjrpc/tsjrpc.methods';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { toast } from 'sonner';
import { takeErrorReportParts } from '../lib/error.utils';

export const ErrorSendReportButton = ({ error }: { error: unknown }) => {
  const { message, stack } = takeErrorReportParts(error);

  return (
    <SendButtonContentMaker
      onSend={async () => {
        const report = makeFrontErrorReport(message, stack);
        if (report.isDuplicate) return;
        await indexTsjrpcClientMethods.reportFrontError(report);
      }}
      onSuccess={() => {
        toast(translateBase(BaseLocaleKey.ErrorReportSent), makeToastOKMoodConfig());
      }}
      onFailure={errorMessage => {
        toast(errorMessage, makeToastKOMoodConfig());
      }}
      content={(onClick, _error, isLoading) => (
        <TheIconButton
          icon="Sent"
          disabled={isLoading}
          isLoading={isLoading}
          onClick={onClick}
        />
      )}
    />
  );
};
