export const writeStringBlock = (
  out: Float32Array,
  frets: number[],
  rootPc: number,
  openPcs: readonly number[],
) => {
  for (let stringIndex = 0; stringIndex < frets.length; stringIndex++) {
    const base = stringIndex * 29;
    const fret = frets[stringIndex];

    if (fret < 0) {
      out[base] = 1;
      continue;
    }

    out[base + 1 + Math.min(fret, 15)] = 1;
    const delta = (openPcs[stringIndex] + fret - rootPc + 12) % 12;
    out[base + 17 + delta] = 1;
  }
};
