import { twMerge } from 'tailwind-merge';

export const takeCmEditorComTabRpPreviewBlockClassName = ({
  hasNoChanges,
  hasOrphanLastIndex,
  isBound,
  showChords,
  hiddenClassName,
  isClickable,
  errorsCount,
}: {
  hasNoChanges?: boolean;
  hasOrphanLastIndex?: boolean;
  isBound?: boolean;
  showChords: boolean;
  hiddenClassName?: string;
  isClickable: boolean;
  errorsCount: number;
}) =>
  twMerge(
    'composition-block styled-block text-left mb-3 border-2 border-transparent relative',
    showChords ? 'chorded-block' : 'without-chords',
    hiddenClassName,
    isClickable && 'pointer',
    isBound === false && 'opacity-50',
    isBound && 'bg-x2',
    (hasNoChanges || !!errorsCount || hasOrphanLastIndex) && 'border-xKO',
  );
