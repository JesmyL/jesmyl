import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { CmEditorEventsPage } from '$cm+editor/pages/EventsPage';
import { createLazyFileRoute } from '@tanstack/react-router';

export const Route = createLazyFileRoute('/cm/edit/events')({
  component: RouteComponent,
});

function RouteComponent() {
  const checkAccess = useCheckUserAccessRights();
  if (checkAccess(AccessRightRule.CmEvents, CRUDOperation.R)) return <CmEditorEventsPage />;
}
