import { translateEditorBase } from '#basis/locale';
import { DropdownItem } from '#shared/ui/dropdown/Dropdown.model';
import { CmAudioTail } from 'shared/api';
import { CmComRpOptionStatus } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComTabRpOption } from './option.model';

export const takeCmEditorComTabRpOptionStatus = (statuses: CmComRpOptionStatus[], tail: CmAudioTail | nil) =>
  statuses.find(status => status.tail === tail) ?? null;

export const isCmEditorComTabRpOptionValid = (option: CmEditorComTabRpOption, statuses: CmComRpOptionStatus[]) =>
  !!takeCmEditorComTabRpOptionStatus(statuses, option.tail)?.hasChanges;

export const takeCmEditorComTabRpAutoOption = (statuses: CmComRpOptionStatus[]): CmEditorComTabRpOption | nil => {
  const track = statuses.find(status => status.tail !== null && status.hasChanges);
  if (track) return { tail: track.tail };

  const main = statuses.find(status => status.tail === null && status.hasChanges);
  return main ? { tail: null } : null;
};

export const takeCmEditorComTabRpOptionItems = (statuses: CmComRpOptionStatus[]): DropdownItem<CmAudioTail | nil>[] =>
  statuses.map(status => ({
    id: status.tail,
    title: status.tail ?? translateEditorBase(EditorLocaleKey.CmRpScopeSimpleText),
    disabled: !status.hasChanges,
    className: status.hasErrors ? 'text-xKO' : undefined,
  }));
