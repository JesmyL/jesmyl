import { ChordPack, CmComWid, EeStorePack } from 'shared/api/complect/apps';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { CmEditorComTab } from 'shared/model/cm/cm-editor-com-tab.enum';
import { IIncorrects } from 'shared/model/cm/Incorrects';
import { CmMp3PageResource } from 'shared/model/cm/mp3.model';

export type CmEditorTsjrpcModel = {
  requestFreshes: (args: { lastModfiedAt: number }) => void;

  setChords: (args: { chords: ChordPack }) => ChordPack;
  setEEWords: (args: { words: EeStorePack }) => EeStorePack;
  checkTextEe: (args: { texts: string[] }) => IIncorrects[];
  getEEWords: (args: { words: string[] }) => EeStorePack;
  prepareEeWordsList: (args: { isCheckBible: boolean; pageSize: number }) => {
    total: number;
    pageFirstWords: string[];
  };
  takeEeWordsPage: (args: { page: number; pageSize: number; isCheckBible: boolean }) => { words: string[] };
  searchEEWords: (args: { query: string; limit: number }) => { words: EeStorePack; total: number };
  getIncorrectEeWords: () => { words: string[] };
  takeResourceMp3: (args: { src: string; deep?: boolean }) => CmMp3PageResource;

  getSmartSearchFilters: () => {
    filters: { id: BackLocaleKey; title: string; tab?: CmEditorComTab }[];
  };
  getSmartSearchComws_2: (args: { filterId: BackLocaleKey }) => {
    comws: CmComWid[];
    error?: PRecord<CmComWid, string>;
    dsc?: PRecord<CmComWid, string>;
    query?: PRecord<CmComWid, string>;
    tabs?: PRecord<CmComWid, CmEditorComTab>;
  };
  getNlSmallWords: () => string[];

  watchComBusies: (args: { comw: CmComWid }) => void;
  unwatchComBusies: () => void;
};
