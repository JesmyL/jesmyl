import { QueryKey } from '#basis/model/QueryKey.model';
import { useQuery } from '@tanstack/react-query';
import { CmComWid } from 'shared/api';
import { checkIsNil } from 'shared/utils/checkIs';
import { cmEditComExternalsClientTsjrpcMethods } from '../lib/cm-editor.tsjrpc.methods';

export const useFetchFreshComAudioMarkPlaceholders = (comw: CmComWid | nil) =>
  useQuery({
    queryKey: [QueryKey.CmFreshComAudioMarkPlaceholders, comw],
    enabled: !checkIsNil(comw),
    staleTime: 10000,
    queryFn: () =>
      checkIsNil(comw) ? null : cmEditComExternalsClientTsjrpcMethods.takeFreshComAudioMarkPlaceholders({ comw }),
  });
