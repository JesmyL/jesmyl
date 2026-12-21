import { describe, expect, it } from 'vitest';
import { takeCmComCleanLineText } from './takeCmComCleanLineText.utils';

describe('takeCmComCleanLineText', () => {
  it('strips repeat marker runs with adjacent underscores', () => {
    expect(takeCmComCleanLineText('//_раз два_\\\\')).toBe('раз два');
    expect(takeCmComCleanLineText('///_раз_\\\\\\')).toBe('раз');
  });

  it('strips markers in the middle of a line', () => {
    expect(takeCmComCleanLineText('начало //_повтор_\\\\ конец')).toBe('начало повтор конец');
    expect(takeCmComCleanLineText('начало //_повтор_\\\\ _второй_\\\\ конец')).toBe('начало повтор _второй конец');
  });

  it('keeps user underscores that are not adjacent to markers', () => {
    expect(takeCmComCleanLineText('сло_во')).toBe('сло_во');
    expect(takeCmComCleanLineText('_начало_')).toBe('_начало_');
    expect(takeCmComCleanLineText('//_сло_во_\\\\')).toBe('сло_во');
  });

  it('keeps lines without markers unchanged', () => {
    expect(takeCmComCleanLineText('обычная строка')).toBe('обычная строка');
    expect(takeCmComCleanLineText('')).toBe('');
  });
});
