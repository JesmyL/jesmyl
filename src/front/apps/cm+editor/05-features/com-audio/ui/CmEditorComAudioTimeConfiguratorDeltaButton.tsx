import { translateEditorBase } from '#basis/locale';
import { Button } from '#shared/components/ui/button';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

interface Props {
  delta: number;
  isPause: boolean;
  addMaker: (add: number) => () => void;
  isAdd?: 1;
}

export const CmEditorComAudioTimeConfiguratorDeltaButton = ({ delta, isPause, addMaker, isAdd }: Props) => (
  <Button
    icon={isAdd ? 'PlusSign' : 'MinusSign'}
    onClick={addMaker(delta)}
    disabled={isPause}
    disabledReason={translateEditorBase(EditorLocaleKey.CmEditorComNotPlaying)}
  />
);
