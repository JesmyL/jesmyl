import { CmComTextReplacementOptionKey } from 'shared/api';
import { CmComTextReplacementOptions } from './model';
import { serializeCmComTextReplacementScope } from './scope';

// всё надо сортировать — по ключам QueryKey, в каждом значении тоже нужна сортировка, например в `t` md5-хвосты сортируются; сортировка везде одна — ASC
export const serializeCmComTextReplacementOptions = ({
  disabled,
  scope,
  tails,
  orderWids,
}: CmComTextReplacementOptions): string => {
  const parts: string[] = [];

  if (disabled) parts.push(CmComTextReplacementOptionKey.Disabled);
  if (orderWids.size) parts.push(`o=${[...orderWids].sort((a, b) => a - b).join(';')}`);

  const scopePart = serializeCmComTextReplacementScope(scope);
  if (scopePart) parts.push(`s=${scopePart}`);

  if (tails.length) parts.push(`t=${[...tails].sort().join(';')}`);

  return parts.join('&');
};
