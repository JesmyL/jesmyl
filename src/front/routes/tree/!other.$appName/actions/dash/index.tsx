import { createFileRoute } from '@tanstack/react-router';
import { Suspense, lazy } from 'react';

const LazyVisitsDashboardPage = lazy(() =>
  import('$index/pages/VisitsDashboardPage').then(module => ({ default: module.IndexVisitsDashboardPage })),
);

export const Route = createFileRoute('/!other/$appName/actions/dash/')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <Suspense fallback={null}>
      <LazyVisitsDashboardPage />
    </Suspense>
  );
}
