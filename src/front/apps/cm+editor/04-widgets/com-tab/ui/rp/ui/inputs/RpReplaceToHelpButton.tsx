import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComTabRpHelpButton } from './RpHelpButton';

export const CmEditorComTabRpReplaceToHelpButton = ({ helpText }: { helpText: string | nil }) => (
  <CmEditorComTabRpHelpButton
    titleKey={EditorLocaleKey.CmRpReplaceToHelpTitle}
    helpText={helpText}
  />
);
