import { CmComOrderWid } from 'shared/api';
import { CmComRpPreviewBlock } from 'shared/api/tsjrpc/cm/edit-com.rp.model';

export const makeCmEditorComTabRpCulpritRuleis = (blocks: CmComRpPreviewBlock[]) =>
  new Set(
    blocks
      .flatMap(block => block.errors)
      .map(({ rulei }) => rulei)
      .filter((rulei): rulei is number => rulei != null),
  );

export const makeCmEditorComTabRpBlockCulpritRuleis = (blocks: CmComRpPreviewBlock[], openRulei: number) => {
  const culprits = new Map<CmComOrderWid, number[]>();

  blocks.forEach(block =>
    culprits.set(block.ordw, [
      ...new Set(
        block.errors.map(({ rulei }) => rulei).filter((rulei): rulei is number => rulei != null && rulei !== openRulei),
      ),
    ]),
  );

  return culprits;
};
