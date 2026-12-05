import { Button } from '#shared/components/ui/button';
import { useCmEditorComTabRpPreviewState } from '../lib/useRpPreviewState';

const stateIconList: KnownStameskaIconName[] = ['MinusPlusSquare02', 'CheckmarkBadge01', 'Text'];

export const CmEditorComTabRpPreviewStateToggle = () => {
  const { state, cycleState } = useCmEditorComTabRpPreviewState();

  return (
    <Button
      icon={stateIconList[state]}
      className="text-x3"
      onClick={cycleState}
    />
  );
};
