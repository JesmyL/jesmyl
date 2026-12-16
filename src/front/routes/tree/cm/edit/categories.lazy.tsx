import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { CmEditorCategoriesPage } from '$cm+editor/pages/CategoriesPage';
import { createLazyFileRoute } from '@tanstack/react-router';

export const Route = createLazyFileRoute('/cm/edit/categories')({
  component: RouteComponent,
});

function RouteComponent() {
  const checkAccess = useCheckUserAccessRights();
  if (checkAccess(AccessRightRule.CmCategory, CRUDOperation.R)) return <CmEditorCategoriesPage />;
}
