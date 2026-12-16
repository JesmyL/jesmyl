import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { CmEditorCompositionsPage } from '$cm+editor/pages/CompositionsPage';
import { createLazyFileRoute } from '@tanstack/react-router';

export const Route = createLazyFileRoute('/cm/edit/coms/')({
  component: RouteComponent,
});

function RouteComponent() {
  const checkAccess = useCheckUserAccessRights();

  if (checkAccess(AccessRightRule.CmCom)) return <CmEditorCompositionsPage />;
}
