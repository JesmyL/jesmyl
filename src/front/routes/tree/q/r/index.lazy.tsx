import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { QuestionerBlankListPage } from '$q/pages/BlankListPage/ui/Page';
import { createLazyFileRoute } from '@tanstack/react-router';

export const Route = createLazyFileRoute('/q/r/')({
  component: RouteComponent,
});

export function RouteComponent() {
  const checkAccess = useCheckUserAccessRights();

  if (!checkAccess(AccessRightRule.QEditor, CRUDOperation.U)) return;

  return <QuestionerBlankListPage />;
}
