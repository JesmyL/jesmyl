import { translateEditorBase } from '#basis/locale';
import { useCmEditorRpValidationConfig } from '$cm+editor/shared/api/useCmEditorRpValidationConfig';
import { TextInput } from '#shared/ui/TextInput';
import { useAtomValue } from 'atomaric';
import { StrRegExpFlag } from 'regexpert';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { cmEditorComTabRpOpenedRuleiAtom } from '../../state/atoms';
import { CmEditorComTabRpRegExpFlagsDropdown } from './RpRegExpFlagsDropdown';
import { CmEditorComTabRpRegExpHelpButton } from './RpRegExpHelpButton';

export const CmEditorComTabRpRegExpRow = ({
  pattern,
  flags,
  setPattern,
  onPatternChanged,
  onFlagToggle,
}: {
  pattern: string;
  flags: string;
  setPattern: (pattern: string) => void;
  onPatternChanged: (pattern: string) => void;
  onFlagToggle: (flag: StrRegExpFlag) => void;
}) => {
  const config = useCmEditorRpValidationConfig(useAtomValue(cmEditorComTabRpOpenedRuleiAtom) != null);

  return (
    <div className="flex items-end gap-1">
      <div className="min-w-0 grow">
        <TextInput
          label={translateEditorBase(EditorLocaleKey.CmRpRegExp)}
          value={pattern}
          onInput={setPattern}
          onChanged={onPatternChanged}
        />
      </div>
      <CmEditorComTabRpRegExpHelpButton helpText={config?.regExpHelpText ?? null} />
      <CmEditorComTabRpRegExpFlagsDropdown
        flags={flags}
        onToggle={onFlagToggle}
      />
    </div>
  );
};
