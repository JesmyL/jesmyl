import { CmAudioTail, CmComOrderWid, CmComTextReplacementRule, CmComTextReplacementScope, CmComWid } from 'shared/api';

export type CmComTextReplacementSurfaceContext = {
  scope: CmComTextReplacementScope | 3;
  tail: CmAudioTail | nil;
  extraRules?: CmComTextReplacementRule[] | nil;
};

export type CmComTextReplacementApplyContext = CmComTextReplacementSurfaceContext & {
  comw: CmComWid;
  m: number;
  ordw: CmComOrderWid;
  offset?: number;
};

export type CmComTextReplacementRenderContext = CmComTextReplacementSurfaceContext & {
  comw: CmComWid;
  m: number;
  rules: CmComTextReplacementRule[] | nil;
};
