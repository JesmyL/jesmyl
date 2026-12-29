import { CmComOrderTextReplacementRenderValue } from '$cm/entities/com-order';
import { CmComOrderWid } from 'shared/api';
import { comNbspReg } from 'shared/utils/cm/com/const';
import { applyCmComTextReplacementsToRawLines } from 'shared/utils/cm/com/textReplacement';

export const makeCmComCopyTextReplacedText = (
  rawText: string,
  ordw: CmComOrderWid,
  rp: CmComOrderTextReplacementRenderValue | nil,
): string => applyCmComTextReplacementsToRawLines(rawText, ordw, rp && { ...rp, tail: null }).replace(comNbspReg, ' ');
