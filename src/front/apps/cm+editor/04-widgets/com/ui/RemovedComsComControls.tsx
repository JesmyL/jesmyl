import { translateEditorBase } from '#basis/locale';
import { TheIconSendButton } from '#shared/ui/sends/the-icon-send-button/TheIconSendButton';
import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { IExportableCom } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

export const CmEditorComRemovedComsControls = (com: IExportableCom) => (
  <div className="flex gap-2">
    <TheIconSendButton
      icon="PlusSignCircle"
      className="text-xOK"
      confirm={translateEditorBase(EditorLocaleKey.CmEditBackup)}
      onSend={() => cmEditComClientTsjrpcMethods.bringBackToLife({ comw: com.w })}
    />
    <TheIconSendButton
      icon="CancelCircleHalfDot"
      className="text-xKO"
      confirm={translateEditorBase(EditorLocaleKey.CmEditDestroy)}
      onSend={() => cmEditComClientTsjrpcMethods.destroy({ comw: com.w })}
    />
  </div>
);
