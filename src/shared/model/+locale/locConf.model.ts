import { Langi } from 'shared/api';
import { LocaleBase } from './base';
import { LocaleDynamic } from './dynamic';
import { LocaleCmEditor } from './editor';
import { LocaleGroupKey } from './_LocaleGroupKey';
import { LocaleRemote } from './remote';
import { LocaleTop } from './top';

export type LocConfArgs =
  | { key: LocaleGroupKey.Base; value: LocaleBase<Langi>; mod: number; langi: Langi }
  | { key: LocaleGroupKey.Editor; value: LocaleCmEditor; mod: number; langi: Langi }
  | { key: LocaleGroupKey.Top; value: LocaleTop<Langi>; mod: number; langi: Langi }
  | { key: LocaleGroupKey.Dyn; value: LocaleDynamic<Langi>; mod: number; langi: Langi }
  | { key: LocaleGroupKey.Remote; value: LocaleRemote; mod: number; langi: Langi };

export type LocaleGroupsModifiedAt = {
  base?: number;
  editor?: number;
  top?: number;
  dyn?: Partial<Record<Langi, number>>;
};
