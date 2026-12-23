import { Button } from '#shared/components/ui/button';
import { CmEditorComTabRpPreviewState } from '../lib/previewState.enum';
import { useCmEditorComTabRpPreviewState } from '../lib/useRpPreviewState';

const stateIconList: KnownStameskaIconName[] = ['MinusPlusSquare02', 'CheckmarkBadge01', 'Text'];

export const CmEditorComTabRpPreviewStateToggle = ({
  disabled,
  state: controlledState,
  onCycleState,
}: {
  disabled?: boolean;
  state?: CmEditorComTabRpPreviewState;
  onCycleState?: () => void;
}) => {
  const hookState = useCmEditorComTabRpPreviewState();
  const state = controlledState ?? hookState.state;
  const cycleState = onCycleState ?? hookState.cycleState;

  return (
    <Button
      icon={stateIconList[state]}
      className="text-x3"
      disabled={disabled}
      onClick={cycleState}
    />
  );
};
