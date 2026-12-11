import { QueryKey } from '#basis/model/QueryKey.model';
import { smartSearchFilterIdAtom } from '#basis/state/isNumberSearchAtom';
import { useQuery, skipToken } from '@tanstack/react-query';
import { useAtomValue } from 'atomaric';
import { cmEditorClientTsjrpcMethods } from './cm-editor.tsjrpc.methods';

export const useCmEditorSmartSearchComws = () => {
  const filterId = useAtomValue(smartSearchFilterIdAtom);

  return useQuery({
    queryKey: [QueryKey.CmEditorSmartSearchComws, filterId],
    queryFn: filterId == null ? skipToken : () => cmEditorClientTsjrpcMethods.getSmartSearchComws_2({ filterId }),
    enabled: filterId != null,
    refetchOnMount: 'always',
  });
};
