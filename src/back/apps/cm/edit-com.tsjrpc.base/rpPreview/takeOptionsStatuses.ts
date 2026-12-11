import { CmAudioTail, Langi } from 'shared/api';
import { CmComRpOptionStatus, CmComRpOptionsStatusesArgs } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';
import { makeRpPreview } from './makePreview';

export const takeRpOptionsStatuses = (
  com: CmCom,
  args: CmComRpOptionsStatusesArgs,
  langi?: Langi,
): CmComRpOptionStatus[] => {
  const { comw, rules } = args;

  const makeStatus = (tail: CmAudioTail | nil): CmComRpOptionStatus => {
    const blocks = makeRpPreview(com, { comw, rules, isTrack: tail !== null, tail }, langi);
    const hasChanges = blocks.some(block =>
      block.segments.some(segment => segment.kind !== CmComRpPreviewSegmentKind.Equal),
    );

    return {
      tail,
      hasChanges: hasChanges ? Bool.True : Bool.False,
      hasErrors: blocks.some(block => block.errors.length > 0) ? Bool.True : Bool.False,
    };
  };

  return [makeStatus(null), ...(com.audio ?? []).map(makeStatus)];
};
