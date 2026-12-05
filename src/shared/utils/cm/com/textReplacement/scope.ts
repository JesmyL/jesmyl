import { makeRegExp } from 'regexpert';
import { CmComTextReplacementScope } from 'shared/api';

const cmScopeDigitsReg = makeRegExp('/^\\d+$/');

export const parseCmComTextReplacementScope = (value: string | nil): CmComTextReplacementScope | 3 => {
  if (!value) return CmComTextReplacementScope.TrackSlides;
  if (!cmScopeDigitsReg.test(value)) throw value;

  const scope = Number(value);

  if (`${scope}` !== value) throw value;
  if (scope === CmComTextReplacementScope.SimpleText) return scope;
  if (scope === CmComTextReplacementScope.TrackSlides) return scope;
  if (scope === (CmComTextReplacementScope.SimpleText | CmComTextReplacementScope.TrackSlides)) return scope;

  throw value;
};

export const serializeCmComTextReplacementScope = (scope: CmComTextReplacementScope | 3): string =>
  scope === CmComTextReplacementScope.TrackSlides ? '' : `${scope}`;
