import { CmAudioTail, CmComOrderWid, CmComTextReplacementRule, CmComWid } from 'shared/api/complect/apps';
import { CmComRpPreviewSegmentKind } from './edit-com.rp.enum';

export type CmComRpPreviewSegment = {
  kind: CmComRpPreviewSegmentKind;
  text: string;
  isPrev: boolean;
};

export type CmComRpPreviewBlockError = {
  error: string;
  rulei?: number;
};

export type CmComRpPreviewBlock = {
  ordw: CmComOrderWid;
  header: string;
  segments: CmComRpPreviewSegment[];
  errors: CmComRpPreviewBlockError[];
};

export type CmComRpPreviewArgs = {
  comw: CmComWid;
  rules: CmComTextReplacementRule[];
  rulei?: number;
  tail?: CmAudioTail | nil;
  isTrack: boolean;
};
