import { useCheckUserAccessRightsInScope } from '#basis/lib/useCheckUserAccessRightsInScope';
import { Button } from '#shared/components/ui/button';
import { cmEditorComAudioMarkPlaceholderSettingsAtom } from '$cm+editor/entities/com-audio';
import { CmEditorComAudioMarkPlaceholderStackItem } from '../model/PlaceholderStacks.model';

export const CmEditorComAudioMarkPlaceholderStack = ({ item }: { item: CmEditorComAudioMarkPlaceholderStackItem }) => {
  const isCanDelete = useCheckUserAccessRightsInScope()('cm', 'COM_AMARK', 'D');

  return (
    <div className="flex flex-col gap-2 my-3 items-center">
      <Button
        icon="Cancel01"
        className={item.isLost ? 'text-xKO' : undefined}
      />
      {isCanDelete && (
        <Button
          icon="Settings01"
          onClick={() => cmEditorComAudioMarkPlaceholderSettingsAtom.set(item.strId)}
        />
      )}
    </div>
  );
};
