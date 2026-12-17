import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';

export interface ICmEditorComTabRpPreviewLineChunk {
  kind: CmComRpPreviewSegmentKind;
  text: string;
  isPrev: boolean;
  chord?: string;
  baseOffset?: number;
}
