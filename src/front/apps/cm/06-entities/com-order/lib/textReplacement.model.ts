import { CmAudioTail, CmComTextReplacementRule, CmComTextReplacementScope, CmComWid } from 'shared/api';

export type CmComOrderTextReplacementRenderValue = {
  comw: CmComWid;
  m: number;
  rules: CmComTextReplacementRule[] | nil;
  scope: CmComTextReplacementScope | 3;
  tail: CmAudioTail | nil;
};
