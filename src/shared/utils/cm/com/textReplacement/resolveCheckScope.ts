import { CmComTextReplacementScope } from 'shared/api';

export const resolveCmComTextReplacementCheckScope = (
  scope: CmComTextReplacementScope | 3,
): CmComTextReplacementScope =>
  scope & CmComTextReplacementScope.TrackSlides && !(scope & CmComTextReplacementScope.SimpleText)
    ? CmComTextReplacementScope.TrackSlides
    : CmComTextReplacementScope.SimpleText;
