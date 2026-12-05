import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { useMemo, useState } from 'react';
import { CmAudioTail } from 'shared/api';
import { makeCmEditorComTabRpCulpritRuleis } from './rp/lib/culpritRuleis';
import { cmEditorComTabRpEmptyRules } from './rp/lib/rules';
import { takeCmEditorComTabRpModeState, takeCmEditorComTabRpScopeUnion } from './rp/lib/scopeUnion.utils';
import { useCmEditorComTabRpPreview } from './rp/lib/useRpPreview';
import { CmEditorComTabRpRuleFullContent } from './rp/ui/RpRuleFullContent';
import { CmEditorComTabRpRulesList } from './rp/ui/RpRulesList';
import { CmEditorComTabRpWholeSongPreview } from './rp/ui/RpWholeSongPreview';

export const CmEditorComTabRp = ({ ccom }: { ccom: EditableCom }) => {
  const [isTrack, setIsTrack] = useState(false);
  const [tail, setTail] = useState<CmAudioTail | nil>(null);
  const tails = ccom.audio ?? [];
  const rules = ccom.top.rp ?? cmEditorComTabRpEmptyRules;
  const scopeUnion = useMemo(() => takeCmEditorComTabRpScopeUnion(rules), [rules]);
  const { showModeSelector, effectiveIsTrack } = takeCmEditorComTabRpModeState(scopeUnion, isTrack);
  const currentTail = tail && tails.includes(tail) ? tail : (tails[0] ?? null);
  const { blocks, isError } = useCmEditorComTabRpPreview({
    ccom,
    rules,
    isTrack: effectiveIsTrack,
    tail: effectiveIsTrack ? currentTail : null,
  });

  return (
    <div className="flex custom-align-items w-full flex-col gap-3">
      <CmEditorComTabRpRulesList
        ccom={ccom}
        culpritRuleis={makeCmEditorComTabRpCulpritRuleis(blocks)}
      />
      <CmEditorComTabRpWholeSongPreview
        ccom={ccom}
        blocks={blocks}
        isError={isError}
        isTrack={effectiveIsTrack}
        showModeSelector={showModeSelector}
        onIsTrackChange={setIsTrack}
        tail={currentTail}
        onTailChange={setTail}
      />
      <CmEditorComTabRpRuleFullContent
        ccom={ccom}
        previewBlocks={blocks}
      />
    </div>
  );
};
