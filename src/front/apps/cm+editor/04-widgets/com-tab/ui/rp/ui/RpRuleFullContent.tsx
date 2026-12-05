import { FullContent } from '#shared/ui/fullscreen-content/FullContent';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComRpPreviewBlock } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { cmEditorComTabRpEmptyRules } from '../lib/rules';
import { cmEditorComTabRpOpenedRuleiAtom } from '../state/atoms';
import { CmEditorComTabRpRuleEditor } from './RpRuleEditor';

export const CmEditorComTabRpRuleFullContent = ({
  ccom,
  previewBlocks,
}: {
  ccom: EditableCom;
  previewBlocks: CmComRpPreviewBlock[];
}) => {
  const rules = ccom.top.rp ?? cmEditorComTabRpEmptyRules;

  return (
    <FullContent
      openAtom={cmEditorComTabRpOpenedRuleiAtom}
      checkIsOpen={it => it != null}
    >
      {rulei =>
        rulei != null &&
        rulei < rules.length && (
          <CmEditorComTabRpRuleEditor
            key={rulei}
            ccom={ccom}
            rulei={rulei}
            previewBlocks={previewBlocks}
          />
        )
      }
    </FullContent>
  );
};
