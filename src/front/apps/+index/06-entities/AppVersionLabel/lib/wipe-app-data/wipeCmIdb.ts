import { cmIDB } from '$cm/shared/state';

export const indexAppVersionLabelWipeCmIdb = async () => {
  await Promise.all([
    cmIDB.tb.coms.clear(),
    cmIDB.tb.hiddenComs.clear(),
    cmIDB.tb.cats.clear(),
    cmIDB.tb.comCommentBlocks.clear(),
    cmIDB.tb.scheduleComIntp.clear(),
    cmIDB.tb.scheduleComws.clear(),
    cmIDB.tb.comAudioTrackMarks_v3.clear(),
    cmIDB.tb.comAudioMarkPlaceholders.clear(),
    cmIDB.remove.chordPack(),
    cmIDB.remove.comWidRefDict(),
    cmIDB.remove.comwVisits(),
    cmIDB.remove.comTopTools(),
    cmIDB.remove.selectedComws(),
  ]);
  await Promise.all([cmIDB.resetLastModifiedAt(), cmIDB.resetHiddenLastModifiedAt()]);
};
