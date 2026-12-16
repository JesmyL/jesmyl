import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { CmEditorComOrderToolsProps } from '../model';
import { CmEditorComOrderToolsAnchor } from './Anchor';
import { CmEditorComOrderToolsAnchorDelete } from './AnchorDelete';
import { CmEditorComOrderToolsBlockKind } from './BlockKind';
import { CmEditorComOrderToolsChangeText } from './ChangeText';
import { CmEditorComOrderToolsChangeTonType } from './ChangeTonType';
import { CmEditorComOrderToolsChordBind } from './ChordBind';
import { CmEditorComOrderToolsEmptyHeader } from './EmptyHeader';
import { CmEditorComOrderToolsHiddenOnMin } from './HiddenOnMin';
import { CmEditorComOrderToolsMakeAnchor } from './MakeAnchor';
import { CmEditorComOrderToolsModulation } from './Modulation';
import { CmEditorComOrderToolsMoveBlock } from './MoveBlock';
import { CmEditorComOrderToolsUnanchor } from './Unanchor';
import { CmEditorComOrderToolsOrderVisibility } from './Visibility';

export const CmEditorComOrderToolsRedactorOrderTools = (props: CmEditorComOrderToolsProps) => {
  const checkAccess = useCheckUserAccessRights();

  return (
    <>
      <CmEditorComOrderToolsBlockKind {...props} />
      <CmEditorComOrderToolsChordBind {...props} />
      {!props.ord.isAnchor ? (
        <>
          {props.ord.texti == null || <CmEditorComOrderToolsChangeText {...props} />}
          {checkAccess(AccessRightRule.CmComOrder, CRUDOperation.C) &&
            (props.ord.me.isInherit || <CmEditorComOrderToolsAnchor {...props} />)}
          {checkAccess(AccessRightRule.CmComOrderEssence, CRUDOperation.U) &&
            (props.ord.texti == null || props.ord.me.isAnchorInherit || <CmEditorComOrderToolsMakeAnchor {...props} />)}
        </>
      ) : (
        <>
          {checkAccess(AccessRightRule.CmComOrderEssence, CRUDOperation.U) && (
            <CmEditorComOrderToolsUnanchor {...props} />
          )}
          <CmEditorComOrderToolsHiddenOnMin {...props} />
        </>
      )}
      {(checkAccess(AccessRightRule.CmComInterpretation, CRUDOperation.U) ||
        checkAccess(AccessRightRule.CmComInterpretation, CRUDOperation.C, props.com.wid)) && (
        <CmEditorComOrderToolsOrderVisibility {...props} />
      )}
      <CmEditorComOrderToolsModulation {...props} />
      {checkAccess(AccessRightRule.CmComInterpretation, CRUDOperation.C) && (
        <CmEditorComOrderToolsChangeTonType {...props} />
      )}

      <CmEditorComOrderToolsEmptyHeader {...props} />
      <CmEditorComOrderToolsMoveBlock {...props} />
      {(checkAccess(AccessRightRule.CmComOrder, CRUDOperation.D) ||
        (checkAccess(AccessRightRule.CmComOrder, CRUDOperation.U) && props.ord.isDayFromCreate())) && (
        <CmEditorComOrderToolsAnchorDelete {...props} />
      )}
    </>
  );
};
