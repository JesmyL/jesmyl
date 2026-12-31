import { DropdownItem } from '#shared/ui/dropdown/Dropdown.model';

export const takeCmEditorComToolNextId = <Id>(items: DropdownItem<Id>[], selectedId?: Id | nil) =>
  items.find(item => (item.id ?? null) !== (selectedId ?? null)) ?? items[0];
