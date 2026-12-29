import { makeRegExp } from 'regexpert';

const isValidNamedGroupName = (name: string) => {
  if (!name || name.includes('/') || /[\s:;&\\<>\\(\\)\\[\\]{}]/.test(name)) return false;

  try {
    makeRegExp(`/(?<${name}>a)/`);
    return true;
  } catch {
    return false;
  }
};

export const parseCmComTextReplacementNamedGroups = (value: string): Map<string, number> => {
  if (value.includes(':')) throw value;

  const namedGroups = new Map<string, number>();
  for (const [slotIndex, name] of value.split(';').entries()) {
    if (!name) continue;
    if (!isValidNamedGroupName(name) || namedGroups.has(name)) throw value;
    namedGroups.set(name, slotIndex + 1);
  }

  return namedGroups;
};

export const takeCmComTextReplacementNamedGroups = (value: string | null): Map<string, number> => {
  if (value === null) return new Map();

  try {
    return parseCmComTextReplacementNamedGroups(value);
  } catch {
    return new Map();
  }
};
