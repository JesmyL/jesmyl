import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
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
  const checkAccess = useCheckUserAccessRights();

  if (!checkAccess(AccessRightRule.DashVisitsDashboard)) return null;

  return <ReportRecipientsBody />;
};
