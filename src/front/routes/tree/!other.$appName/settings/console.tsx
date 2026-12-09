import { useCheckUserAccessRightsInScope } from '#basis/lib/useCheckUserAccessRightsInScope';
import { createFileRoute } from '@tanstack/react-router';
import { Suspense, lazy } from 'react';

const LazyConsolePage = lazy(() =>
  import('$index/widgets/Console/ui/Console').then(module => ({ default: module.IndexConsolePage })),
);

export const Route = createFileRoute('/!other/$appName/settings/console')({
  component: RouteComponent,
});

function RouteComponent() {
  const checkAccess = useCheckUserAccessRightsInScope();
  if (!checkAccess('general', 'ALL')) return null;

  return (
    <Suspense fallback={null}>
      <LazyConsolePage />
    </Suspense>
  );
}
