import { CmComTextReplacementOptionKey } from 'shared/api';
import { CmComTextReplacementOptions } from './model';

// всё надо сортировать — по ключам QueryKey, в каждом значении тоже нужна сортировка, например в `t` md5-хвосты сортируются; сортировка везде одна — ASC
export const serializeCmComTextReplacementOptions = ({
  disabled,
  hasSimple,
  tails,
  orderWids,
}: CmComTextReplacementOptions): string => {
  const parts: string[] = [];

  if (disabled) parts.push(CmComTextReplacementOptionKey.Disabled);
  if (orderWids.size) parts.push(`o=${[...orderWids].sort((a, b) => a - b).join(';')}`);
  if (hasSimple) parts.push(CmComTextReplacementOptionKey.Scope);
  if (tails.length) parts.push(`t=${[...tails].sort().join(';')}`);

  return parts.join('&');
};
