import { QueryKey } from '#basis/model/QueryKey.model';
import { cmIDB } from '$cm/shared/state';
import { cmTsjrpcClient } from '$cm/shared/tsjrpc';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { CmComVisitsDict } from '../model/RatingSortedComList.model';

export const useCmComVisits = () => {
  const snapshot = cmIDB.useValue.comwVisits();
  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: [QueryKey.CmRatingSortedComListVisits],
    queryFn: () => cmTsjrpcClient.getComwVisits(),
  });

  const [shown, setShown] = useState<CmComVisitsDict | nil>(null);
  const [prev, setPrev] = useState<CmComVisitsDict | nil>(null);
  const shownRef = useRef<CmComVisitsDict | nil>(null);

  useEffect(() => {
    if (!data) return;

    setPrev(shownRef.current);
    setShown(data);
    shownRef.current = data;
  }, [data]);

  const refresh = async () => {
    const result = await refetch();

    // Сохраняем в IDB только по кнопке обновления.
    if (result.isSuccess && result.data) await cmIDB.set.comwVisits({ visits: result.data, m: Date.now() });
  };

  const snapshotVisits = snapshot?.visits ?? {};
  const visits = shown ?? data ?? snapshotVisits;

  return {
    snapshot,
    visits,
    // Без сохранённого снимка прибавки не показываем: все дельты нулевые.
    base: snapshot ? (prev ?? snapshotVisits) : visits,
    isLoading,
    isFetching,
    refresh,
  };
};
