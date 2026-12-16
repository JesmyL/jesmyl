import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import React, { useReducer } from 'react';
import { cmEditorComTabRpEmptyRules } from './rp/lib/rules';
import { useCmEditorComTabRpOptionSelection } from './rp/lib/useRpOptionSelection';
import { useCmEditorComTabRpOptionsStatuses } from './rp/lib/useRpOptionsStatuses';
import { useCmEditorComTabRpPreview } from './rp/lib/useRpPreview';
import { useCmEditorComTabRpPreviewState } from './rp/lib/useRpPreviewState';
import { CmEditorComTabTextBlocksHistoryModal } from '../sub-ui/TextBlocksHistoryModal';
import { CmEditorComTabTextBlocksItems } from '../sub-ui/TextBlocksItems';
import { CmEditorComTabTextBlocksToolbar } from '../sub-ui/TextBlocksToolbar';
import { CmEditorComTabTextBlocksTrackSelector } from '../sub-ui/TextBlocksTrackSelector';

export const CmEditorComTabTextBlocks = ({ ccom }: { ccom: EditableCom }) => {
  const checkAccess = useCheckUserAccessRights();
  const [capsUpdateNum, setCapsUpdateNum] = useReducer(it => it + 1, 0);
  const rules = ccom.top.rp ?? cmEditorComTabRpEmptyRules;
  const { statuses } = useCmEditorComTabRpOptionsStatuses({ ccom, rules });
  const [option, setOption] = useCmEditorComTabRpOptionSelection(statuses);
  const tail = option?.tail ?? null;
  const { blocks } = useCmEditorComTabRpPreview({ ccom, rules, isTrack: tail !== null, tail });
  const { state } = useCmEditorComTabRpPreviewState();
  const isDisabled = !checkAccess(AccessRightRule.CmComTexts, CRUDOperation.U);

  return (
    <React.Fragment key={capsUpdateNum}>
      <CmEditorComTabTextBlocksTrackSelector
        statuses={statuses}
        option={option}
        onOptionChange={setOption}
        isToggleDisabled={!rules.length}
      />
      <CmEditorComTabTextBlocksToolbar
        ccom={ccom}
        onUpdate={setCapsUpdateNum}
      />
      <CmEditorComTabTextBlocksItems
        ccom={ccom}
        texts={ccom.texts?.length ? ccom.texts : ['']}
        isDisabled={isDisabled}
        previewBlocks={option ? blocks : []}
        showChords={option?.tail == null}
        state={state}
      />
      <CmEditorComTabTextBlocksHistoryModal ccom={ccom} />
    </React.Fragment>
  );
};
