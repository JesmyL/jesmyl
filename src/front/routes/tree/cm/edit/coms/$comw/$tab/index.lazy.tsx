import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { CmEditorCompositionPage, useCmEditorCompositionNlSearchParam } from '$cm+editor/pages/CompositionPage';
import { cmEditorComTabCompositionNavs } from '$cm+editor/widgets/com-tab';
import { createLazyFileRoute } from '@tanstack/react-router';
import { CmComWid } from 'shared/api';
import { extractNumber } from 'shared/utils';

export const Route = createLazyFileRoute('/cm/edit/coms/$comw/$tab/')({
  component: RouteComponent,
});

function RouteComponent() {
  const { tab, comw } = Route.useParams() as { comw: CmComWid; tab: keyof typeof cmEditorComTabCompositionNavs };
  const checkAccess = useCheckUserAccessRights();
  useCmEditorCompositionNlSearchParam(tab);

  if (checkAccess(AccessRightRule.CmCom, CRUDOperation.R))
    return (
      <CmEditorCompositionPage
        tab={tab}
        ccomw={extractNumber(comw)}
      />
    );
}
