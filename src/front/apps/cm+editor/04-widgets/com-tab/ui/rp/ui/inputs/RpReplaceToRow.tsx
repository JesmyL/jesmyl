import { translateEditorBase } from '#basis/locale';
import { TextInput } from '#shared/ui/TextInput';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComTabRpReplaceToHelpButton } from './RpReplaceToHelpButton';

export const CmEditorComTabRpReplaceToRow = ({
  value,
  setValue,
  save,
  helpText,
}: {
  value: string;
  setValue: (value: string) => void;
  save: (value: string) => void;
  helpText: string | nil;
}) => (
  <div className="flex items-end gap-1">
    <div className="min-w-0 grow">
      <TextInput
        label={translateEditorBase(EditorLocaleKey.CmRpReplaceTo)}
        value={value}
        onInput={setValue}
        onChanged={save}
      />
    </div>
    <CmEditorComTabRpReplaceToHelpButton helpText={helpText} />
  </div>
);
