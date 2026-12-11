import { CmComTextReplacementScope } from 'shared/api';
import { CmComTextReplacementOptions, CmComTextReplacementRuleLine } from './model';

export const makeCmComTextReplacementRuleLines = (
  options: CmComTextReplacementOptions,
): CmComTextReplacementRuleLine[] => {
  const lines: CmComTextReplacementRuleLine[] = [];

  if (options.hasSimple) lines.push({ scope: CmComTextReplacementScope.SimpleText, tail: null });
  options.tails.forEach(tail => lines.push({ scope: CmComTextReplacementScope.TrackSlides, tail }));

  return lines;
};
