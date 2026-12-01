import { setTimeoutPipe } from '#shared/lib/hookEffectPipe';
import { soki } from '#shared/soki';
import { textTransferWindowsAtom } from '$index/shared/state';
import { textTransferKickEvent, textTransferTsjrpcClient } from '$index/shared/tsjrpc';
import { useEffect, useRef } from 'react';
import { emptyFunc } from 'shared/utils';

export const useIndexTextTransferRoomJoin = () => {
  const leavePipeRef = useRef<ReturnType<typeof setTimeoutPipe> | nil>(null);

  // Вход в комнату при монтировании и выход при реальном размонтировании страницы.
  useEffect(() => {
    // Повторный монтаж (StrictMode) отменяет отложенный leave предыдущего прохода.
    leavePipeRef.current?.reset();

    const join = () => {
      textTransferTsjrpcClient
        .join()
        .then(({ windows }) => textTransferWindowsAtom.set(windows ?? []))
        .catch(emptyFunc);
    };

    const unlistenOpen = soki.listenOnConnectionOpenEvent(join);
    const unlistenKick = textTransferKickEvent.listen(join);

    return () => {
      unlistenOpen();
      unlistenKick();
      // StrictMode сразу монтирует эффект заново и повторный join дедуплицируется клиентом,
      // поэтому leave шлём макрозадачей: повторный монтаж успеет её отменить и устройство не выйдет из комнаты.
      leavePipeRef.current = setTimeoutPipe(() => {
        textTransferTsjrpcClient.leave().catch(emptyFunc);
      }, 0);
    };
  }, []);
};
