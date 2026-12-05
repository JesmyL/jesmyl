import { CmAudioTail, CmComOrderWid, CmComTextReplacementScope, IExportableCom } from 'shared/api';
import { applyCmComTextReplacements } from 'shared/utils/cm/com/textReplacement';
import { CmComTextReplacementSearchBranch } from '../model/com';

export const takeCmComTextReplacementSearchBranch = (
  com: IExportableCom,
  stagei: number,
): CmComTextReplacementSearchBranch | null => {
  if (!com.rp?.length) return null;

  if (stagei === 0) {
    return { texts: takeReplacedTexts(com, CmComTextReplacementScope.SimpleText, null) };
  }

  const tail = com.al?.[stagei - 1];
  if (tail == null) return null;

  return { texts: takeReplacedTexts(com, CmComTextReplacementScope.TrackSlides, tail) };
};

const takeReplacedTexts = (com: IExportableCom, scope: CmComTextReplacementScope, tail: CmAudioTail | nil) =>
  com.t.flatMap((text, texti) => {
    const ordws = takeTextPoolOrderWids(com, texti);
    const perBlockTexts = (ordws.length ? ordws : [0 as CmComOrderWid]).map(ordw =>
      applyCmComTextReplacements(text, com.rp, { comw: com.w, m: com.m, scope, tail, ordw }),
    );

    return Array.from(new Set(perBlockTexts));
  });

const takeTextPoolOrderWids = (com: IExportableCom, texti: number): CmComOrderWid[] =>
  com.o?.filter(order => order.t === texti).map(order => order.w) ?? [];
