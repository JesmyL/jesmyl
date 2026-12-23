import { useAtom } from 'atomaric';
import { toast } from 'sonner';
import { cmEditorComTabRpPreviewStateAtom } from '../state/atoms';
import { CmEditorComTabRpPreviewState } from './previewState.enum';
import { takeCmEditorComTabRpPreviewStateLabel } from './previewStateLabel.utils';
import { makeCmEditorComTabRpNextPreviewState } from './previewState.utils';

export const useCmEditorComTabRpPreviewState = (controlled?: {
  state: CmEditorComTabRpPreviewState;
  setState: (state: CmEditorComTabRpPreviewState) => void;
}) => {
  const [atomState, atomSetState] = useAtom(cmEditorComTabRpPreviewStateAtom);
  const state = controlled?.state ?? atomState;
  const setState = controlled?.setState ?? atomSetState;

  const cycleState = () => {
    const next = makeCmEditorComTabRpNextPreviewState(state);

    setState(next);
    toast(takeCmEditorComTabRpPreviewStateLabel(next), { duration: 1500 });
  };

  return { state, cycleState };
};
