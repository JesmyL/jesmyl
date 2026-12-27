export const writeRoleBlock = (out: Float32Array, frets: number[], rootPc: number, openPcs: readonly number[]) => {
  for (let stringIndex = 0; stringIndex < frets.length; stringIndex++) {
    const fret = frets[stringIndex];
    if (fret < 0) continue;

    const delta = (openPcs[stringIndex] + fret - rootPc + 12) % 12;
    const base = 250 + stringIndex * 4;
    if (delta === 0) out[base] = 1;
    else if (delta === 3 || delta === 4) out[base + 1] = 1;
    else if (delta === 6 || delta === 7 || delta === 8) out[base + 2] = 1;
    else out[base + 3] = 1;
  }
};
