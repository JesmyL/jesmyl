import { makeRedLogText } from 'back/utils.exec';

/** Мост обязан жить: любая необработанная ошибка логируется и не завершает процесс. */
export const installBridgeProcessGuards = () => {
  process.on('uncaughtException', error => {
    console.error(makeRedLogText(`[SSH bridge] Необработанное исключение: ${error?.message ?? error}`));
  });

  process.on('unhandledRejection', reason => {
    console.error(makeRedLogText(`[SSH bridge] Необработанный промис: ${reason}`));
  });
};
