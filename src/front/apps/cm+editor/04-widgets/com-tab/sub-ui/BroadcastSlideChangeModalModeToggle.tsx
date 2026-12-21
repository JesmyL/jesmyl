import { translateBase, translateEditorBase } from '#basis/locale';
import { Button, ButtonGroup } from '#shared/components';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComTabBroadcastSlideChangeModalMode } from './BroadcastSlideChangeModalMode.enum';

export const CmEditorComTabBroadcastSlideChangeModalModeToggle = ({
  mode,
  hasCurrent,
  onChange,
}: {
  mode: CmEditorComTabBroadcastSlideChangeModalMode;
  hasCurrent: boolean;
  onChange: (mode: CmEditorComTabBroadcastSlideChangeModalMode) => void;
}) => (
  <ButtonGroup.Root className="mb-3">
    {hasCurrent && (
      <>
        <Button
          variant={mode === CmEditorComTabBroadcastSlideChangeModalMode.Diff ? 'secondary' : 'link'}
          onClick={() => onChange(CmEditorComTabBroadcastSlideChangeModalMode.Diff)}
        >
          {translateEditorBase(EditorLocaleKey.CmEditorSlideChangeDiff)}
        </Button>
        <Button
          variant={mode === CmEditorComTabBroadcastSlideChangeModalMode.Text ? 'secondary' : 'link'}
          onClick={() => onChange(CmEditorComTabBroadcastSlideChangeModalMode.Text)}
        >
          {translateBase(BaseLocaleKey.Text)}
        </Button>
        <Button
          variant={mode === CmEditorComTabBroadcastSlideChangeModalMode.BeforeAfter ? 'secondary' : 'link'}
          onClick={() => onChange(CmEditorComTabBroadcastSlideChangeModalMode.BeforeAfter)}
        >
          {translateEditorBase(EditorLocaleKey.CmEditorSlideChangeBeforeAfter)}
        </Button>
      </>
    )}
    <Button
      variant={mode === CmEditorComTabBroadcastSlideChangeModalMode.Original ? 'secondary' : 'link'}
      onClick={() => onChange(CmEditorComTabBroadcastSlideChangeModalMode.Original)}
    >
      {translateEditorBase(EditorLocaleKey.CmRpPreviewStateOriginal)}
    </Button>
  </ButtonGroup.Root>
);
