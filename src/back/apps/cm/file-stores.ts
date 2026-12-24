import { FileStore } from 'back/complect/FileStore';
import { ChordPack, CmComWidRefGroupDict, EeStorePack } from 'shared/api';

export const chordPackFileStore = new FileStore<ChordPack>('/apps/cm/chordTracks.json', {});
export const eePackFileStore = new FileStore<EeStorePack>('/apps/cm/eeStorage.json', {});

export const cmComWidRefGroupDictFileStore = new FileStore<CmComWidRefGroupDict>(
  '/apps/cm/comWidRefGroupDict.json',
  {},
);
