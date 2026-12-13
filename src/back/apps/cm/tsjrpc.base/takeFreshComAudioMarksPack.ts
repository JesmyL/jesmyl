import { CmComAudioMarkPack, CmComWid } from 'shared/api';
import { takeFlatCmComAudioMarkPack } from 'shared/utils/cm/com/takeFlatCmComAudioMarkPack.utils';

export const makeFreshComAudioMarksPack_v1 = (
  comw: CmComWid,
  holder: { marks: CmComAudioMarkPack | nil; m: number } | null,
) => holder && { comw, m: holder.m, marks: takeFlatCmComAudioMarkPack(holder.marks) };
