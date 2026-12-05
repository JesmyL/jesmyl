import { translateEditorBase } from '#basis/locale';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { useCmEditorComTabRpPreviewState } from '../lib/useRpPreviewState';
import { CmEditorComTabRpPreviewBlockList } from './RpPreviewBlockList';
import { CmEditorComTabRpWholeSongPreviewProps } from './RpWholeSongPreview.model';
import { CmEditorComTabRpWholeSongPreviewToolbar } from './RpWholeSongPreviewToolbar';

export const CmEditorComTabRpWholeSongPreview = ({
  ccom,
  blocks,
  isError,
  isTrack,
  showModeSelector,
  onIsTrackChange,
  tail,
  onTailChange,
}: CmEditorComTabRpWholeSongPreviewProps) => {
  const { state } = useCmEditorComTabRpPreviewState();

  return (
    <div className="flex custom-align-items w-full flex-col gap-2">
      <CmEditorComTabRpWholeSongPreviewToolbar
        tails={ccom.audio ?? []}
        isTrack={isTrack}
        showModeSelector={showModeSelector}
        onIsTrackChange={onIsTrackChange}
        tail={tail}
        onTailChange={onTailChange}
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
