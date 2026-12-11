import { translateEditorBase } from '#basis/locale';
import { DropdownItem } from '#shared/ui/dropdown/Dropdown.model';
import { CmAudioTail } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

export const takeCmEditorComTabRpLineItems = (tails: CmAudioTail[]): DropdownItem<CmAudioTail | nil>[] => [
  { id: null, title: translateEditorBase(EditorLocaleKey.CmRpMainLine) },
  ...tails.map(tail => ({ id: tail, title: tail })),
];
