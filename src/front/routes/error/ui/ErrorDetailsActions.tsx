import { CopyTextButton } from '#shared/ui/CopyTextButton';
import { ErrorSendReportButton } from './ErrorSendReportButton';

export const ErrorDetailsActions = ({ error, errorText }: { error: unknown; errorText: string }) => (
  <>
    <CopyTextButton text={errorText} />
    <ErrorSendReportButton error={error} />
  </>
);
