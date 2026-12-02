import { AtomaricLocalStorage, configureAtomaric } from 'atomaric';
import { produce } from 'immer';
import { useSyncExternalStore } from 'react';

configureAtomaric({
  useSyncExternalStore,
  keyPathSeparator: '/',
  produce,
  storage: new AtomaricLocalStorage(),
});
