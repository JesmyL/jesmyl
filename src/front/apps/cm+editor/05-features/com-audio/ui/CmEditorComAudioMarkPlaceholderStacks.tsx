import { checkIsNil } from 'shared/utils/checkIs';
import { CmEditorComAudioMarkPlaceholderStackItem } from '../model/PlaceholderStacks.model';
import { CmEditorComAudioMarkPlaceholderStack } from './CmEditorComAudioMarkPlaceholderStack';

export const CmEditorComAudioMarkPlaceholderStacks = ({
  stacks,
}: {
  stacks?: CmEditorComAudioMarkPlaceholderStackItem[] | nil;
}) => {
  if (checkIsNil(stacks)) return null;

  return (
    <>
      {stacks.map((item, itemi) => (
        <CmEditorComAudioMarkPlaceholderStack
          key={itemi}
          item={item}
        />
      ))}
    </>
  );
};
