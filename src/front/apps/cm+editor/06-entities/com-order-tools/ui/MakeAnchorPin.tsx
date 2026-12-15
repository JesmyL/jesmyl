import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { cmEditComOrderClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { CmComOrderWid, CmComWid } from 'shared/api';

export const CmEditorComOrderToolsMakeAnchorPin = ({
  comw,
  ordw,
  targetOrdw,
  disabled,
  onDone,
}: {
  comw: CmComWid;
  ordw: CmComOrderWid;
  targetOrdw: CmComOrderWid;
  disabled: boolean;
  onDone: () => void;
}) => (
  <TheIconButton
    icon="PinLocation01"
    disabled={disabled}
    onClick={async () => {
      await cmEditComOrderClientTsjrpcMethods.setAnchor({ comw, ordw, targetOrdw });
      onDone();
    }}
  />
);
