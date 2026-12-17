import { translateEditorBase } from '#basis/locale';
import { TextInput } from '#shared/ui/TextInput';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { twMerge } from 'tailwind-merge';
import { takeCmEditorComTabRpLastIndexInput } from '../lib/lastIndex.utils';

export const CmEditorComTabRpPreviewBlockLastIndexInput = ({
  lastIndex,
  isExceeded,
  isOrphan,
  onFocusValueChange,
  onLastIndexChange,
}: {
  lastIndex: number;
  isExceeded: boolean;
  isOrphan?: boolean;
  onFocusValueChange: (value: string | nil) => void;
  onLastIndexChange?: (lastIndex: number) => void;
}) => (
  <div
    className="flex items-center gap-1"
    onClick={event => event.stopPropagation()}
    onFocus={event => event.stopPropagation()}
  >
    <span className="text-[0.7em] text-x3">{translateEditorBase(EditorLocaleKey.CmRpLastIndex)}</span>
    <TextInput
      type="number"
      min={0}
      aria-label={translateEditorBase(EditorLocaleKey.CmRpLastIndex)}
      defaultValue={String(lastIndex)}
      strongDefaultValue
      className={twMerge('h-6 w-14 px-1 py-0 text-[0.8em]', (isExceeded || isOrphan) && 'border-xKO')}
      onFocus={() => onFocusValueChange(String(lastIndex))}
      onInput={onFocusValueChange}
      onChanged={value => {
        const parsed = takeCmEditorComTabRpLastIndexInput(value) ?? 0;
        if (parsed !== lastIndex) onLastIndexChange?.(parsed);
      }}
      onBlur={event => {
        event.stopPropagation();
        onFocusValueChange(null);
      }}
    />
  </div>
);
