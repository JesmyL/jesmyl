import { CmComMod, CmComOrderWid, CmComTextReplacementRule, CmComWid, Langi } from 'shared/api';
import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';
import { describe, expect, it } from 'vitest';
import { makeRpPreview } from './makePreview';

const comw = 1 as CmComWid;
const ordw = 1 as CmComOrderWid;
const rules: CmComTextReplacementRule[] = [['/b/g', 'X', 'D&o=1&s=1']];
const overlongRules: CmComTextReplacementRule[] = [['/abc/g', 'а'.repeat(70), 'o=1&s=1']];
const com = new CmCom(
  { w: comw, m: CmComMod.def, n: 'Test', l: Langi.Ru, t: ['abc'], c: [], o: [{ w: ordw, t: 0 }] },
  null,
  null,
  Bool.False,
);
const preview = (rulei?: number, previewRules = rules) =>
  makeRpPreview(com, { comw, rules: previewRules, rulei, isTrack: false, tail: null }, Langi.Ru);
const trackRules: CmComTextReplacementRule[] = [['/abc/g', 'X', 'o=1']];
const previewTrack = (rulei?: number, previewRules = trackRules) =>
  makeRpPreview(com, { comw, rules: previewRules, rulei, isTrack: true, tail: null }, Langi.Ru);

describe('rp per-rule preview', () => {
  it('shows the diff of a pure track rule without tails', () => {
    const segments = previewTrack(0)[0].segments;

    expect(segments).toContainEqual({ kind: CmComRpPreviewSegmentKind.Removed, text: 'abc', isPrev: false });
    expect(segments).toContainEqual({ kind: CmComRpPreviewSegmentKind.Added, text: 'X', isPrev: false });
  });

  it('still excludes a pure track rule without tails from the whole-song preview', () => {
    const segments = previewTrack()[0].segments;

    expect(segments.every(({ kind }) => kind === CmComRpPreviewSegmentKind.Equal)).toBe(true);
  });

  it('shows the diff of a disabled rule', () => {
    const segments = preview(0)[0].segments;

    expect(segments).toContainEqual({ kind: CmComRpPreviewSegmentKind.Removed, text: 'b', isPrev: false });
    expect(segments).toContainEqual({ kind: CmComRpPreviewSegmentKind.Added, text: 'X', isPrev: false });
  });

  it('still skips a disabled rule in the whole-song preview', () => {
    const segments = preview()[0].segments;

    expect(segments.every(({ kind }) => kind === CmComRpPreviewSegmentKind.Equal)).toBe(true);
  });

  it('keeps the diff when the rule result introduces text errors', () => {
    const block = preview(0, overlongRules)[0];

    expect(block.segments).toContainEqual({
      kind: CmComRpPreviewSegmentKind.Removed,
      text: 'abc',
      isPrev: false,
    });
    expect(block.segments).toContainEqual({
      kind: CmComRpPreviewSegmentKind.Added,
      text: 'а'.repeat(70),
      isPrev: false,
    });
    expect(block.errors.length).toBeGreaterThan(0);
  });
});
