import { translateBase, translateEditorBase } from '#basis/locale';
import { Button, ButtonGroup } from '#shared/components';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComTabRpPreviewState } from '../ui/rp/lib/previewState.enum';

export const CmEditorComTabBroadcastSlideChangeModalModeToggle = ({
  mode,
  hasCurrent,
  onChange,
}: {
  mode: CmEditorComTabRpPreviewState;
  hasCurrent: boolean;
  onChange: (mode: CmEditorComTabRpPreviewState) => void;
}) => (
  <ButtonGroup.Root className="mb-3">
    {hasCurrent && (
      <>
        <Button
          variant={mode === CmEditorComTabRpPreviewState.Diff ? 'secondary' : 'link'}
          onClick={() => onChange(CmEditorComTabRpPreviewState.Diff)}
        >
          {translateEditorBase(EditorLocaleKey.CmEditorSlideChangeDiff)}
        </Button>
        <Button
          variant={mode === CmEditorComTabRpPreviewState.Text ? 'secondary' : 'link'}
          onClick={() => onChange(CmEditorComTabRpPreviewState.Text)}
        >
          {translateBase(BaseLocaleKey.Text)}
        </Button>
      </>
    )}
    <Button
      variant={mode === CmEditorComTabRpPreviewState.Original ? 'secondary' : 'link'}
      onClick={() => onChange(CmEditorComTabRpPreviewState.Original)}
    >
      {translateEditorBase(EditorLocaleKey.CmRpPreviewStateOriginal)}
    </Button>
  </ButtonGroup.Root>
);
