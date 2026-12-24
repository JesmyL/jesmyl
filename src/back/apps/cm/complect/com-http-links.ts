import { numLeadToHttpLinkData } from './com-http-links.data';
import { parseAlliluyaPage } from './mp3-parsers/alliluya';
import { parseFonkiPage } from './mp3-parsers/fonki';
import { parseHolyChordsPage } from './mp3-parsers/holychords/parseHolyChordsPage';
import { parseHvalitePage } from './mp3-parsers/hvalite';
import { parseKgMusicPage } from './mp3-parsers/kg-music';
import { parseMailruPage } from './mp3-parsers/mailru';
import { CmMp3PageParser } from './mp3-parsers/model';
import { parseMp3xaPage } from './mp3-parsers/mp3xa';
import { parseYouthsongsPage } from './mp3-parsers/youthsongs';

export type CmHttpLinkConfigKey = keyof typeof numLeadToHttpLinkData;

export const numLeadToHttpPages = {
  '1~': parseHolyChordsPage,
  '2~': parseHolyChordsPage,
  '3~': null,
  '4~': parseFonkiPage,
  '5~': parseKgMusicPage,
  '6~': parseHvalitePage,
  '7~': parseAlliluyaPage,
  '8~': null,
  '9~': null,
  '10~': parseMailruPage,
  '11~': parseYouthsongsPage,
  '12~': parseMp3xaPage,
  '13~': null,
  '14~': parseMailruPage,
  '15~': parseMailruPage,
} satisfies Record<CmHttpLinkConfigKey, CmMp3PageParser | null>;

export * from './com-http-links.data';
export * from './com-http-links.reverse.utils';
export * from './com-http-links.utils';
