import { translateEditorBase } from '#basis/locale';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmAudioTail, CmComTextReplacementRule } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { twMerge } from 'tailwind-merge';
import { makeCmEditorComTabRpRuleWithOptions, makeCmEditorComTabRpToggledTails } from '../../lib/rules';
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
  const { tails, hasSimple } = options;
  const isLineless = !hasSimple && !tails.length;
  const audio = ccom.audio ?? [];
  const allTails = [...new Set<CmAudioTail>([...audio, ...tails])];

  return (
    <div className="flex w-full flex-col gap-1">
      <span className={twMerge('text-[0.8em]', isLineless ? 'text-xKO' : 'text-x3')}>
        {translateEditorBase(EditorLocaleKey.CmRpTracks)}
      </span>
      <div className={twMerge('flex w-full flex-col gap-1', isLineless && 'text-xKO')}>
        {allTails.map(tail => (
          <CmEditorComTabRpTrackRow
            key={tail}
            tail={tail}
            isChecked={tails.includes(tail)}
            hasPlayer={audio.includes(tail)}
            onToggle={() =>
              onChange(
                makeCmEditorComTabRpRuleWithOptions(rule, { tails: makeCmEditorComTabRpToggledTails(tails, tail) }),
              )
            }
          />
        ))}
      </div>
    </div>
  );
};
