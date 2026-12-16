import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { createFileRoute } from '@tanstack/react-router';
import { Suspense, lazy } from 'react';

const LazyConsolePage = lazy(() =>
  import('$index/widgets/Console/ui/Console').then(module => ({ default: module.IndexConsolePage })),
);

export const Route = createFileRoute('/!other/$appName/settings/console')({
  component: RouteComponent,
});

function RouteComponent() {
  const checkAccess = useCheckUserAccessRights();
  if (!checkAccess(AccessRightRule.GeneralAll)) return null;

  return (
    <Suspense fallback={null}>
      <LazyConsolePage />
    </Suspense>
  );
}
