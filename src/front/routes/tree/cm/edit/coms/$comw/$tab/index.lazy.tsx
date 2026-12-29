import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { CmEditorCompositionPage, useCmEditorCompositionNlSearchParam } from '$cm+editor/pages/CompositionPage';
import { cmEditorComTabCompositionNavs } from '$cm+editor/widgets/com-tab';
import { cmComLastOpenComwAtom } from '$cm/entities/com';
import { createLazyFileRoute } from '@tanstack/react-router';
import { useEffect } from 'react';
import { CmComWid } from 'shared/api';
import { extractNumber } from 'shared/utils';

export const Route = createLazyFileRoute('/cm/edit/coms/$comw/$tab/')({
  component: RouteComponent,
});

function RouteComponent() {
  const { tab, comw } = Route.useParams() as { comw: CmComWid; tab: keyof typeof cmEditorComTabCompositionNavs };
  const ccomw = extractNumber(comw);
  const checkAccess = useCheckUserAccessRights();
  useCmEditorCompositionNlSearchParam(tab);

  useEffect(() => {
    if (ccomw > 0) cmComLastOpenComwAtom.set(ccomw);
  }, [ccomw]);

  if (checkAccess(AccessRightRule.CmCom, CRUDOperation.R))
    return (
      <CmEditorCompositionPage
        tab={tab}
        ccomw={ccomw}
      />
    );
}
