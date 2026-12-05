import { useCheckUserAccessRightsInScope } from '#basis/lib/useCheckUserAccessRightsInScope';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmAudioTail } from 'shared/api';
import React, { useReducer, useState } from 'react';
import { cmEditorComTabRpEmptyRules } from './rp/lib/rules';
import { useCmEditorComTabRpPreview } from './rp/lib/useRpPreview';
import { CmEditorComTabTextBlockItem } from '../sub-ui/TextBlockItem';
import { CmEditorComTabTextBlocksHistoryModal } from '../sub-ui/TextBlocksHistoryModal';
import { CmEditorComTabTextBlocksToolbar } from '../sub-ui/TextBlocksToolbar';
import { CmEditorComTabTextBlocksTrackSelector } from '../sub-ui/TextBlocksTrackSelector';

export const CmEditorComTabTextBlocks = ({ ccom }: { ccom: EditableCom }) => {
  const checkAccess = useCheckUserAccessRightsInScope();
  const [capsUpdateNum, setCapsUpdateNum] = useReducer(it => it + 1, 0);
  const [tail, setTail] = useState<CmAudioTail | nil>(null);
  const rules = ccom.top.rp ?? cmEditorComTabRpEmptyRules;
  const { blocks } = useCmEditorComTabRpPreview({ ccom, rules, isTrack: true, tail });
  const isDisabled = !checkAccess('cm', 'COM_TXT', 'U');

  return (
    <React.Fragment key={capsUpdateNum}>
      <CmEditorComTabTextBlocksTrackSelector
        tails={ccom.audio ?? []}
        tail={tail}
        onTailChange={setTail}
      />
      <CmEditorComTabTextBlocksToolbar
        ccom={ccom}
        onUpdate={setCapsUpdateNum}
      />
      {(ccom.texts?.length ? ccom.texts : ['']).map((text, texti) => (
        <CmEditorComTabTextBlockItem
          key={texti}
          ccom={ccom}
          text={text}
          texti={texti}
          isDisabled={isDisabled}
          previewBlocks={tail ? blocks : []}
        />
      ))}
      <CmEditorComTabTextBlocksHistoryModal ccom={ccom} />
    </React.Fragment>
  );
};
