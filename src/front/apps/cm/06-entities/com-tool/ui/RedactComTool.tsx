import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateBase } from '#basis/locale';
import { cmComOpenedFromEventSchwAtom, useCmComLastOpenComw } from '$cm/entities/com';
import { useAtomValue } from 'atomaric';
import { lazy, Suspense } from 'react';
import { MenuComToolName } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { CmComTool } from '../ComTool';

const CmEditorEditComTool = lazy(() =>
  import('$cm+editor/entities/EditComTool').then(m => ({ default: m.CmEditorEditComTool })),
);

export default function CmComToolRedact() {
  const checkAccess = useCheckUserAccessRights();
  const comw = useCmComLastOpenComw();
  const schw = useAtomValue(cmComOpenedFromEventSchwAtom);

  if (!checkAccess(AccessRightRule.CmEditor)) return;

  return (
    <Suspense>
      <CmEditorEditComTool
        comw={comw}
        schw={schw}
        toolNode={
          <CmComTool
            title={translateBase(it => it[BaseLocaleKey.CmMarkComTool][MenuComToolName.EditCom])}
            icon="PencilEdit02"
          />
        }
      />
    </Suspense>
  );
}
