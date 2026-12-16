import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateEditorBase } from '#basis/locale';
import { Button } from '#shared/components';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { cmEditorComTextsEditsHistoryAtom } from '$cm+editor/shared/state/atoms';
import { makeRegExp } from 'regexpert';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { toast } from 'sonner';
import { CmEditorComTabTextBlockPrevValueButton } from './TextBlockPrevValueHistory';

export const CmEditorComTabTextBlockItemActions = ({
  ccom,
  text,
  texti,
}: {
  ccom: EditableCom;
  text: string;
  texti: number;
}) => {
  const checkAccess = useCheckUserAccessRights();

  return (
    <div className="flex gap-2">
      {!(text.search(makeRegExp('/[()[]|]/')) + 1) || (
        <Button
          icon="Code"
          onClick={() => {
            toast(translateEditorBase(EditorLocaleKey.CmEditSquareBracketsHint));
          }}
        />
      )}
      {checkAccess(AccessRightRule.CmComTexts, CRUDOperation.U) && (
        <CmEditorComTabTextBlockPrevValueButton
          historyAtom={cmEditorComTextsEditsHistoryAtom}
          comw={ccom.wid}
          texti={texti}
        />
      )}
      {checkAccess(AccessRightRule.CmComTexts, CRUDOperation.D) && (
        <TheIconButton
          icon="Cancel01"
          confirm={translateEditorBase(EditorLocaleKey.CmEditIsRemoveTextBlock, { t: text })}
          onClick={() => cmEditComClientTsjrpcMethods.removeTextBlock({ comw: ccom.wid, value: text, removei: texti })}
        />
      )}
    </div>
  );
};
