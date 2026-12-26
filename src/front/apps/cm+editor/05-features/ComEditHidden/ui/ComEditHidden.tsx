import { translateEditorBase } from '#basis/locale';
import { ConfirmContent } from '#shared/ui/modal';
import { IconCheckbox } from '#shared/ui/the-icon/IconCheckbox';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

export const CmEditorComEditHidden = (props: {
  checked: boolean;
  name: string;
  onChange: (isHidden: boolean) => Promise<unknown>;
}) => (
  <ConfirmContent
    confirm={translateEditorBase(
      props.checked ? EditorLocaleKey.CmEditorComUnhideConfirm : EditorLocaleKey.CmEditorComHideConfirm,
      { n: props.name },
    )}
    content={onConfirm => (
      <IconCheckbox
        checked={props.checked}
        postfix={translateEditorBase(EditorLocaleKey.CmEditorComHidden)}
        onChange={async isHidden => {
          if (!(await onConfirm())) return;

          await props.onChange(isHidden);
        }}
      />
    )}
  />
);
