import { translateEditorBase } from '#basis/locale';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { cmEditorComTabRpEmptyRules } from '../lib/rules';
import { useCmEditorComTabRpPreviewState } from '../lib/useRpPreviewState';
import { CmEditorComTabRpPreviewBlockList } from './RpPreviewBlockList';
import { CmEditorComTabRpWholeSongPreviewProps } from './RpWholeSongPreview.model';
import { CmEditorComTabRpWholeSongPreviewToolbar } from './RpWholeSongPreviewToolbar';

export const CmEditorComTabRpWholeSongPreview = ({
  ccom,
  blocks,
  isError,
  isTrack,
  statuses,
  option,
  onOptionChange,
}: CmEditorComTabRpWholeSongPreviewProps) => {
  const { state } = useCmEditorComTabRpPreviewState();
  const rules = ccom.top.rp ?? cmEditorComTabRpEmptyRules;

  return (
    <div className="flex custom-align-items w-full flex-col gap-2">
      <CmEditorComTabRpWholeSongPreviewToolbar
        statuses={statuses}
        option={option}
        onOptionChange={onOptionChange}
        isToggleDisabled={!rules.length}
      />
      {isError && <div className="text-xKO">{translateEditorBase(EditorLocaleKey.CmRpPreviewError)}</div>}
      <CmEditorComTabRpPreviewBlockList
        ccom={ccom}
        blocks={blocks}
        showChords={!isTrack}
        state={state}
      />
    </div>
  );
};
