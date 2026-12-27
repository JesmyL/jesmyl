export const lowestBitIndex = (mask: number) => {
  let index = 0;
  while (!(mask & (1 << index))) index++;

  return index;
};

export const highestBitIndex = (mask: number, stringsCount: number) => {
  let index = stringsCount - 1;
  while (!(mask & (1 << index))) index--;

  return index;
};

export const countRunsWeighted = (mask: number, stringsCount: number) => {
  let fingers = 0;

  for (let stringIndex = 0; stringIndex < stringsCount; stringIndex++) {
    if (!(mask & (1 << stringIndex))) continue;

    let runLength = 1;
    while (stringIndex + runLength < stringsCount && mask & (1 << (stringIndex + runLength))) runLength++;

    fingers += runLength < 3 ? runLength : 1;
    stringIndex += runLength - 1;
  }

  return fingers;
};
