import { describe, expect, it } from 'vitest';
import {
  takeCmComAudioMarkPackTimeKey,
  takeCmComAudioMarkPackTimeRenamedKey,
} from './takeCmComAudioMarkPackTimeKey.utils';

describe('takeCmComAudioMarkPackTimeKey', () => {
  it('stores whole seconds with a decimal part', () => {
    expect(takeCmComAudioMarkPackTimeKey(12)).toBe('12.0');
    expect(takeCmComAudioMarkPackTimeKey('12')).toBe('12.0');
    expect(takeCmComAudioMarkPackTimeKey('12.0')).toBe('12.0');
  });

  it('keeps the reserved zero key as bare zero', () => {
    expect(takeCmComAudioMarkPackTimeKey(0)).toBe('0');
    expect(takeCmComAudioMarkPackTimeKey('0')).toBe('0');
    expect(takeCmComAudioMarkPackTimeKey('0.11')).toBe('0');
  });

  it('keeps fractional keys as their scalar string', () => {
    expect(takeCmComAudioMarkPackTimeKey(12.3)).toBe('12.3');
    expect(takeCmComAudioMarkPackTimeKey(12.35)).toBe('12.35');
    expect(takeCmComAudioMarkPackTimeKey(12.1)).toBe('12.1');
    expect(takeCmComAudioMarkPackTimeKey('12.11')).toBe('12.11');
  });
});

describe('takeCmComAudioMarkPackTimeRenamedKey', () => {
  it('renames integer-like keys to the canonical form', () => {
    expect(takeCmComAudioMarkPackTimeRenamedKey('12')).toBe('12.0');
    expect(takeCmComAudioMarkPackTimeRenamedKey('1000')).toBe('1000.0');
  });

  it('leaves zero and all decimal-point keys byte-for-byte', () => {
    expect(takeCmComAudioMarkPackTimeRenamedKey('0')).toBe('0');
    expect(takeCmComAudioMarkPackTimeRenamedKey('12.0')).toBe('12.0');
    expect(takeCmComAudioMarkPackTimeRenamedKey('12.35')).toBe('12.35');
    expect(takeCmComAudioMarkPackTimeRenamedKey('12.1')).toBe('12.1');
    expect(takeCmComAudioMarkPackTimeRenamedKey('12.11')).toBe('12.11');
    expect(takeCmComAudioMarkPackTimeRenamedKey('0.11')).toBe('0.11');
    expect(takeCmComAudioMarkPackTimeRenamedKey('12.00')).toBe('12.00');
  });
});
