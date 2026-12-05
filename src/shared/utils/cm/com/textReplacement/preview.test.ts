import { describe, expect, it } from 'vitest';

import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { makeCmComRpPreviewSegments } from 'shared/utils/cm/com/textReplacement';

describe('makeCmComRpPreviewSegments', () => {
  it('marks whole-song replacements as removed and added', () => {
    expect(makeCmComRpPreviewSegments('кот', 'кот', 'пёс')).toEqual([
      { kind: CmComRpPreviewSegmentKind.Removed, text: 'кот', isPrev: false },
      { kind: CmComRpPreviewSegmentKind.Added, text: 'пёс', isPrev: false },
    ]);
  });

  it('underlines text changed by previous rules', () => {
    const segments = makeCmComRpPreviewSegments('кот', 'кот пёс', 'кот пёс идёт');

    expect(segments).toEqual([
      { kind: CmComRpPreviewSegmentKind.Equal, text: 'кот', isPrev: false },
      { kind: CmComRpPreviewSegmentKind.Equal, text: ' пёс', isPrev: true },
      { kind: CmComRpPreviewSegmentKind.Added, text: ' идёт', isPrev: false },
    ]);
  });
});
