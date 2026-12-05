import { CmComTextReplacementRule, CmComTextReplacementScope } from 'shared/api';
import { takeCmEditorComTabRpScopeUnion } from './scopeUnion.utils';

describe('rp scope union', () => {
  it('returns 0 for no rules', () => {
    expect(takeCmEditorComTabRpScopeUnion([])).toBe(0);
    expect(takeCmEditorComTabRpScopeUnion(null)).toBe(0);
  });

  it('excludes disabled rules', () => {
    expect(takeCmEditorComTabRpScopeUnion([['/a/g', 'b', 'D']])).toBe(0);
  });

  it('treats a missing scope as track slides', () => {
    expect(takeCmEditorComTabRpScopeUnion([['/a/g', 'b', 'o=1']])).toBe(CmComTextReplacementScope.TrackSlides);
  });

  it('unions active rule scopes including pure track-only rules', () => {
    const rules: CmComTextReplacementRule[] = [
      ['/a/g', 'b', 's=3'],
      ['/b/g', 'c', 's=1'],
      ['/c/g', 'd', 's=2'],
      ['/d/g', 'e', 'D&s=1'],
    ];

    expect(takeCmEditorComTabRpScopeUnion(rules)).toBe(
      CmComTextReplacementScope.SimpleText | CmComTextReplacementScope.TrackSlides,
    );
  });
});
