import { CmComTextReplacementOptionKey } from 'shared/api';
import { CmComTextReplacementOptions } from './model';
import { parseCmComTextReplacementOrderWids } from './parseOrderWids';
import { parseCmComTextReplacementTails } from './parseTails';
import { parseCmComTextReplacementFlag } from './simpleFlag';

export const applyCmComTextReplacementOptionPart = (
  part: string,
  seenKeys: Set<string>,
  result: CmComTextReplacementOptions,
) => {
  const segments = part.split('=');
  const [key, value] = segments;
  if (
    key === CmComTextReplacementOptionKey.Disabled ||
    key === CmComTextReplacementOptionKey.AllowSymbols ||
    key === CmComTextReplacementOptionKey.Scope
  ) {
    if (seenKeys.has(key)) throw part;
    seenKeys.add(key);
    const flagged = parseCmComTextReplacementFlag(part);
    if (key === CmComTextReplacementOptionKey.Disabled) result.disabled = flagged;
    else if (key === CmComTextReplacementOptionKey.AllowSymbols) result.allowSymbols = flagged;
    else result.hasSimple = flagged;
    return;
  }
  if (key === CmComTextReplacementOptionKey.NamedGroups) {
    if (seenKeys.has(key)) throw part;
    seenKeys.add(key);
    result.namedGroups = segments.slice(1).join('=');
    return;
  }
  if (segments.length !== 2 || !value || seenKeys.has(key)) throw part;
  seenKeys.add(key);
  switch (key) {
    case CmComTextReplacementOptionKey.Tails:
      result.tails = parseCmComTextReplacementTails(value);
      break;
    case CmComTextReplacementOptionKey.Orders:
      result.orderWids = parseCmComTextReplacementOrderWids(value);
      break;
    default:
      throw key;
  }
};
