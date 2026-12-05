import { translateEditorBase } from '#basis/locale';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

export const CmEditorComTabRpRuleDisabledLabel = ({ hasBlockingErrors }: { hasBlockingErrors: boolean }) => (
  <div className="flex items-center gap-1 pb-2 text-xKO">
    <LazyIcon
      icon={hasBlockingErrors ? 'Cancel02' : 'CheckmarkSquare01'}
      className={hasBlockingErrors ? 'text-xKO' : 'text-xOK'}
    />
    {translateEditorBase(EditorLocaleKey.CmRpRuleDisabled)}
  </div>
);
