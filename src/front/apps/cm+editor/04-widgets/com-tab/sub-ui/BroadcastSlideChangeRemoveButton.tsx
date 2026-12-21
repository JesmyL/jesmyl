import { translateEditorBase } from '#basis/locale';
import { Button } from '#shared/components';
import { ConfirmContent } from '#shared/ui/modal';
import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { CmComWid } from 'shared/api';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

export const CmEditorComTabBroadcastSlideChangeRemoveButton = ({
  comw,
  nameSpacei,
  strId,
  onClose,
}: {
  comw: CmComWid;
  nameSpacei: number;
  strId: CmBroadcastMonolineSlideOrdStrId;
  onClose: () => void;
}) => (
  <ConfirmContent
    confirm={translateEditorBase(EditorLocaleKey.CmEditorSlideChangeRemoveConfirm)}
    content={onConfirm => (
      <Button
        onClick={async () => {
          if (!(await onConfirm())) return;

          await cmEditComClientTsjrpcMethods.removeComSlideChangeMark({
            comw,
            nameSpacei,
            strid: strId,
          });
          onClose();
        }}
      >
        {translateEditorBase(EditorLocaleKey.CmEditorSlideChangeRemove)}
      </Button>
    )}
  />
);
