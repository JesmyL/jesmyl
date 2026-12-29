import { fireEvent, render } from '@testing-library/react';
import { AtomaricLocalStorage, configureAtomaric, type Atom } from 'atomaric';
import { produce } from 'immer';
import type { ReactNode } from 'react';
import { useSyncExternalStore } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComTabRpHelpButton } from './RpHelpButton';

configureAtomaric({
  useSyncExternalStore,
  keyPathSeparator: '/',
  produce,
  storage: new AtomaricLocalStorage(),
});

vi.mock('#basis/locale', () => ({
  translateEditorBase: (key: number) => `title-${key}`,
}));

vi.mock('#shared/ui/the-icon/TheIconButton', () => ({
  TheIconButton: ({
    disabled,
    onClick,
    className,
  }: {
    disabled?: boolean;
    onClick?: () => void;
    className?: string;
  }) => (
    <button
      className={className}
      disabled={disabled}
      onClick={onClick}
    >
      ?
    </button>
  ),
}));

vi.mock('#shared/ui/modal', async () => {
  const { useAtomValue } = await import('atomaric');
  const { createElement } = await import('react');
  const Modal = ({ openAtom, children }: { openAtom: Atom<boolean>; children?: ReactNode }) => {
    const isOpen = useAtomValue(openAtom);

    return isOpen ? createElement('div', { 'data-testid': 'modal' }, children) : null;
  };

  return {
    Modal,
    ModalHeader: ({ children }: { children?: ReactNode }) => createElement('h2', null, children),
    ModalBody: ({ children }: { children?: ReactNode }) => createElement('div', null, children),
  };
});

describe('rp help button', () => {
  it('is disabled until help text arrives and renders split lines after opening', () => {
    const { container, rerender } = render(
      <CmEditorComTabRpHelpButton
        titleKey={EditorLocaleKey.CmRpRegExpHelpTitle}
        helpText={null}
      />,
    );
    const button = container.querySelector('button')!;

    expect(button.disabled).toBe(true);
    expect(button.className).toContain('self-end');
    rerender(
      <CmEditorComTabRpHelpButton
        titleKey={EditorLocaleKey.CmRpRegExpHelpTitle}
        helpText={'Первая {{$1}} строка\nВторая {{{n,m}}} строка'}
      />,
    );
    expect(button.disabled).toBe(false);
    fireEvent.click(button);

    const modal = container.querySelector('[data-testid="modal"]');
    expect(modal?.textContent).toContain('Первая $1 строка');
    expect(modal?.textContent).toContain('Вторая {n,m} строка');
    expect(modal?.querySelectorAll('p').length).toBe(2);
    const literals = modal?.querySelectorAll('code');
    expect(literals).toHaveLength(2);
    expect(literals?.[0].textContent).toBe('$1');
    expect(literals?.[1].textContent).toBe('{n,m}');
    expect(literals?.[0].className).toContain('font-mono');
    expect(literals?.[0].className).toContain('bg-x5');
    expect(literals?.[0].className).toContain('py-1');
    expect(literals?.[0].className).toContain('break-all');
    expect(literals?.[0].className).not.toContain('text-xKO');
  });
});
