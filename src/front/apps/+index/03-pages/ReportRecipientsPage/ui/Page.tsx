import { useCheckUserAccessRightsInScope } from '#basis/lib/useCheckUserAccessRightsInScope';
import { translateEditorBase } from '#basis/locale';
import { PageContainerConfigurer } from '#shared/ui/phase-container/PageContainerConfigurer';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { IndexReportRecipientsSection } from './ReportRecipients';

const ReportRecipientsBody = () => (
  <PageContainerConfigurer
    className=""
    headTitle={translateEditorBase(EditorLocaleKey.VisitsReportRecipients)}
    content={<IndexReportRecipientsSection />}
  />
);

export const IndexReportRecipientsPage = () => {
  const checkAccess = useCheckUserAccessRightsInScope();

  if (!checkAccess('dash', 'DASH')) return null;

  return <ReportRecipientsBody />;
};
