import { backConfig } from 'back/config/backConfig';
import fs from 'fs';
import { BibleTranslateName } from 'shared/model/bible';

export const makeBibleTranslateFileName = (tName: BibleTranslateName) =>
  `${__dirname}${backConfig.fileStoreDir}/apps/bible/${tName}.json`;

export const getBibleTranslateTexts = (tName: BibleTranslateName = BibleTranslateName.nrt) => {
  return JSON.parse('' + fs.readFileSync(makeBibleTranslateFileName(tName))) as {
    chapters: string[][][];
  };
};
