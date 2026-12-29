import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CmEditorComTabRpRegExpUnusedNamedGroupErrors } from './RpRegExpUnusedNamedGroupErrors';

vi.mock('#basis/locale', () => ({
  translateEditorBase: (_key: number, params?: { n?: string }) => `Неиспользуемая группа (?<${params?.n}>`,
}));

describe('rp regexp unused named group errors', () => {
  it('renders one error line per unused group with error styling', () => {
    const { container } = render(<CmEditorComTabRpRegExpUnusedNamedGroupErrors names={['кот', 'пёс']} />);
    const rows = container.querySelectorAll('div');

    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toBe('Неиспользуемая группа (?<кот>');
    expect(rows[1].textContent).toBe('Неиспользуемая группа (?<пёс>');
    expect(Array.from(rows).every(row => row.className.includes('text-xKO'))).toBe(true);
  });
});
