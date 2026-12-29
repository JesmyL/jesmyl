import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComTabRpHelpButton } from './RpHelpButton';

export const CmEditorComTabRpRegExpHelpButton = ({ helpText }: { helpText: string | nil }) => (
  <CmEditorComTabRpHelpButton
    titleKey={EditorLocaleKey.CmRpRegExpHelpTitle}
    helpText={helpText}
  />
);
