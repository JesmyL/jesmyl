import { CmEditorComTabRpPreviewStateToggle } from './RpPreviewStateToggle';

export const CmEditorComTabRpLinesToolbar = ({ isToggleDisabled }: { isToggleDisabled: boolean }) => (
  <div className="flex flex-wrap items-center gap-2">
    <CmEditorComTabRpPreviewStateToggle disabled={isToggleDisabled} />
  </div>
);
