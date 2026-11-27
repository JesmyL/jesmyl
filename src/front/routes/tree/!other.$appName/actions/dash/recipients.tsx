import { IndexReportRecipientsPage } from '$index/pages/ReportRecipientsPage';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/!other/$appName/actions/dash/recipients')({
  component: RouteComponent,
});

function RouteComponent() {
  return <IndexReportRecipientsPage />;
}
