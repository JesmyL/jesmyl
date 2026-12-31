import { TsjrpcClient } from '#basis/tsjrpc/Tsjrpc.client';
import { cmIDB } from '$cm/ext';
import { CmComWid } from 'shared/api';
import { CmEditCatTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-cat.tsjrpc.model';
import { CmEditComExternalsTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com-externals.tsjrpc.model';
import { CmEditComOrderTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com-order.tsjrpc.model';
import { CmComCreatePayload, CmEditComTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com.tsjrpc.model';
import { CmEditorTsjrpcModel } from 'shared/api/tsjrpc/cm/editor.tsjrpc.model';
import { textToNormalizedNewlines } from 'shared/utils/string.utils';
import { cmEditorComChordEditsHistoryAtom, cmEditorComTextsEditsHistoryAtom } from '../state/atoms';
import { cmComEditorAudioMarksEditPacksAtom, comEditorBusiesAtom } from '../state/com';
import { pushComChordBlockToBuffer, pushComTextBlockToBuffer } from './comBlockEditsBuffer';

export const cmEditCatClientTsjrpcMethods = new (class CmEditCat extends TsjrpcClient<CmEditCatTsjrpcModel> {
  constructor() {
    super({
      scope: 'CmEditCat',
    });
  }
})();

const makeOnChangeBlock = (col: 'c' | 't') => {
  return async (args: { texti: number; comw: CmComWid; value: string }) => {
    args.value = textToNormalizedNewlines(args.value);
    const text = (await cmIDB.tb.coms.get(args.comw))?.[col]?.[args.texti];

    if (col === 't') pushComTextBlockToBuffer(args.comw, args.texti, text);
    else pushComChordBlockToBuffer(args.comw, args.texti, text);
  };
};

const normalizeTexts = (texts: string[]) => texts.map(textToNormalizedNewlines);

const normalizeNewComPayload = (args: { value: CmComCreatePayload }) => {
  args.value.n = textToNormalizedNewlines(args.value.n);
  args.value.t = normalizeTexts(args.value.t);
  args.value.c = normalizeTexts(args.value.c);
  if (args.value.c1) args.value.c1 = normalizeTexts(args.value.c1);
};

const makeCleaner = (atom: typeof cmEditorComTextsEditsHistoryAtom) => {
  return (args: { comw: CmComWid }) => atom.do.update(history => (history[args.comw] = {}));
};

export const cmEditComClientTsjrpcMethods = new (class CmEditCom extends TsjrpcClient<CmEditComTsjrpcModel> {
  constructor() {
    super({
      scope: 'CmEditCom',
      methods: {
        changeRp: {},

        changeTextBlock: { beforeSend: makeOnChangeBlock('t') },
        insertTextBlock: { beforeSend: makeCleaner(cmEditorComTextsEditsHistoryAtom) },
        removeTextBlock: { beforeSend: makeCleaner(cmEditorComTextsEditsHistoryAtom) },

        changeChordBlock: { beforeSend: makeOnChangeBlock('c') },
        insertChordBlock: { beforeSend: makeCleaner(cmEditorComChordEditsHistoryAtom) },
        removeChordBlock: { beforeSend: makeCleaner(cmEditorComChordEditsHistoryAtom) },

        textCaps: {
          beforeSend: args => {
            args.texts = normalizeTexts(args.texts);
          },
        },
        newCom: { beforeSend: normalizeNewComPayload },
      },
    });
  }
})();

export const cmEditComExternalsClientTsjrpcMethods =
  new (class CmEditComExternals extends TsjrpcClient<CmEditComExternalsTsjrpcModel> {
    constructor() {
      super({
        scope: 'CmEditComExt',
        methods: {
          updateAudioMarks_v2: {
            onResponse: ({ marks, comw }) => {
              cmIDB.tb.comAudioTrackMarks_v3.put({ marks, comw });
              cmComEditorAudioMarksEditPacksAtom.do.removeMarks(comw, marks);
            },
          },
          changeAudioMarkTime_v1: {
            onResponse: pack => {
              if (!pack) return;
              cmIDB.tb.comAudioTrackMarks_v3.put({ marks: pack.marks, comw: pack.comw });
              cmComEditorAudioMarksEditPacksAtom.do.removeMarks(pack.comw, pack.marks);
            },
          },
          takeFreshComAudioMarkPlaceholders: {
            onResponse: ({ comw, amp }) => {
              cmIDB.tb.comAudioMarkPlaceholders.put({ comw, amp });
            },
          },
          updateAudioMarkPlaceholders: {
            onResponse: ({ comw, amp }) => {
              cmIDB.tb.comAudioMarkPlaceholders.put({ comw, amp });
            },
          },
        },
      });
    }
  })();

export const cmEditComOrderClientTsjrpcMethods =
  new (class CmEditComOrder extends TsjrpcClient<CmEditComOrderTsjrpcModel> {
    constructor() {
      super({
        scope: 'CmEditComOrder',
      });
    }
  })();

export const cmEditorClientTsjrpcMethods = new (class CmEditor extends TsjrpcClient<CmEditorTsjrpcModel> {
  constructor() {
    super({
      scope: 'CmEditor',
      methods: {
        watchComBusies: { beforeSend: () => comEditorBusiesAtom.set(null) },
      },
    });
  }
})();
