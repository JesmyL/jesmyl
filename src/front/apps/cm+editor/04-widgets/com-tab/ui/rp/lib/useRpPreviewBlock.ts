import { useState } from 'react';
import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { takeCmEditorComTabRpPreviewBlockClassName } from './blockClass.utils';
import { takeCmEditorComTabRpBlockBaseLength, takeCmEditorComTabRpLastIndexInput } from './lastIndex.utils';

export const useCmEditorComTabRpPreviewBlock = (props: {
  block: { segments: CmComRpPreviewSegment[]; errors?: unknown[] };
  showChords: boolean;
  hiddenClassName?: string;
  hasNoChanges?: boolean;
  hasOrphanLastIndex?: boolean;
  isBound?: boolean;
  lastIndex?: number;
  onClick?: unknown;
}) => {
  const [focusedRawValue, setFocusedRawValue] = useState<string | nil>(null);
  const baseLength = takeCmEditorComTabRpBlockBaseLength(props.block.segments);
  const parsedFocusedValue = focusedRawValue == null ? null : takeCmEditorComTabRpLastIndexInput(focusedRawValue);
  const currentLastIndex = focusedRawValue == null ? (props.lastIndex ?? 0) : parsedFocusedValue;

  return {
    className: takeCmEditorComTabRpPreviewBlockClassName({
      hasNoChanges: props.hasNoChanges,
      hasOrphanLastIndex: props.hasOrphanLastIndex,
      isBound: props.isBound,
      showChords: props.showChords,
      hiddenClassName: props.hiddenClassName,
      isClickable: !!props.onClick,
      errorsCount: props.block.errors?.length ?? 0,
    }),
    highlightLastIndex: parsedFocusedValue != null && parsedFocusedValue <= baseLength ? parsedFocusedValue : null,
    isLastIndexExceeded: currentLastIndex != null && currentLastIndex > baseLength,
    isLastIndexFocused: focusedRawValue != null,
    setFocusedRawValue,
  };
};
