import { useCheckUserAccessRightsInScope } from '#basis/lib/useCheckUserAccessRightsInScope';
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
  const checkAccess = useCheckUserAccessRightsInScope();

  return (
    <>
      <CmEditorComOrderToolsBlockKind {...props} />
      <CmEditorComOrderToolsChordBind {...props} />
      {!props.ord.isAnchor ? (
        <>
          {props.ord.texti == null || <CmEditorComOrderToolsChangeText {...props} />}
          {checkAccess('cm', 'COM_ORD', 'C') && (props.ord.me.isInherit || <CmEditorComOrderToolsAnchor {...props} />)}
          {checkAccess('cm', 'COM_ORDL', 'U') &&
            (props.ord.texti == null || props.ord.me.isAnchorInherit || <CmEditorComOrderToolsMakeAnchor {...props} />)}
        </>
      ) : (
        <>
          {checkAccess('cm', 'COM_ORDL', 'U') && <CmEditorComOrderToolsUnanchor {...props} />}
          <CmEditorComOrderToolsHiddenOnMin {...props} />
        </>
      )}
      {(checkAccess('cm', 'COM_INTP', 'U') || checkAccess('cm', 'COM_INTP', 'C', props.com.wid)) && (
        <CmEditorComOrderToolsOrderVisibility {...props} />
      )}
      <CmEditorComOrderToolsModulation {...props} />
      {checkAccess('cm', 'COM_INTP', 'C') && <CmEditorComOrderToolsChangeTonType {...props} />}

      <CmEditorComOrderToolsEmptyHeader {...props} />
      <CmEditorComOrderToolsMoveBlock {...props} />
      {(checkAccess('cm', 'COM_ORD', 'D') || (checkAccess('cm', 'COM_ORD', 'U') && props.ord.isDayFromCreate())) && (
        <CmEditorComOrderToolsAnchorDelete {...props} />
      )}
    </>
  );
};
