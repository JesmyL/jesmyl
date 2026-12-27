export const writePairBlock = (out: Float32Array, frets: number[]) => {
  for (let stringIndex = 0; stringIndex < frets.length - 1; stringIndex++) {
    const left = frets[stringIndex];
    const right = frets[stringIndex + 1];
    const base = 274 + stringIndex * 17;
    if (left < 0 || right < 0) {
      const flags = (left < 0 ? 1 : 0) + (right < 0 ? 2 : 0);
      out[base + 13 + Math.min(flags, 3)] = 1;
      continue;
    }
    out[base + Math.max(-6, Math.min(6, left - right)) + 6] = 1;
  }
  let sameAdjacent = 0;
  let maxJump = 0;
  let openHigh = 0;
  let openLow = 0;
  let mutedHigh = 0;
  let mutedLow = 0;
  let sounding = 0;
  for (let stringIndex = 0; stringIndex < frets.length; stringIndex++) {
    const fret = frets[stringIndex];
    if (fret < 0) {
      if (stringIndex < 3) mutedHigh++;
      else mutedLow++;
      continue;
    }
    sounding++;
    if (fret === 0) {
      if (stringIndex < 3) openHigh++;
      else openLow++;
    }
    if (stringIndex > 0) {
      const prev = frets[stringIndex - 1];
      if (prev >= 0) {
        if (prev === fret) sameAdjacent++;
        const jump = Math.abs(prev - fret);
        if (jump > maxJump) maxJump = jump;
      }
    }
  }
  out[359] = sameAdjacent / 5;
  out[360] = maxJump / 10;
  out[362] = openHigh / 3;
  out[363] = openLow / 3;
  out[364] = mutedHigh / 3;
  out[365] = mutedLow / 3;
  out[366] = sounding / 6;
};
