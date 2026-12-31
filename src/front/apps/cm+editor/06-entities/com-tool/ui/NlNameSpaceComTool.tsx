import { translateBase } from '#basis/locale';
import { CmComTool } from '$cm/entities/com-tool';
import { cmBroadcastCurrentNameSpaceiAtom } from '$cm/entities/broadcast';
import { useAtomValue } from 'atomaric';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { CmEditorComToolName } from 'shared/model/cm/cm-editor-com-tool.enum';
import { toast } from 'sonner';
import { cmEditorComToolTitles } from '../lib/toolTitles';

export const CmEditorComToolNlNameSpace = () => {
  const nameSpacei = useAtomValue(cmBroadcastCurrentNameSpaceiAtom);

  return (
    <CmComTool
      title={cmEditorComToolTitles[CmEditorComToolName.NlNameSpace]()}
      icon="LeftToRightListDash"
      rightNode={
        <span className="text-x7">
          {translateBase(nameSpacei ? BaseLocaleKey.CmBroadcastDuo : BaseLocaleKey.CmBroadcastFive)}
        </span>
      }
      onClick={() => {
        const next = nameSpacei ? 0 : 1;

        cmBroadcastCurrentNameSpaceiAtom.set(next);
        toast(translateBase(next ? BaseLocaleKey.CmBroadcastDuo : BaseLocaleKey.CmBroadcastFive));
      }}
    />
  );
};
