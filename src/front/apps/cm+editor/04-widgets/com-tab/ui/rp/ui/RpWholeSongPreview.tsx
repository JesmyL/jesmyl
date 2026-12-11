import { translateEditorBase } from '#basis/locale';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { useCmEditorComTabRpPreviewState } from '../lib/useRpPreviewState';
import { CmEditorComTabRpPreviewBlockList } from './RpPreviewBlockList';
import { CmEditorComTabRpWholeSongPreviewProps } from './RpWholeSongPreview.model';

export const CmEditorComTabRpWholeSongPreview = ({
  ccom,
  blocks,
  isError,
  isTrack,
}: CmEditorComTabRpWholeSongPreviewProps) => {
  const { state } = useCmEditorComTabRpPreviewState();

  return (
    <div className="flex custom-align-items w-full flex-col gap-2">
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
