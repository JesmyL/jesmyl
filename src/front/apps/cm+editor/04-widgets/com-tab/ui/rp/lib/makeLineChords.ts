export const makeCmEditorComTabRpLineChords = (
  vowelPositions: number[],
  labels: string[],
  positions: number[] | nil,
  textLength: number,
): { offset: number; label: string }[] => {
  if (!positions) return [];

  const chordedOrdinals = new Set(positions);
  const isHasPre = chordedOrdinals.has(-1);
  const chords: { offset: number; label: string }[] = [];
  let labeli = 0;

  const preLabel = isHasPre ? labels[labeli++] : null;
  if (preLabel) chords.push({ offset: 0, label: preLabel });

  vowelPositions.forEach((offset, ordinal) => {
    if (!chordedOrdinals.has(ordinal)) return;

    const label = labels[labeli++];
    if (label) chords.push({ offset, label });
  });

  const postLabel = labels.at(-1);
  if (chordedOrdinals.has(-2) && postLabel) chords.push({ offset: textLength, label: postLabel });

  return chords;
};
