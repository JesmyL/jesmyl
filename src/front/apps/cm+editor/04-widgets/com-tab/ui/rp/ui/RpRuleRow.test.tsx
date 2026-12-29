import { render } from '@testing-library/react';
import { CmComTextReplacementRule } from 'shared/api';
import { describe, expect, it, vi } from 'vitest';
import { CmEditorComTabRpRuleRow } from './RpRuleRow';

vi.mock('#basis/locale', () => ({
  translateEditorBase: () => 'Текст песни',
}));

vi.mock('../lib/checkRuleErrors', () => ({
  checkCmEditorComTabRpRuleHasErrors: () => false,
}));

vi.mock('../state/atoms', () => ({
  cmEditorComTabRpOpenedRuleiAtom: { set: vi.fn() },
}));

const renderRow = (rule: CmComTextReplacementRule) =>
  render(
    <CmEditorComTabRpRuleRow
      ccom={{} as never}
      rules={[rule]}
      line={{ isTrack: false, tail: null }}
      rule={rule}
      rulei={0}
      isCulprit={false}
      style={{}}
    />,
  );

describe('rp rule list card', () => {
  it('shows named groups and named references in the card summary', () => {
    const { container } = renderRow(['/(a)(b)/g', '$1-$2', 'ng=x;y&o=1&s']);
    const text = container.textContent;

    expect(text).toContain('/(?<x>a)(?<y>b)/g');
    expect(text).toContain('$<x>-$<y>');
  });

  it('keeps a rule without named groups unchanged', () => {
    const { container } = renderRow(['/(a)(b)/g', '$1$2', 'o=1&s']);
    const text = container.textContent;

    expect(text).toContain('/(a)(b)/g');
    expect(text).toContain('$1$2');
    expect(text).not.toContain('(?<');
  });

  it('renders the named view for disabled rules too and keeps them muted', () => {
    const { container } = renderRow(['/(a)(b)/g', '$1-$2', 'D&ng=x;y&o=1&s']);
    const text = container.textContent;

    expect(text).toContain('/(?<x>a)(?<y>b)/g');
    expect(text).toContain('$<x>-$<y>');
    expect(container.firstElementChild?.className).toContain('opacity-50');
  });
});
