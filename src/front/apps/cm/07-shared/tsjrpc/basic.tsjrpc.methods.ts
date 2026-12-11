import { TsjrpcClient } from '#basis/tsjrpc/Tsjrpc.client';
import { CmTsjrpcModel } from 'shared/api/tsjrpc/cm/tsjrpc.model';
import { extractNumber, itNumSort } from 'shared/utils';
import { parseCmComAudioMarkPack } from 'shared/utils/cm/com/parseCmComAudioMarkPack.utils';
import { forEachObjectEntries, objectKeys } from 'shared/utils/object.utils';
import { cmIDB } from '../state/cmIDB';

export const cmTsjrpcClient = new (class Cm extends TsjrpcClient<CmTsjrpcModel> {
  constructor() {
    super({
      scope: 'Cm',
      methods: {
        takeFreshComAudioMarksPack_v2: {
          onResponse: pack => {
            const parsedMarks = pack && parseCmComAudioMarkPack(pack.marks);
            if (!pack || !parsedMarks) return;

            const marks: NonNullable<typeof pack.marks> = {};

            forEachObjectEntries(parsedMarks, (key, srcPack) => {
              if (!srcPack) return;

              marks[key] ??= {};

              objectKeys(srcPack)
                .map(extractNumber)
                .sort(itNumSort)
                .forEach(time => {
                  if (marks[key]) marks[key][time] = srcPack[time];
                });
            });

            cmIDB.tb.comAudioTrackMarks_v3.put({ ...pack, marks });
          },
        },
        pullComComments: {
          onResponse: comments => {
            if (comments) cmIDB.tb.comCommentBlocks.put(comments);
          },
        },
      },
    });
  }
})();
