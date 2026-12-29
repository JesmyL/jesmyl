import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as captions from './RpUnusedNamedGroupsCaptions';

vi.mock('#basis/locale', () => ({
  translateEditorBase: (_key: number, params?: { r?: string; n?: string }) =>
    params?.r !== undefined ? `${params.r} - ${params.n}` : `unused:${params?.n}`,
}));

describe('rp named group captions', () => {
  it('renders bare reference captions with neutral styling', () => {
    const { container } = render(
      <captions.CmEditorComTabRpBareNamedGroupRefsCaptions refs={[{ ref: '$1', name: 'кот' }]} />,
    );
    const node = container.firstElementChild!;

    expect(node.textContent).toBe('$1 - кот');
    expect(node.className).toContain('text-x3');
    expect(node.className).not.toContain('text-xKO');
  });

  it('exports no unused group caption component anymore', () => {
    expect(Object.keys(captions)).toEqual(['CmEditorComTabRpBareNamedGroupRefsCaptions']);
  });
});
