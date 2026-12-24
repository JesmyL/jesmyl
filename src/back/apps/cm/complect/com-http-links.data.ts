import { HttpLink, HttpNumLeadLinkKey } from 'shared/api';
import { Bool } from 'shared/enums';
import { CmOrigin } from 'shared/model/cm/mp3.model';
import { objectEntries } from 'shared/utils/object.utils';

export type CmHttpLinkDataEntry = { host: string; path?: string; http?: Bool };

export const numLeadToHttpLinkData = {
  '1~': { host: 'holychords.pro', path: 'uploads/music' },
  '2~': { host: 'holychords.pro', path: 'storage/music' },
  '3~': { host: 'ps.vkuseraudio.net', path: 'audio/ee' },
  '4~': { host: 'fonki.pro', path: 'plugin/sounds/uploads' },
  '5~': { host: 'kg-music.club', path: 'wp-content/uploads' },
  '6~': { host: 'hvalite.com', path: 'uploads/audio/examples' },
  '7~': { host: 'alliluya.com', path: 'attachments/article' },
  '8~': { host: 'archive.org', path: 'download/songsofrevival' },
  '9~': { host: 'livepleer.com', path: 'uploaded/mp3' },
  '10~': { host: 'moosic.my.mail.ru', path: 'file' },
  '11~': { host: 'youthsongs.ru' },
  '12~': { host: 'mp3xa.me' },
  '13~': { host: 'cdn.mp3xa.me' },
  '14~': { host: 'm.my.mail.ru' },
  '15~': { host: 'my.mail.ru' },
} satisfies Record<HttpNumLeadLinkKey, CmHttpLinkDataEntry>;

export const takeCmHttpLinkDataEntry = (key: string): CmHttpLinkDataEntry | null =>
  objectEntries(numLeadToHttpLinkData).find(([configKey]) => configKey === key)?.[1] ?? null;

export const takeCmHttpLinkConfigOrigin = ({ host, http }: CmHttpLinkDataEntry): CmOrigin =>
  `${http ? 'http' : 'https'}://${host}`;

export const takeCmHttpLinkConfigUrl = (entry: CmHttpLinkDataEntry): HttpLink =>
  `${takeCmHttpLinkConfigOrigin(entry)}/${entry.path ? entry.path + '/' : ''}`;

export const takeCmMp3SiteOrigins = (): CmOrigin[] => {
  const origins = new Set<CmOrigin>();
  objectEntries(numLeadToHttpLinkData).forEach(([, entry]) => origins.add(takeCmHttpLinkConfigOrigin(entry)));
  return Array.from(origins);
};
