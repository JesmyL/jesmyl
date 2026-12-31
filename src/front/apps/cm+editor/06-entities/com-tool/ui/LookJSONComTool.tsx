import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { FullContent } from '#shared/ui/fullscreen-content/FullContent';
import { WithAtom } from '#shared/ui/WithAtom';
import { CmComTool } from '$cm/entities/com-tool';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { CRUDOperation } from 'shared/utils/index/utils';
import { CmEditorComToolName } from 'shared/model/cm/cm-editor-com-tool.enum';
import { cmEditorComToolTitles } from '../lib/toolTitles';
import { useCmEditorComToolComContext } from '../state/contexts';
import { CmEditorComToolJsonContent } from './JsonContent';

export const CmEditorComToolLookJSON = () => {
  const checkAccess = useCheckUserAccessRights();
  const ccom = useCmEditorComToolComContext();
  if (!ccom || !checkAccess(AccessRightRule.CmCom, CRUDOperation.D)) return;

  return (
    <WithAtom init={false}>
      {openAtom => (
        <>
          <CmComTool
            title={cmEditorComToolTitles[CmEditorComToolName.LookJSON]()}
            icon="Code"
            onClick={openAtom.do.toggle}
          />
          <FullContent openAtom={openAtom}>
            {isOpen => isOpen && <CmEditorComToolJsonContent ccom={ccom} />}
          </FullContent>
        </>
      )}
    </WithAtom>
  );
};
