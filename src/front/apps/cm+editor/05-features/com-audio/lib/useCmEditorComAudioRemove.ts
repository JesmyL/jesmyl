import { translateBase, translateEditorBase } from '#basis/locale';
import { QueryKey } from '#basis/model/QueryKey.model';
import { makeToastKOMoodConfig, useConfirm, usePrompt } from '#shared/ui/modal';
import { cmTsjrpcClient } from '$cm/shared/tsjrpc';
import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { useQueryClient } from '@tanstack/react-query';
import { CmAudioTail, CmComWid } from 'shared/api';
import { Bool } from 'shared/enums';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { randomOf } from 'shared/randoms';
import { toast } from 'sonner';

export const useCmEditorComAudioRemove = (comw: CmComWid | nil) => {
  const prompt = usePrompt();
  const confirm = useConfirm();
  const queryClient = useQueryClient();

  return async (tail: CmAudioTail): Promise<boolean> => {
    if (comw == null) return false;
    const code = randomOf(12345, 9876543);
    const answer = await prompt(translateEditorBase(EditorLocaleKey.CmEditorAudioRemoveCodePrompt, { c: code }));
    if (answer == null) return false;
    if (+answer !== +code) {
      toast(translateBase(BaseLocaleKey.IncorrectCode), makeToastKOMoodConfig());
      if (!(await confirm(translateEditorBase(EditorLocaleKey.CmEditorAudioDetachConfirm)))) return false;

      await cmEditComClientTsjrpcMethods.toggleAudioLink({ comw, link: tail });
      return true;
    }

    const { isLocal } = await queryClient.fetchQuery({
      queryKey: [QueryKey.CmGetAudioTailHost, tail],
      queryFn: () => cmTsjrpcClient.getAudioTailHost({ tail }),
      staleTime: 0,
    });

    if (isLocal !== Bool.True) {
      await cmEditComClientTsjrpcMethods.toggleAudioLink({ comw, link: tail });
      return true;
    }

    const count = await cmEditComClientTsjrpcMethods.takeComAudioTailUsingComwsCount({ tail });
    if (count > 1 && !(await confirm(translateEditorBase(EditorLocaleKey.CmEditorAudioDeleteUsedConfirm))))
      return false;

    await cmEditComClientTsjrpcMethods.removeComAudio({ comw, tail });
    return false;
  };
};
