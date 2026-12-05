import { CmComTextReplacementOptionKey } from 'shared/api';
import { CmComTextReplacementOptions } from './model';
import { parseCmComTextReplacementOrderWids } from './parseOrderWids';
import { parseCmComTextReplacementScope } from './scope';
import { parseCmComTextReplacementTails } from './parseTails';

export const parseCmComTextReplacementOptions = (options: string): CmComTextReplacementOptions => {
  const result: CmComTextReplacementOptions = {
    disabled: false,
    scope: parseCmComTextReplacementScope(null),
    tails: [],
    orderWids: new Set(),
  };

  if (!options) return result;

  const seenKeys = new Set<string>();
  for (const part of options.split('&')) {
    const segments = part.split('=');
    const [key, value] = segments;

    if (key === CmComTextReplacementOptionKey.Disabled && segments.length === 1) {
      if (seenKeys.has(key)) throw part;

      seenKeys.add(key);
      result.disabled = true;
      continue;
    }

    if (segments.length !== 2 || !value || seenKeys.has(key)) throw part;

    seenKeys.add(key);

    switch (key) {
      case CmComTextReplacementOptionKey.Scope:
        result.scope = parseCmComTextReplacementScope(value);
        break;
      case CmComTextReplacementOptionKey.Tails:
        result.tails = parseCmComTextReplacementTails(value);
        break;
      case CmComTextReplacementOptionKey.Orders:
        result.orderWids = parseCmComTextReplacementOrderWids(value);
        break;
      default:
        throw key;
    }
  }

  return result;
};
