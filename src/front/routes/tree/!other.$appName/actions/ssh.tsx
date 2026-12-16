import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { createFileRoute } from '@tanstack/react-router';
import { Suspense, lazy } from 'react';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';

const LazySshPage = lazy(() => import('$index/pages/SshPage').then(module => ({ default: module.IndexSshPage })));

export const Route = createFileRoute('/!other/$appName/actions/ssh')({
  component: RouteComponent,
});

function RouteComponent() {
  const checkAccess = useCheckUserAccessRights();
  if (!checkAccess(AccessRightRule.GeneralAll)) return null;

  return (
    <Suspense fallback={null}>
      <LazySshPage />
    </Suspense>
  );
}
