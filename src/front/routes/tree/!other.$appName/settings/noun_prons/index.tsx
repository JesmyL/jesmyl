import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { createFileRoute } from '@tanstack/react-router';
import { Suspense, lazy } from 'react';

const LazyNounPronsRedactorPage = lazy(() =>
  import('$index/pages/NounPronsRedactorPage').then(module => ({ default: module.IndexNounPronsRedactorPage })),
);

export const Route = createFileRoute('/!other/$appName/settings/noun_prons/')({
  component: RouteComponent,
});

function RouteComponent() {
  const checkAccess = useCheckUserAccessRights();
  if (checkAccess(AccessRightRule.GeneralAll))
    return (
      <Suspense fallback={null}>
        <LazyNounPronsRedactorPage />
      </Suspense>
    );
}
