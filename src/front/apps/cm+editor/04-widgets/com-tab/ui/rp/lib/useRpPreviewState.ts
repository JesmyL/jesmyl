import { useAtom } from 'atomaric';
import { toast } from 'sonner';
import { cmEditorComTabRpPreviewStateAtom } from '../state/atoms';
import { takeCmEditorComTabRpPreviewStateLabel } from './previewStateLabel.utils';
import { makeCmEditorComTabRpNextPreviewState } from './previewState.utils';

export const useCmEditorComTabRpPreviewState = () => {
  const [state, setState] = useAtom(cmEditorComTabRpPreviewStateAtom);

  const cycleState = () => {
    const next = makeCmEditorComTabRpNextPreviewState(state);

    setState(next);
    toast(takeCmEditorComTabRpPreviewStateLabel(next), { duration: 1500 });
  };

  return { state, cycleState };
};
