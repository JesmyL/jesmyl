import { CmComTextReplacementOptions } from './model';
import { applyCmComTextReplacementOptionPart } from './parseOptionPart';

export const parseCmComTextReplacementOptions = (options: string): CmComTextReplacementOptions => {
  const result: CmComTextReplacementOptions = {
    disabled: false,
    allowSymbols: false,
    hasSimple: false,
    tails: [],
    orderWids: new Map(),
    namedGroups: null,
  };
  if (!options) return result;
  const seenKeys = new Set<string>();

  for (const part of options.split('&')) applyCmComTextReplacementOptionPart(part, seenKeys, result);

  return result;
};
