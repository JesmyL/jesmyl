import { environment } from '#shared/environment';
import { DexieDB } from '#shared/lib/DexieDB';
import { LocalSokiAuth } from 'shared/api';
import { PushLogoutEvent } from 'shared/model/index/push.model';

interface Storage {
  auth: LocalSokiAuth;
  token: string | null;
  pendingLogoutEvent: PushLogoutEvent | null;
}

class AuthIDB extends DexieDB<Storage> {
  constructor() {
    super(environment.authIDBStoreName, {
      auth: [{}],
      token: [null],
      pendingLogoutEvent: [null],
    });
  }
}

export const authIDB = new AuthIDB();
