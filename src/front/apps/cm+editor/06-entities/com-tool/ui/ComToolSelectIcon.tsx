import { Dropdown } from '#shared/ui/dropdown/Dropdown';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { CmComTool } from '$cm/entities/com-tool';
import { takeCmEditorComToolNextId } from '../lib/takeNextToolId.utils';
import { CmEditorComToolSelectProps } from '../model/comToolSelect.model';

export const CmEditorComToolSelectIcon = <Id,>({ icon, items, selectedId, select }: CmEditorComToolSelectProps<Id>) => {
  if (items.length < 2)
    return (
      <CmComTool
        icon={icon}
        onClick={items.length ? () => select(items[0].id) : undefined}
      />
    );
  if (items.length === 2)
    return (
      <CmComTool
        icon={icon}
        onClick={() => select(takeCmEditorComToolNextId(items, selectedId).id)}
      />
    );

  return (
    <Dropdown
      items={items}
      id={selectedId}
      onSelectId={select}
      triggerNode={() => (
        <LazyIcon
          icon={icon}
          className="pointer com-tool m-1"
        />
      )}
    />
  );
};
