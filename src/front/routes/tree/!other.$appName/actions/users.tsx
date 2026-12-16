import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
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
  const checkAccess = useCheckUserAccessRights();
  if (checkAccess(AccessRightRule.GeneralAll))
    return (
      <Suspense fallback={null}>
        <LazyUserListPage />
      </Suspense>
    );
}
