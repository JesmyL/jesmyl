import { describe, expect, it } from 'vitest';
import { takeCmAudioMarkPlaceholderKey } from 'shared/utils/cm/com/takeCmAudioMarkPlaceholderKey.utils';
import { migrateLegacyAmpSelector } from './migrateComAudioMarkPlaceholders.utils';

const keyOf = (selector: number[]) => takeCmAudioMarkPlaceholderKey(migrateLegacyAmpSelector(selector as never));

describe('migrateComAudioMarkPlaceholders legacy selector mapping', () => {
  it('flags a 4-element tuple with old samei >= 1 as w777 before building the key', () => {
    expect(keyOf([22, 1, 2, 1])).toBe('22l1r2w777');
    expect(keyOf([22, 0, 2, 3])).toBe('22r2w777');
  });

  it('keeps a zero 4th element and shorter tuples as bare keys without a w part', () => {
    expect(keyOf([22, 1, 2, 0])).toBe('22l1r2');
    expect(keyOf([22, 1, 2])).toBe('22l1r2');
    expect(keyOf([22])).toBe('22');
  });
});
