import { CmComAudioMarkPack, CmComWid } from 'shared/api';
import { takeLegacyCmComAudioMarkPack } from 'shared/utils/cm/com/takeLegacyCmComAudioMarkPack.utils';

export const makeFreshComAudioMarksPack_v1 = (
  comw: CmComWid,
  holder: { marks: CmComAudioMarkPack | nil; m: number } | null,
) => holder && { comw, m: holder.m, marks: takeLegacyCmComAudioMarkPack(holder.marks) };

export const makeFreshComAudioMarksPack_v2 = (
  comw: CmComWid,
  holder: { marks: CmComAudioMarkPack | nil; m: number } | null,
) => holder && { comw, m: holder.m, marks: holder.marks };
