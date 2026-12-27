import { qualityIntervalsA } from './qualityIntervalsA';
import { qualityIntervalsB } from './qualityIntervalsB';
import { qualityIntervalsAddSus } from './qualityIntervalsAddSus';
import { qualityIntervalsAltered } from './qualityIntervalsAltered';
import { qualityIntervalsJazzAliases } from './qualityIntervalsJazzAliases';

export const qualityIntervals: Record<string, number[]> = {
  ...qualityIntervalsA,
  ...qualityIntervalsB,
  ...qualityIntervalsAddSus,
  ...qualityIntervalsAltered,
  ...qualityIntervalsJazzAliases,
};

export const qualityOptionalIntervals: Record<string, number[]> = { m7sus4: [3] };
