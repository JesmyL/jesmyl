import { translateEditorBase } from '#basis/locale';
import { DropdownMenu } from '#shared/components/ui/dropdown-menu';
import { StrRegExpFlag } from 'regexpert';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComTabRpRegExpFlagHelpButton } from './RpRegExpFlagsHelpButton';

const flagLocaleKeys = {
  d: EditorLocaleKey.CmRpRegExpFlagD,
  g: EditorLocaleKey.CmRpRegExpFlagG,
  i: EditorLocaleKey.CmRpRegExpFlagI,
  m: EditorLocaleKey.CmRpRegExpFlagM,
  s: EditorLocaleKey.CmRpRegExpFlagS,
  u: EditorLocaleKey.CmRpRegExpFlagU,
  v: EditorLocaleKey.CmRpRegExpFlagV,
  y: EditorLocaleKey.CmRpRegExpFlagY,
} satisfies Record<StrRegExpFlag, EditorLocaleKey>;

const flagDescriptionLocaleKeys = {
  d: EditorLocaleKey.CmRpRegExpFlagDDescription,
  g: EditorLocaleKey.CmRpRegExpFlagGDescription,
  i: EditorLocaleKey.CmRpRegExpFlagIDescription,
  m: EditorLocaleKey.CmRpRegExpFlagMDescription,
  s: EditorLocaleKey.CmRpRegExpFlagSDescription,
  u: EditorLocaleKey.CmRpRegExpFlagUDescription,
  v: EditorLocaleKey.CmRpRegExpFlagVDescription,
  y: EditorLocaleKey.CmRpRegExpFlagYDescription,
} satisfies Record<StrRegExpFlag, EditorLocaleKey>;

export const CmEditorComTabRpRegExpFlagItem = ({
  flag,
  isSelected,
  onToggle,
}: {
  flag: StrRegExpFlag;
  isSelected: boolean;
  onToggle: (flag: StrRegExpFlag) => void;
}) => (
  <DropdownMenu.Item
    onSelect={event => event.preventDefault()}
    onClick={() => onToggle(flag)}
    className={isSelected ? 'bg-x2 focus:bg-x2' : undefined}
  >
    <span>{flag}</span>
    <span className="text-x3">{translateEditorBase(flagLocaleKeys[flag])}</span>
    <CmEditorComTabRpRegExpFlagHelpButton
      description={translateEditorBase(flagDescriptionLocaleKeys[flag])}
      className="ml-auto"
    />
  </DropdownMenu.Item>
);
