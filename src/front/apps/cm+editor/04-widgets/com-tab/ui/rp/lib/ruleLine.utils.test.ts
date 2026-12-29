import { parseCmAudioTail } from 'shared/api';
import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { describe, expect, it } from 'vitest';
import { takeCmEditorComTabRpRuleLine, takeCmEditorComTabRpRuleLineIds } from './ruleLine.utils';

const tail = (value: string) => parseCmAudioTail(value)!;

const options = (hasSimple: boolean, tails: string[]): CmComTextReplacementOptions => ({
  disabled: false,
  allowSymbols: false,
  hasSimple,
  tails: tails.map(tail),
  orderWids: new Map(),
  namedGroups: null,
});

const lineOf = (opts: CmComTextReplacementOptions | nil, selectedTail: string | nil = null) =>
  takeCmEditorComTabRpRuleLine(opts, selectedTail == null ? null : tail(selectedTail));

describe('rp rule line', () => {
  it('uses a single simple line', () => {
    expect(lineOf(options(true, []))).toEqual({ isTrack: false, tail: null });
  });

  it('keeps a single tail line and falls back to it', () => {
    expect(lineOf(options(false, ['aaa']))).toEqual({ isTrack: true, tail: tail('aaa') });
    expect(lineOf(options(false, ['aaa']), 'ccc')).toEqual({ isTrack: true, tail: tail('aaa') });
  });

  it('defaults to the simple line for an s + several tails rule', () => {
    const opts = options(true, ['aaa', 'bbb']);

    expect(lineOf(opts)).toEqual({ isTrack: false, tail: null });
    expect(lineOf(opts, 'bbb')).toEqual({ isTrack: true, tail: tail('bbb') });
    expect(lineOf(opts, 'ccc')).toEqual({ isTrack: false, tail: null });
  });

  it('defaults to the first tail for a tails-only rule', () => {
    const opts = options(false, ['bbb', 'aaa']);

    expect(lineOf(opts)).toEqual({ isTrack: true, tail: tail('bbb') });
    expect(lineOf(opts, 'aaa')).toEqual({ isTrack: true, tail: tail('aaa') });
    expect(lineOf(opts, 'ccc')).toEqual({ isTrack: true, tail: tail('bbb') });
  });

  it('forces the simple line for a lineless rule', () => {
    expect(lineOf(options(false, []))).toEqual({ isTrack: false, tail: null });
  });

  it('keeps unknown tails as valid lines', () => {
    expect(lineOf(options(false, ['zzz']))).toEqual({ isTrack: true, tail: tail('zzz') });
  });

  it('falls back to the simple line without parsed options', () => {
    expect(lineOf(null)).toEqual({ isTrack: false, tail: null });
  });
});

describe('rp rule line ids', () => {
  it('puts the simple line first and keeps parsed tail order', () => {
    expect(takeCmEditorComTabRpRuleLineIds(options(true, ['bbb', 'aaa']))).toEqual([null, tail('bbb'), tail('aaa')]);
    expect(takeCmEditorComTabRpRuleLineIds(options(false, ['bbb', 'aaa']))).toEqual([tail('bbb'), tail('aaa')]);
  });
});
