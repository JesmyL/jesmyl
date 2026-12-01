import { atom } from 'atomaric';
import { TextTransferWindow } from 'shared/api';

export const indexTextTransferSecretKeyAtom = atom('');
export const indexTextTransferDeviceDetailsAtom = atom<TextTransferWindow | null>(null);
