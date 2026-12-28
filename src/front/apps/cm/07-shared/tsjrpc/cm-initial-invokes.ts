import { soki } from '#shared/soki';
import { cmIDB } from '../state/cmIDB';
import { cmTsjrpcClient } from './basic.tsjrpc.methods';

export const cmInitialInvokes = () => {
  const getFreshes = async () => {
    const lastModfiedAt = await cmIDB.get.lastModifiedAt();
    const hiddenModifiedAt = await cmIDB.get.hiddenLastModifiedAt();
    await cmTsjrpcClient.requestFreshes({ lastModfiedAt, hiddenModifiedAt });
  };

  soki.onBeforeAuthorizeEvent.listen(() => {
    cmIDB.remove.lastModifiedAt();
    cmIDB.remove.hiddenLastModifiedAt();
  });
  soki.onAuthorizeEvent.listen(getFreshes);

  soki.listenOnConnectionOpenEvent(getFreshes);
};
