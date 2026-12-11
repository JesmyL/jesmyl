import { translateEditorBase } from '#basis/locale';
import { Dropdown } from '#shared/ui/dropdown/Dropdown';
import { cmBroadcastCurrentNameSpaceiAtom } from '$cm/ext';
import { cmComEditorAudioMarksEditPacksAtom } from '$cm+editor/shared/state/com';
import { useAtomValue } from 'atomaric';
import { CmAudioTail, CmComAudioMarkPackTime, CmComLineiZero, CmComNewlinerRepeatiZero, CmComWid } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideSelectorId } from 'shared/model/cm/broadcast';
import { makeCmBroadcastMonolineSlideOrdLineId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import {
  cmComNewlinerRepeatiIds,
  takeCmBroadcastMonolineRealRepeatis,
} from 'shared/utils/cm/com/takeCmBroadcastMonolineRealRepeatis.utils';

export const CmEditorComAudioMarksRedactorTimeConfiguratorRepeatDropdown = ({
  comw,
  src,
  time,
  selector,
  slides,
}: {
  comw: CmComWid;
  src: CmAudioTail;
  time: CmComAudioMarkPackTime;
  selector: CmBroadcastMonolineSlideSelectorId;
  slides: CmBroadcastMonolineSlide[];
}) => {
  const nameSpacei = useAtomValue(cmBroadcastCurrentNameSpaceiAtom);
  const realRepeatis = takeCmBroadcastMonolineRealRepeatis(slides, selector);

  return (
    <Dropdown
      id={selector[2] ?? CmComNewlinerRepeatiZero}
      items={cmComNewlinerRepeatiIds.map(repeati => ({
        id: repeati,
        title: translateEditorBase(EditorLocaleKey.CmEditorRepeatNumber, { n: repeati }),
        className: realRepeatis.has(repeati) ? (repeati > 1 ? 'underline decoration-double' : 'underline') : undefined,
      }))}
      onSelectId={repeati =>
        cmComEditorAudioMarksEditPacksAtom.do.putMarks(comw, src, {
          [time]: {
            sel: makeCmBroadcastMonolineSlideOrdLineId(
              selector[0],
              selector[1] ?? CmComLineiZero,
              repeati,
              selector[3],
            ),
            ns: repeati && !realRepeatis.has(repeati) ? nameSpacei : null,
          },
        })
      }
    />
  );
};
