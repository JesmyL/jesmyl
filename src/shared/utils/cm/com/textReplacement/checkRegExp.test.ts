import { describe, expect, it } from 'vitest';

import { checkIsCmComTextReplacementRegExp, makeCmComTextReplacementRegExp } from 'shared/utils/cm/com/textReplacement';

describe('checkIsCmComTextReplacementRegExp', () => {
  it.each(['/abc/g', '/^\\d+$/i', '/(a|b)/u'])('accepts %s', regExp => {
    expect(checkIsCmComTextReplacementRegExp(regExp)).toBe(true);
  });

  it.each(['/[', 'abc', '/abc/x', ''])('rejects %s', regExp => {
    expect(checkIsCmComTextReplacementRegExp(regExp)).toBe(false);
  });

  it('keeps the engine reason for an invalid regexp', () => {
    expect(makeCmComTextReplacementRegExp('/[')).toEqual({ reg: null, error: expect.any(String) });
  });
});
