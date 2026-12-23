import { validateScheduleSearch } from '#widgets/schedule/complect/makeScheduleRoute';
import { Global } from '@emotion/react';
import { createFileRoute, Outlet } from '@tanstack/react-router';
import { blockCmGlobalCss } from 'shared/values/cm/block-kinds/BlockKindsProvider';

export const Route = createFileRoute('/!other/$appName/schs')({
  component: RouteComponent,
  validateSearch: validateScheduleSearch,
});

function RouteComponent() {
  return (
    <>
      <Outlet />
      <Global styles={blockCmGlobalCss} />
    </>
  );
}
