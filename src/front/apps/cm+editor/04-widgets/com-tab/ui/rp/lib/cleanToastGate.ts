export const isCmEditorComTabRpFullyClean = (hasErrors: boolean, hasAnyPreviewErrors: boolean, hasBlocks: boolean) =>
  !hasErrors && !hasAnyPreviewErrors && hasBlocks;

export const checkCmEditorComTabRpCanShowCleanToast = (
  prevIsDirty: boolean | nil,
  isFullyClean: boolean,
  isDisabled: boolean,
) => prevIsDirty === true && isFullyClean && isDisabled;
