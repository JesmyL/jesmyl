import { CmComOrderWid } from 'shared/api';
import { CmComRpPreviewBlock } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { describe, expect, it } from 'vitest';
import { makeCmEditorComTabRpCulpritRuleis } from './culpritRuleis';

const makeBlock = (errors: { error: string; rulei?: number }[], ordw = 1): CmComRpPreviewBlock => ({
  ordw: ordw as CmComOrderWid,
  header: '',
  segments: [],
  errors,
});

describe('rp culprit ruleis', () => {
  it('collects only attributed errors across all blocks', () => {
    expect([
      ...makeCmEditorComTabRpCulpritRuleis([
        makeBlock([{ error: 'a', rulei: 0 }, { error: 'b' }]),
        makeBlock([{ error: 'c', rulei: 3 }], 2),
      ]),
    ]).toEqual([0, 3]);
  });

  it('returns an empty set without preview blocks', () => {
    expect(makeCmEditorComTabRpCulpritRuleis([]).size).toBe(0);
  });
});
