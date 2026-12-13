import { translateBase } from '#basis/locale';
import { Button } from '#shared/components/ui/button';
import { ConfirmContent, makeToastKOMoodConfig } from '#shared/ui/modal';
import { cmEditorComAudioMarkPlaceholderSettingsAtom } from '$cm+editor/entities/com-audio';
import { cmEditComExternalsClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { CmAudioSrc, CmComWid } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { takeCmAudioMarkSelectorByPlaceholderKey } from 'shared/utils/cm/com/takeCmAudioMarkPlaceholderKey.utils';
import { toast } from 'sonner';

interface Props {
  comw: CmComWid;
  src: CmAudioSrc;
  strId: CmBroadcastMonolineSlideOrdStrId;
}

export const CmEditorComAudioMarkPlaceholderSettingsDeleteButton = ({ comw, src, strId }: Props) => (
  <ConfirmContent
    confirm={<>{translateBase(BaseLocaleKey.Delete)}</>}
    content={onConfirm => (
      <Button
        className="text-xKO"
        onClick={async () => {
          if (!(await onConfirm())) return;

          try {
            await cmEditComExternalsClientTsjrpcMethods.updateAudioMarkPlaceholders({
              comw,
              src,
              remove: takeCmAudioMarkSelectorByPlaceholderKey(strId.slice(1)),
            });
          } catch {
            toast(translateBase(BaseLocaleKey.Error), makeToastKOMoodConfig());
            return;
          }

          cmEditorComAudioMarkPlaceholderSettingsAtom.reset();
        }}
      >
        {translateBase(BaseLocaleKey.Delete)}
      </Button>
    )}
  />
);
