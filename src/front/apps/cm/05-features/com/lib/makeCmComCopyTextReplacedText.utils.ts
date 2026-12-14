import { CmComOrderTextReplacementRenderValue } from '$cm/entities/com-order';
import { CmComOrderWid } from 'shared/api';
import { comNbspReg } from 'shared/utils/cm/com/const';
import { applyCmComTextReplacements } from 'shared/utils/cm/com/textReplacement';

export const makeCmComCopyTextReplacedText = (
  rawText: string,
  ordw: CmComOrderWid,
  rp: CmComOrderTextReplacementRenderValue | nil,
): string => {
  const text = rp
    ? rawText
        .split('\n')
        .map(line =>
          applyCmComTextReplacements(line, rp.rules, {
            comw: rp.comw,
            m: rp.m,
            scope: rp.scope,
            tail: null,
            ordw,
          }),
        )
        .join('\n')
    : rawText;

  return text.replace(comNbspReg, ' ');
};
