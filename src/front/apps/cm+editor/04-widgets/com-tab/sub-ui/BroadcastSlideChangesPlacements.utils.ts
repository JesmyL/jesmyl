import { CmComSlideChangeMark } from 'shared/api';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { checkIsCmBroadcastMonolineSlideOrdStrId } from 'shared/utils/cm/com/checkIsCmBroadcastMonolineSlideOrdStrId.utils';
import { forEachObjectEntries } from 'shared/utils/object.utils';

export const takeCmEditorComTabBroadcastSlideChangeStrIdBlockPrefix = (strId: CmBroadcastMonolineSlideOrdStrId) => {
  const lineiMarkIndex = strId.indexOf('l');
  return lineiMarkIndex < 0 ? strId : strId.slice(0, lineiMarkIndex);
};

export const takeCmEditorComTabBroadcastMarkPlacements = <Item>(
  items: Item[],
  marks: PRecord<string, CmComSlideChangeMark>,
  isMatch: (item: Item, strId: CmBroadcastMonolineSlideOrdStrId) => boolean,
  takeItemBlockPrefix: (item: Item) => string,
  takeMatchedMap?: (
    item: Item,
    strId: CmBroadcastMonolineSlideOrdStrId,
  ) => Map<Item, CmBroadcastMonolineSlideOrdStrId[]> | nil,
) => {
  const aboveByItem = new Map<Item, CmBroadcastMonolineSlideOrdStrId[]>();
  const afterByItem = new Map<Item, CmBroadcastMonolineSlideOrdStrId[]>();
  const atEnd: CmBroadcastMonolineSlideOrdStrId[] = [];
  const add = (
    map: Map<Item, CmBroadcastMonolineSlideOrdStrId[]>,
    item: Item,
    strId: CmBroadcastMonolineSlideOrdStrId,
  ) => map.set(item, [...(map.get(item) ?? []), strId]);

  forEachObjectEntries(marks, (strId, mark) => {
    if (!mark || !checkIsCmBroadcastMonolineSlideOrdStrId(strId)) return;

    const matchItem = items.find(item => isMatch(item, strId));
    if (matchItem) return add(takeMatchedMap?.(matchItem, strId) ?? aboveByItem, matchItem, strId);

    const blockPrefix = takeCmEditorComTabBroadcastSlideChangeStrIdBlockPrefix(strId);
    const lastItem = items.findLast(item => takeItemBlockPrefix(item) === blockPrefix);
    if (lastItem) add(afterByItem, lastItem, strId);
    else atEnd.push(strId);
  });

  return { aboveByItem, afterByItem, atEnd };
};
