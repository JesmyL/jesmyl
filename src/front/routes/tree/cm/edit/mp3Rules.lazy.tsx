import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { CmEditorMp3RulesPage } from '$cm+editor/pages/Mp3RulesPage';
import { createLazyFileRoute } from '@tanstack/react-router';

export const Route = createLazyFileRoute('/cm/edit/mp3Rules')({
  component: RouteComponent,
});

function RouteComponent() {
  const checkAccess = useCheckUserAccessRights();
  if (checkAccess(AccessRightRule.CmMp3Rules, CRUDOperation.R)) return <CmEditorMp3RulesPage />;
}
