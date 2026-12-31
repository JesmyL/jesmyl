import { useCmComToolIsComToolIconItemsContext } from '$cm/entities/com-tool';
import { toast } from 'sonner';
import { checkIsString } from 'shared/utils/checkIs';
import { CmEditorComToolSelectOwnProps } from '../model/comToolSelect.model';
import { CmEditorComToolSelectIcon } from './ComToolSelectIcon';
import { CmEditorComToolSelectRow } from './ComToolSelectRow';

export const CmEditorComToolSelect = <Id,>({
  tool,
  icon,
  items,
  selectedId,
  onSelect,
}: CmEditorComToolSelectOwnProps<Id>) => {
  const isIconItems = useCmComToolIsComToolIconItemsContext();

  const select = (id: Id) => {
    onSelect(id);
    const item = items.find(item => item.id === id);
    if (item && checkIsString(item.title)) toast(item.title);
  };

  if (!isIconItems)
    return (
      <CmEditorComToolSelectRow
        tool={tool}
        icon={icon}
        items={items}
        selectedId={selectedId}
        select={select}
      />
    );

  return (
    <CmEditorComToolSelectIcon
      tool={tool}
      icon={icon}
      items={items}
      selectedId={selectedId}
      select={select}
    />
  );
};
