import { parseCmComTextReplacementNamedGroups } from './parseNamedGroups';

export const serializeCmComTextReplacementNamedGroups = (namedGroups: Map<string, number>): string => {
  const slots: string[] = [];
  namedGroups.forEach((groupi, name) => {
    if (Number.isInteger(groupi) && groupi >= 1) slots[groupi - 1] = name;
  });
  while (slots.length && !slots[slots.length - 1]) slots.pop();

  return slots.map(name => name ?? '').join(';');
};

export const canonicalizeCmComTextReplacementNamedGroups = (value: string): string => {
  try {
    return serializeCmComTextReplacementNamedGroups(parseCmComTextReplacementNamedGroups(value));
  } catch {
    return value;
  }
};
