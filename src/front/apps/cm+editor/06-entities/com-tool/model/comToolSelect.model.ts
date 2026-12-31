import { DropdownItem } from '#shared/ui/dropdown/Dropdown.model';
import { CmEditorComToolName } from 'shared/model/cm/cm-editor-com-tool.enum';

export interface CmEditorComToolSelectBaseProps<Id> {
  tool: CmEditorComToolName;
  icon: KnownStameskaIconName;
  items: DropdownItem<Id>[];
  selectedId?: Id | nil;
}

export interface CmEditorComToolSelectProps<Id> extends CmEditorComToolSelectBaseProps<Id> {
  select: (id: Id) => void;
}

export interface CmEditorComToolSelectOwnProps<Id> extends CmEditorComToolSelectBaseProps<Id> {
  onSelect: (id: Id) => void;
}
