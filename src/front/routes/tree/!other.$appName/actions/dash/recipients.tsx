import { createFileRoute } from '@tanstack/react-router';
import { Suspense, lazy } from 'react';

const LazyReportRecipientsPage = lazy(() =>
  import('$index/pages/ReportRecipientsPage').then(module => ({ default: module.IndexReportRecipientsPage })),
);

export const Route = createFileRoute('/!other/$appName/actions/dash/recipients')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <Suspense fallback={null}>
      <LazyReportRecipientsPage />
    </Suspense>
  );
}
