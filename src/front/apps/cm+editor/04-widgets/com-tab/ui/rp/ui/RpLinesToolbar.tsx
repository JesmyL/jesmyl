import { CmComTextReplacementRule } from 'shared/api';
import { CmEditorComTabRpLineSelector } from './RpLineSelector';
import { CmEditorComTabRpPreviewStateToggle } from './RpPreviewStateToggle';

export const CmEditorComTabRpLinesToolbar = ({
  rules,
  isToggleDisabled,
}: {
  rules: CmComTextReplacementRule[];
  isToggleDisabled: boolean;
}) => (
  <div className="flex flex-wrap items-center gap-2">
    <CmEditorComTabRpLineSelector rules={rules} />
    <CmEditorComTabRpPreviewStateToggle disabled={isToggleDisabled} />
  </div>
);
