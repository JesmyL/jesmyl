import { checkCmEditorComTabRpCanShowCleanToast, isCmEditorComTabRpFullyClean } from './cleanToastGate';

const canShow = (
  prevIsDirty: boolean | nil,
  hasErrors: boolean,
  hasAnyPreviewErrors: boolean,
  hasBlocks: boolean,
  isDisabled = true,
) =>
  checkCmEditorComTabRpCanShowCleanToast(
    prevIsDirty,
    isCmEditorComTabRpFullyClean(hasErrors, hasAnyPreviewErrors, hasBlocks),
    isDisabled,
  );

describe('rp clean toast gate', () => {
  it('stays closed when errors exist only on unbound preview blocks', () => {
    expect(canShow(true, false, true, true)).toBe(false);
  });

  it('opens once on the dirty to fully clean transition', () => {
    expect(canShow(true, false, false, true)).toBe(true);
    expect(canShow(false, false, false, true)).toBe(false);
  });

  it('stays closed for bound-block errors', () => {
    expect(canShow(true, true, false, true)).toBe(false);
  });

  it('stays closed for an enabled rule', () => {
    expect(canShow(true, false, false, true, false)).toBe(false);
  });

  it('stays closed when the preview block list is empty', () => {
    expect(canShow(true, false, false, false)).toBe(false);
  });

  it('opens for non-empty clean blocks without local errors', () => {
    expect(canShow(true, false, false, true)).toBe(true);
  });
});
