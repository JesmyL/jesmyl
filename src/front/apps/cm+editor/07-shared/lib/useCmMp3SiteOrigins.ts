import { QueryKey } from '#basis/model/QueryKey.model';
import { cmTsjrpcClient } from '$cm/shared/tsjrpc';
import { useQuery } from '@tanstack/react-query';

export const useCmMp3SiteOrigins = () => {
  const { data } = useQuery({
    queryKey: [QueryKey.CmMp3SiteOrigins],
    queryFn: () => cmTsjrpcClient.takeMp3SiteOrigins(),
    staleTime: Infinity,
  });

  return data;
};
