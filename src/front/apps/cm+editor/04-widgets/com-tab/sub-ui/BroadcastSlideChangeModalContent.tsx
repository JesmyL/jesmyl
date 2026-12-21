import { CmComSlideChangeMark } from 'shared/api';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { makeCmComRpPreviewSegments } from 'shared/utils/cm/com/textReplacement/preview';
import { CmEditorComTabRpPreviewState } from '../ui/rp/lib/previewState.enum';
import { CmEditorComTabBroadcastRpText } from './BroadcastRpText';

export const CmEditorComTabBroadcastSlideChangeModalContent = ({
  mark,
  newSlide,
  mode,
}: {
  mark: CmComSlideChangeMark;
  newSlide: CmBroadcastMonolineSlide | nil;
  mode: CmEditorComTabRpPreviewState;
}) => {
  if (!newSlide || mode === CmEditorComTabRpPreviewState.Original) return <div className="white-pre">{mark.t}</div>;

  if (mode === CmEditorComTabRpPreviewState.Text) return <div className="white-pre">{newSlide.text}</div>;

  return (
    <div className="white-pre">
      <CmEditorComTabBroadcastRpText
        text={newSlide.text}
        segments={makeCmComRpPreviewSegments(mark.t, mark.t, newSlide.text)}
        state={mode}
      />
    </div>
  );
};
