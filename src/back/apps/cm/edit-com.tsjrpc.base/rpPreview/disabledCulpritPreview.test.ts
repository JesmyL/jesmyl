import { CmComMod, CmComOrderWid, CmComTextReplacementRule, CmComWid, Langi } from 'shared/api';
import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';
import { describe, expect, it } from 'vitest';
import { makeRpPreview } from './makePreview';

const comw = 1 as CmComWid;
const ordw = 1 as CmComOrderWid;
const text = 'кто же я, что Божий свет';
const com = new CmCom(
  { w: comw, m: CmComMod.def, n: 'Test', l: Langi.Ru, t: [text], c: [], o: [{ w: ordw, t: 0 }] },
  null,
  null,
  Bool.False,
);
const preview = (rules: CmComTextReplacementRule[]) =>
  makeRpPreview(com, { comw, rules, isTrack: false, tail: null }, Langi.Ru)[0];
const rule = (options: string): CmComTextReplacementRule => ['/(Божий)/g', '$1#', options];
const error = 'Присутствуют недопустимые символы: #';

describe('rp disabled culprit preview', () => {
  it('adds disabled rule text errors with its rulei and no diff', () => {
    const block = preview([rule('D&o=1&s=1')]);

    expect(block.errors).toContainEqual({ error, rulei: 0 });
    expect(block.segments.every(({ kind }) => kind === CmComRpPreviewSegmentKind.Equal)).toBe(true);
  });

  it('keeps working for an enabled culprit', () => {
    const block = preview([rule('o=1&s=1')]);

    expect(block.errors).toContainEqual({ error, rulei: 0 });
    expect(block.segments.some(({ kind }) => kind !== CmComRpPreviewSegmentKind.Equal)).toBe(true);
  });
});
