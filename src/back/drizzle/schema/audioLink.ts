import { integer, pgTable, smallint, text } from 'p/d';
import { CmAudioTail, HttpLink, HttpNumLeadLink } from 'shared/api';
import { Bool } from 'shared/enums';

export const audioLinkDB = pgTable('audioLinks', {
  key: text('key').primaryKey().$type<CmAudioTail>(),
  md5: text('md5').notNull().unique(),
  link: text('link').notNull().$type<HttpLink | HttpNumLeadLink | ''>(),
  duration: integer('duration'),
  local: smallint('local').default(Bool.False).$type<Bool>(),
});
