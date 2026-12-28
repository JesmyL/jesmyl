import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { CmAudioSrc, CmComWid } from 'shared/api';

export const useCmEditorComAudioDetach = (comw: CmComWid | nil) => {
  return async (link: CmAudioSrc): Promise<boolean> => {
    if (comw == null) return false;

    await cmEditComClientTsjrpcMethods.toggleAudioLink({ comw, link });
    return true;
  };
};
