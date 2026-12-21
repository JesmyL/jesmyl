import { IExportableCom } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';

export const takeComSlidesForNameSpace = (comTop: IExportableCom, nameSpacei: number) => {
  const com = new CmCom(comTop, null, null, Bool.False);
  return com.makeExpandSlides([nameSpacei], true, undefined, com.makeExpandLines(null));
};

export const isComSlidesMatched = (oldSlide: CmBroadcastMonolineSlide, newSlide: CmBroadcastMonolineSlide) =>
  oldSlide.id === newSlide.id ||
  oldSlide.ids.has(newSlide.id) ||
  newSlide.ids.has(oldSlide.id) ||
  [...oldSlide.ids].some(id => newSlide.ids.has(id));
