export const isComSlideChangesPushNeeded = (marksCount: number, errorsCount: number) =>
  marksCount > 0 || errorsCount > 0;
