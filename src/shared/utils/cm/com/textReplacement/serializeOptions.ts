import { CmComTextReplacementOptionKey } from 'shared/api';
import { CmComTextReplacementOptions } from './model';
import { canonicalizeCmComTextReplacementNamedGroups } from './serializeNamedGroups';

// всё надо сортировать — по ключам QueryKey, в каждом значении тоже нужна сортировка, например в `t` md5-хвосты сортируются; сортировка везде одна — ASC
export const serializeCmComTextReplacementOptions = ({
  disabled,
  allowSymbols,
  hasSimple,
  tails,
  orderWids,
  namedGroups,
}: CmComTextReplacementOptions): string => {
  const parts: string[] = [];

  if (disabled) parts.push(CmComTextReplacementOptionKey.Disabled);
  if (allowSymbols) parts.push(CmComTextReplacementOptionKey.AllowSymbols);
  if (namedGroups !== null) {
    const canonicalNamedGroups = canonicalizeCmComTextReplacementNamedGroups(namedGroups);
    if (canonicalNamedGroups) parts.push(`${CmComTextReplacementOptionKey.NamedGroups}=${canonicalNamedGroups}`);
  }
  const orderWidEntries = [...orderWids].sort(([a], [b]) => a - b);
  if (orderWidEntries.length) {
    parts.push(
      `o=${orderWidEntries.map(([wid, lastIndex]) => (lastIndex > 0 ? `${wid}:${lastIndex}` : `${wid}`)).join(';')}`,
    );
  }
  if (hasSimple) parts.push(CmComTextReplacementOptionKey.Scope);
  if (tails.length) parts.push(`t=${[...tails].sort().join(';')}`);

  return parts.join('&');
};
