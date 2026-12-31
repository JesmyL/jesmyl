import { bigint, integer, pgTable, text } from 'drizzle-orm/pg-core';
import { MenuComToolName, SokiAppName } from 'shared/api';
import { CmEditorComToolName } from 'shared/model/cm/cm-editor-com-tool.enum';
import { emptyTextArraySQL } from './lib/const';
import { userDB, UserId } from './user';

const typeExample = (name: string) => bigint(name, { mode: 'number' }).notNull().default(0);

const modColumn = <Name extends `${SokiAppName}${Uppercase<string>}${string}Mod`>(name: Name) =>
  ({ [name]: typeExample(name) }) as Record<Name, ReturnType<typeof typeExample>>;

export const userExtDB = pgTable('userExt', {
  userId: bigint('userId', { mode: 'number' })
    .unique()
    .notNull()
    .$type<UserId>()
    .references(() => userDB.id, { onDelete: 'cascade' }),

  ...modColumn('cmFavComMod'),
  ...modColumn('cmFavComToolsMod'),
  ...modColumn('cmEToolsMod'),

  cmFavComTools: text('cmFavComTools').array().$type<MenuComToolName[]>().notNull().default(emptyTextArraySQL),
  cmComTools: integer('cmComTools').array().$type<MenuComToolName[]>().notNull().default([]),
  eTools: integer('eTools').array().$type<CmEditorComToolName[]>().notNull().default([]),

  cmCommAlts: text('cmCommAlts').array().notNull().default(emptyTextArraySQL),
});
