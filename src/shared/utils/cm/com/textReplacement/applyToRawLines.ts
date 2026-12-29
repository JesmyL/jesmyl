import { CmComOrderWid } from 'shared/api';
import { applyCmComTextReplacements } from './apply';
import { CmComTextReplacementRenderContext } from './applyContext.model';

export const applyCmComTextReplacementsToRawLines = (
  rawText: string,
  ordw: CmComOrderWid,
  rp: CmComTextReplacementRenderContext | nil,
): string => {
  if (!rp?.rules?.length) return rawText;

  let offset = 0;

  return rawText
    .split('\n')
    .map(line => {
      const replaced = applyCmComTextReplacements(line, rp.rules, {
        comw: rp.comw,
        m: rp.m,
        scope: rp.scope,
        tail: rp.tail,
        ordw,
        offset,
      });
      offset += line.length + 1;

      return replaced;
    })
    .join('\n');
};
