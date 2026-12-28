import { currentLangiAtom, translateEditorBase } from '#basis/locale';
import { convertFileToBase64, takeBase64FromDataUrl } from '#shared/lib/convertFileToBase64';
import { makeToastKOMoodConfig } from '#shared/ui/modal';
import { cmEditorComAudioInitAtoms, cmEditorComAudioPendingUploadsAtom } from '$cm+editor/entities/com-audio';
import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { CmComWid } from 'shared/api';
import { audioExtensionsStr, maxUploadAudioBytes } from 'shared/const/cm/audio.const';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { localizeBackLocaleErrorPayload } from 'shared/utils/locale/backLocaleError';
import { toast } from 'sonner';

export const useCmEditorComAudioUpload = (comw: CmComWid) => {
  cmEditorComAudioInitAtoms();

  return async (file: File) => {
    const dotIndex = file.name.lastIndexOf('.');
    const ext = dotIndex > 0 ? file.name.slice(dotIndex + 1).toLowerCase() : '';
    if (!audioExtensionsStr.split(' ').includes(ext)) {
      toast(translateEditorBase(EditorLocaleKey.CmEditorAudioUploadWrongExtension), makeToastKOMoodConfig());
      return;
    }
    if (file.size > maxUploadAudioBytes) {
      toast(translateEditorBase(EditorLocaleKey.CmEditorAudioUploadTooLarge), makeToastKOMoodConfig());
      return;
    }

    const id = `${Date.now()}-${Math.random()}`;
    cmEditorComAudioPendingUploadsAtom.do.update(prev => prev.concat({ id, name: file.name }));

    try {
      const dataUrl = await convertFileToBase64(file);
      await cmEditComClientTsjrpcMethods.uploadComAudio({
        comw,
        name: file.name,
        data: takeBase64FromDataUrl(dataUrl),
      });
    } catch (error) {
      const errorText = localizeBackLocaleErrorPayload('' + error, currentLangiAtom.get()).trim();
      const isReadable = errorText.length > 0 && !errorText.startsWith('#');
      toast(
        isReadable ? errorText : translateEditorBase(EditorLocaleKey.CmEditorAudioUploadFailed),
        makeToastKOMoodConfig(),
      );
    } finally {
      cmEditorComAudioPendingUploadsAtom.do.update(prev => prev.filter(pending => pending.id !== id));
    }
  };
};
