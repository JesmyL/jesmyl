import { lazyInit } from 'shared/utils/lazyInit';

import { baseWeightsRaw, qualityKeys, qualityWeightsRaw } from './scoringWeights';

const toNumbers = (raw: string) => raw.split(',').map(Number);

export const takeQualityWeights = lazyInit(() => {
  const base = toNumbers(baseWeightsRaw);
  const rows = qualityWeightsRaw.split(';').map(toNumbers);
  const byQuality = new Map<string, Float64Array>();

  for (let qualityIndex = 0; qualityIndex < qualityKeys.length; qualityIndex++) {
    const combined = Float64Array.from(base);
    const row = rows[qualityIndex];

    for (let featureIndex = 0; featureIndex < row.length; featureIndex++) {
      const targetIndex = featureIndex < 12 ? 174 + featureIndex : 250 + featureIndex - 12;
      combined[targetIndex] += row[featureIndex];
    }

    byQuality.set(qualityKeys[qualityIndex], combined);
  }

  return { base: Float64Array.from(base), byQuality };
});

export const qualityWeightsFor = (quality: string): Float64Array => {
  const weights = takeQualityWeights();

  return weights.byQuality.get(quality) ?? weights.base;
};
