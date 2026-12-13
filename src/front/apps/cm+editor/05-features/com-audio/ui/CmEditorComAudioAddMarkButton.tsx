import { Button } from '#shared/components/ui/button';
import { CmComAudioMarkSelector } from 'shared/api';
import { useCmEditorComAudioAddMarkPress } from '../lib/useCmEditorComAudioAddMarkPress';

interface Props {
  selector: CmComAudioMarkSelector;
  isHoldEnabled: boolean;
  className: string;
  onTap: (selector: CmComAudioMarkSelector) => void;
  onHold: (selector: CmComAudioMarkSelector) => void;
}

export const CmEditorComAudioAddMarkButton = ({ selector, isHoldEnabled, className, onTap, onHold }: Props) => {
  const pressHandlers = useCmEditorComAudioAddMarkPress({
    onTap: () => onTap(selector),
    onHold: () => onHold(selector),
    isHoldEnabled,
  });

  return (
    <Button
      icon="PlusSign"
      className={className}
      {...pressHandlers}
    />
  );
};
