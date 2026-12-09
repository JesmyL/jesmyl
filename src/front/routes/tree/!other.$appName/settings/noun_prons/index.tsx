import { useCheckUserAccessRightsInScope } from '#basis/lib/useCheckUserAccessRightsInScope';
import { createFileRoute } from '@tanstack/react-router';
import { Suspense, lazy } from 'react';

const LazyNounPronsRedactorPage = lazy(() =>
  import('$index/pages/NounPronsRedactorPage').then(module => ({ default: module.IndexNounPronsRedactorPage })),
);

export const Route = createFileRoute('/!other/$appName/settings/noun_prons/')({
  component: RouteComponent,
});

function RouteComponent() {
  const checkAccess = useCheckUserAccessRightsInScope();
  if (checkAccess('general', 'ALL'))
    return (
      <Suspense fallback={null}>
        <LazyNounPronsRedactorPage />
      </Suspense>
    );
}
