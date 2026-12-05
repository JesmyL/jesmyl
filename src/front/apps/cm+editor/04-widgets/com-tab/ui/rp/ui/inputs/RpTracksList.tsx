import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmAudioTail, CmComTextReplacementRule } from 'shared/api';
import { CmComTextReplacementOptions, parseCmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import {
  isCmEditorComTabRpTrackScope,
  makeCmEditorComTabRpRuleWithOptions,
  makeCmEditorComTabRpToggledTails,
} from '../../lib/rules';
import { CmEditorComTabRpTrackRow } from './RpTrackRow';

export const CmEditorComTabRpTracksList = ({
  ccom,
  rule,
  options,
  onChange,
}: {
  ccom: EditableCom;
  rule: CmComTextReplacementRule;
  options: CmComTextReplacementOptions;
  onChange: (rule: CmComTextReplacementRule) => void;
}) => {
  const { tails } = parseCmComTextReplacementOptions(rule[2]);
  const tailsStale = !isCmEditorComTabRpTrackScope(options.scope);
  const audio = ccom.audio ?? [];
  const allTails = [...new Set<CmAudioTail>([...audio, ...tails])];

  return (
    <div className="flex w-full flex-col gap-1">
      {allTails.map(tail => {
        const isChecked = tails.includes(tail);

        return (
          <CmEditorComTabRpTrackRow
            key={tail}
            tail={tail}
            isChecked={isChecked}
            isStale={tailsStale || !audio.includes(tail)}
            hasPlayer={audio.includes(tail)}
            onToggle={() =>
              onChange(
                makeCmEditorComTabRpRuleWithOptions(rule, { tails: makeCmEditorComTabRpToggledTails(tails, tail) }),
              )
            }
          />
        );
      })}
    </div>
  );
};
