import { useIsTopUser } from '$index/shared/state';
import { createFileRoute } from '@tanstack/react-router';
import { Suspense, lazy } from 'react';

const LazySshPage = lazy(() => import('$index/pages/SshPage').then(module => ({ default: module.IndexSshPage })));

export const Route = createFileRoute('/!other/$appName/actions/ssh')({
  component: RouteComponent,
});

function RouteComponent() {
  const isTopUser = useIsTopUser();
  if (!isTopUser) return null;

  return (
    <Suspense fallback={null}>
      <LazySshPage />
    </Suspense>
  );
}
