import { CmComTextReplacementOptionKey } from 'shared/api';

const cmSimpleFlagReg = /^[123]$/;

const parseCmComTextReplacementSimpleFlag = (value: string): boolean => {
  if (!cmSimpleFlagReg.test(value)) throw value;

  return value !== '2';
};

export const parseCmComTextReplacementFlag = (part: string): boolean => {
  const segments = part.split('=');
  const [key, value] = segments;

  if (segments.length === 1) return true;
  if (
    key === CmComTextReplacementOptionKey.Disabled ||
    key === CmComTextReplacementOptionKey.AllowSymbols ||
    segments.length !== 2 ||
    !value
  )
    throw part;

  return parseCmComTextReplacementSimpleFlag(value);
};
