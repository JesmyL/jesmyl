import { Dropdown } from '#shared/ui/dropdown/Dropdown';
import { CmComTool } from '$cm/entities/com-tool';
import { cmEditorComToolTitles } from '../lib/toolTitles';
import { CmEditorComToolSelectProps } from '../model/comToolSelect.model';

export const CmEditorComToolSelectRow = <Id,>({
  tool,
  icon,
  items,
  selectedId,
  select,
}: CmEditorComToolSelectProps<Id>) => (
  <CmComTool
    title={cmEditorComToolTitles[tool]()}
    icon={icon}
    onClick={event => event.stopPropagation()}
    rightNode={
      <span onClick={event => event.stopPropagation()}>
        <Dropdown
          items={items}
          id={selectedId}
          onSelectId={select}
        />
      </span>
    }
  />
);
