import { DiffKind, makeDiffSegments } from 'shared/utils/textDiff';

export const makeRpPrevChangedMask = (original: string, before: string): boolean[] => {
  const mask = new Array<boolean>(before.length).fill(false);
  let offset = 0;

  for (const [kind, text] of makeDiffSegments(original, before)) {
    if (kind === DiffKind.equal) {
      offset += text.length;
      continue;
    }

    if (kind === DiffKind.added) {
      mask.fill(true, offset, offset + text.length);
      offset += text.length;
    }
  }

  return mask;
};
