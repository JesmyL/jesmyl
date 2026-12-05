import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  window.matchMedia = () =>
    ({
      matches: false,
      media: '',
      onchange: null,
      addListener() {},
      removeListener() {},
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
});

vi.mock('@tanstack/react-router', () => ({ useNavigate: () => vi.fn() }));

vi.mock('atomaric', () => ({
  Atom: class {},
  useAtomValue: () => ({ maxAvailableComLineLength: 120 }),
}));

vi.mock('#basis/locale', () => ({
  translateEditorBase: (key: number) => `${key}`,
  translateBase: () => '',
}));

vi.mock('#basis/state/constantsAtom', () => ({ constantsConfigAtom: {} }));

vi.mock('#shared/lib/link-app-actions/usePastedLinkNavigation', () => ({
  usePastedLinkNavigation: () => ({ onPaste: undefined, appActionNavNode: null }),
}));

vi.mock('#shared/ui/modal', () => ({
  makeToastKOMoodConfig: () => ({}),
  ConfirmContent: ({ content }: { content: (onConfirm: () => boolean) => unknown }) => content(() => true),
}));

vi.mock('#shared/ui/sends/send-button/SendButton', () => ({ SendButton: () => null }));

vi.mock('$cm+editor/shared/classes/EditableCom', () => ({
  EditableCom: class {
    static parseBlocks = () => ({
      com: { l: 0, c: ['Em H7 Em'], t: ['Вот волхвы с востока идут'], o: [] },
      errors: [],
    });
  },
}));

vi.mock('$cm+editor/shared/lib/cm-editor.tsjrpc.methods', () => ({
  cmEditComClientTsjrpcMethods: { newCom: vi.fn() },
  cmEditorClientTsjrpcMethods: { getResourceHTMLString: vi.fn() },
}));

vi.mock('$cm+editor/shared/lib/useCmExtractHrefsFromHTML', () => ({ useCmExtractHrefsFromHTML: () => {} }));
vi.mock('$cm+editor/shared/lib/useCmMp3Rules', () => ({ useCmMp3Rules: () => ({ data: [] }) }));
vi.mock('$cm+editor/shared/lib/useTextEeIncorrects', () => ({
  useTextEeIncorrects: () => ({}),
  useTextsEeIncorrects: () => [],
}));
vi.mock('$cm+editor/shared/ui/ObserveUrlResource', () => ({ ObserveUrlResource: () => null }));
vi.mock('$cm+editor/widgets/com-audio', () => ({ CmEditorComAudioControlledList: () => null }));
vi.mock('$cm/ext', () => ({ CmComOrderList: () => null }));
vi.mock('$cm+editor/entities/text', () => ({ CmEditorTextCorrectMessages: () => null }));
vi.mock('./TextableListRedactor', () => ({ CmEditorComCreateComTextableListRedactor: () => null }));
vi.mock('shared/const/cm/Com', () => ({ CmCom: class {} }));
vi.mock('sonner', () => ({ toast: vi.fn() }));

import { CmEditorComCreate } from './NewComposition';

const SOURCE = `Вот волхвы с востока идут Песнь Возрождения

Куплет 1:
Em H7 Em
Вот волхвы с востока идут
Вторая строка текста`;

describe('CmEditorComCreate name auto-fill', () => {
  beforeEach(() => vi.clearAllMocks());

  it('keeps the name empty after multiline paste and fills it on parse press', async () => {
    const { container } = render(<CmEditorComCreate openAtom={{ set: vi.fn() } as never} />);
    const textarea = container.querySelector('textarea')!;
    const nameInput = container.querySelector('#new-com-input-wrapper input') as HTMLInputElement;

    expect(nameInput.value).toBe('');

    await act(async () => {
      fireEvent.change(textarea, { target: { value: SOURCE } });
    });

    expect(nameInput.value).toBe('');

    await act(async () => {
      fireEvent.click(container.querySelector('#new-com-parse-text-button')!);
    });

    await waitFor(() => expect(nameInput.value).toBe('Вот волхвы с востока идут'));
  });
});
