import { translateEditorBase } from '#basis/locale';
import { CmComSlideChangeMark } from 'shared/api';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { takeCmBroadcastMonolineSlideUndecoratedText } from 'shared/utils/cm/com/takeCmBroadcastMonolineSlideTexts.utils';
import { makeCmComRpPreviewSegments } from 'shared/utils/cm/com/textReplacement/preview';
import { CmEditorComTabRpPreviewState } from '../ui/rp/lib/previewState.enum';
import { CmEditorComTabBroadcastRpText } from './BroadcastRpText';
import { CmEditorComTabBroadcastSlideChangeModalMode } from './BroadcastSlideChangeModalMode.enum';

export const CmEditorComTabBroadcastSlideChangeModalContent = ({
  mark,
  newSlide,
  mode,
}: {
  mark: CmComSlideChangeMark;
  newSlide: CmBroadcastMonolineSlide | nil;
  mode: CmEditorComTabBroadcastSlideChangeModalMode;
}) => {
  if (!newSlide || mode === CmEditorComTabBroadcastSlideChangeModalMode.Original)
    return <div className="white-pre">{mark.t}</div>;
  if (mode === CmEditorComTabBroadcastSlideChangeModalMode.Text)
    return <div className="white-pre">{newSlide.text}</div>;
  const currentText = takeCmBroadcastMonolineSlideUndecoratedText(newSlide);
  const oldText = mark.x ?? mark.t;
  if (mode === CmEditorComTabBroadcastSlideChangeModalMode.BeforeAfter) {
    return (
      <div className="grid gap-3">
        <div className="white-pre">
          <div className="text-x3 opacity-50">{translateEditorBase(EditorLocaleKey.CmEditorSlideChangeOldText)}</div>
          {oldText}
        </div>
        <div className="white-pre">
          <div className="text-x3 opacity-50">{translateEditorBase(EditorLocaleKey.CmEditorSlideChangeNewText)}</div>
          {currentText}
        </div>
      </div>
    );
  }

  return (
    <div className="white-pre">
      <CmEditorComTabBroadcastRpText
        text={currentText}
        segments={makeCmComRpPreviewSegments(oldText, oldText, currentText)}
        state={CmEditorComTabRpPreviewState.Diff}
      />
    </div>
  );
};
