import { TsjrpcClient } from '#basis/tsjrpc/Tsjrpc.client';
import { CmComAudioMarkPack } from 'shared/api';
import { CmTsjrpcModel } from 'shared/api/tsjrpc/cm/tsjrpc.model';
import { extractNumber, itNumSort } from 'shared/utils';
import { takeFlatCmComAudioMarkPack } from 'shared/utils/cm/com/takeFlatCmComAudioMarkPack.utils';
import { forEachObjectEntries, objectKeys } from 'shared/utils/object.utils';
import { cmIDB } from '../state/cmIDB';

export const cmTsjrpcClient = new (class Cm extends TsjrpcClient<CmTsjrpcModel> {
  constructor() {
    super({
      scope: 'Cm',
      methods: {
        takeFreshComAudioMarksPack_v1: {
          onResponse: pack => {
            if (!pack) return;

            const parsedMarks = takeFlatCmComAudioMarkPack(pack.marks);
            if (!parsedMarks) return;

            const marks: CmComAudioMarkPack = {};

            forEachObjectEntries(parsedMarks, (key, srcPack) => {
              if (!srcPack) return;

              marks[key] ??= {};

              objectKeys(srcPack)
                .map(timeKey => [timeKey, extractNumber(timeKey)] as const)
                .sort((left, right) => itNumSort(left[1], right[1]))
                .forEach(([timeKey]) => {
                  if (marks[key]) marks[key][timeKey] = srcPack[timeKey];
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
