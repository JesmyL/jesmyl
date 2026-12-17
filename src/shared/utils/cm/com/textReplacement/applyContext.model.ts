import { CmAudioTail, CmComOrderWid, CmComTextReplacementScope, CmComWid } from 'shared/api';

export type CmComTextReplacementSurfaceContext = {
  scope: CmComTextReplacementScope | 3;
  tail: CmAudioTail | nil;
};

export type CmComTextReplacementApplyContext = CmComTextReplacementSurfaceContext & {
  comw: CmComWid;
  m: number;
  ordw: CmComOrderWid;
  offset?: number;
};
