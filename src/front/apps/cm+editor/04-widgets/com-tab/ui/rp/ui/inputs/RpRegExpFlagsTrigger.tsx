import { translateEditorBase } from '#basis/locale';
import { Button } from '#shared/components/ui/button';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { twMerge } from 'tailwind-merge';

export const CmEditorComTabRpRegExpFlagsTrigger = ({ flags, isOpen }: { flags: string; isOpen: boolean }) => (
  <Button
    asSpan
    className="min-w-0 shrink"
  >
    {flags ? (
      <span className="truncate">{flags}</span>
    ) : (
      <span className="text-x3">{translateEditorBase(EditorLocaleKey.CmRpRegExpFlagsPlaceholder)}</span>
    )}
    <LazyIcon
      icon="ArrowDown01"
      className={twMerge(isOpen && 'rotate-180', 'transition-[rotate]')}
    />
  </Button>
);
