import { QueryKey } from '#basis/model/QueryKey.model';
import { cmTsjrpcClient } from '$cm/shared/tsjrpc';
import { useQuery } from '@tanstack/react-query';
import { CmAudioSrc, parseCmAudioTail } from 'shared/api';
import { Bool } from 'shared/enums';
import { checkIsNotNil } from 'shared/utils/checkIs';

export const useCmEditorComAudioTailIsLocal = (src: CmAudioSrc, isEnabled?: boolean) => {
  const tail = parseCmAudioTail(src);

  const { data } = useQuery({
    queryKey: [QueryKey.CmGetAudioTailHost, tail],
    queryFn: () => {
      if (!tail) throw 'audio tail expected';
      return cmTsjrpcClient.getAudioTailHost({ tail });
    },
    enabled: isEnabled === true && checkIsNotNil(tail),
    staleTime: 0,
  });

  return data?.isLocal === Bool.True;
};
