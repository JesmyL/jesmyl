import { atom } from 'atomaric';
import {
  CmAudioTail,
  CmComAudioMarkEditPack,
  CmComAudioMarkEditPackValue,
  CmComAudioMarkPack,
  CmComAudioMarkPackTime,
  CmComAudioMarkPackTimeKey,
  CmComWid,
} from 'shared/api';
import { ComEditBusy } from 'shared/api/tsjrpc/cm/editor.tsjrpc.shares.model';
import { checkIsNil } from 'shared/utils/checkIs';
import { forEachObjectEntries, objectKeys, objectLength } from 'shared/utils/object.utils';
import { takeCmComAudioMarkPackTimeKey } from 'shared/utils/cm/com/takeCmComAudioMarkPackTimeKey.utils';

export const removedCompositionsAtom = atom<PRecord<CmComWid, string>>({});
export const comEditorBusiesAtom = atom<ComEditBusy[] | nil>(null);
export const cmComAudioMarksDirectChangeTimesAtom = atom<Set<CmComAudioMarkPackTime>>(new Set());
export const cmComEditorAudioMarksSendPromiseAtom = atom<Promise<unknown> | null>(null);

export const startCmComAudioMarkDirectChange = (time: CmComAudioMarkPackTime) => {
  cmComAudioMarksDirectChangeTimesAtom.do.add(time);

  return () => cmComAudioMarksDirectChangeTimesAtom.do.delete(time);
};

export const trackCmComEditorAudioMarksSend = (promise: Promise<unknown>) => {
  const tracked = promise
    .finally(() => {
      if (cmComEditorAudioMarksSendPromiseAtom.get() === tracked) cmComEditorAudioMarksSendPromiseAtom.set(null);
    })
    .catch(() => null);

  cmComEditorAudioMarksSendPromiseAtom.set(tracked);
};

export const cmComEditorAudioMarksEditPacksAtom = atom((): CmComAudioMarkEditPack => ({}), {
  do: (_set, _get, self) => ({
    putMarks: (
      comw: CmComWid,
      src: CmAudioTail,
      cMarks: PRecord<CmComAudioMarkPackTimeKey, CmComAudioMarkEditPackValue>,
    ) => {
      self.do.update(prev => {
        (prev[comw] ??= {})[src] ??= {};

        prev[comw][src] = { ...prev[comw][src], ...cMarks };
      });
    },
    removeMark: (comw: CmComWid, src: CmAudioTail, time: CmComAudioMarkPackTime) => {
      self.do.update(prev => {
        const linkPack = ((prev[comw] ??= {})[src] ??= {});

        linkPack[takeCmComAudioMarkPackTimeKey(time)] = null;
      });
    },
    renameMark: (comw: CmComWid, src: CmAudioTail, time: CmComAudioMarkPackTime, title: string) => {
      self.do.update(prev => (((prev[comw] ??= {})[src] ??= {})[takeCmComAudioMarkPackTimeKey(time)] = title));
    },
    removeMarks: (comw: CmComWid, cMarks: CmComAudioMarkPack | nil) => {
      if (!cMarks) {
        self.set({});
        return;
      }

      self.do.update(prev => {
        forEachObjectEntries(cMarks, (src, comMarks) => {
          if (!comMarks) return;

          const linkMarks = ((prev[comw] ??= {})[src] ??= {});

          objectKeys(comMarks).forEach(time => delete linkMarks[takeCmComAudioMarkPackTimeKey(time)]);

          objectKeys(linkMarks).forEach(time => {
            if (checkIsNil(comMarks[takeCmComAudioMarkPackTimeKey(time)])) delete linkMarks[time];
          });

          if (!objectLength(linkMarks)) delete prev[comw][src];
        });
      });
    },
  }),
});
