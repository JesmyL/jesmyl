import { useCheckUserAccessRightsInScope } from '#basis/lib/useCheckUserAccessRightsInScope';
import { createFileRoute } from '@tanstack/react-router';
import { Suspense, lazy } from 'react';

const LazyUserListPage = lazy(() =>
  import('$index/pages/UserListPage/ui/UserListPage').then(module => ({ default: module.IndexUserListPage })),
);

export const Route = createFileRoute('/!other/$appName/actions/users')({
  component: RouteComponent,
});

// Страница прав доступа в разделе «Взаимодействие»: пускаем только при полном доступе general.ALL.
function RouteComponent() {
  const checkAccess = useCheckUserAccessRightsInScope();
  if (checkAccess('general', 'ALL'))
    return (
      <Suspense fallback={null}>
        <LazyUserListPage />
      </Suspense>
    );
}
