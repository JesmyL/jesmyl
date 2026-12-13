import { translateEditorBase } from '#basis/locale';
import { DropdownMenu } from '#shared/components';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { CmComNewlinerRepeati, CmComNewlinerRepeatiZero } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { takeCmBroadcastMonolineRealRepeatis } from 'shared/utils/cm/com/takeCmBroadcastMonolineRealRepeatis.utils';
import { mapObjectEntries } from 'shared/utils/object.utils';
import { makeCmEditorComAudioMarkRepeatActions } from '../lib/makeCmEditorComAudioMarkRepeatActions';
import { cmEditorComAudioTakeRepeatUnderlineClass } from '../lib/cmEditorComAudioTakeRepeatUnderlineClass';
import { CmEditorComAudioTimeConfiguratorModalState } from '../model/TimeConfiguratorModal.model';

interface Props {
  state: CmEditorComAudioTimeConfiguratorModalState;
}

export const CmEditorComAudioTimeConfiguratorRepeatGroup = ({ state }: Props) => {
  const { com, src, time, tupleSelector, slides } = state;
  if (!tupleSelector) return null;

  const realRepeatis = takeCmBroadcastMonolineRealRepeatis(slides, tupleSelector);
  const selectedRepeati = tupleSelector[2] ?? CmComNewlinerRepeatiZero;
  const repeatActions = makeCmEditorComAudioMarkRepeatActions(com.wid, src, time, tupleSelector);

  return (
    <DropdownMenu.Group className="bg-x2 rounded-sm">
      {mapObjectEntries(repeatActions, (repeatiKey, action) => {
        const repeati = +repeatiKey as CmComNewlinerRepeati;

        return (
          <DropdownMenu.Item
            key={repeatiKey}
            onSelect={action}
            className="flex justify-between gap-2"
          >
            <span className={cmEditorComAudioTakeRepeatUnderlineClass(repeati, realRepeatis)}>
              {translateEditorBase(EditorLocaleKey.CmEditorRepeatNumber, { n: repeati })}
            </span>
            {repeati === selectedRepeati && (
              <LazyIcon
                icon="CheckmarkCircle01"
                className="size-4"
              />
            )}
          </DropdownMenu.Item>
        );
      })}
    </DropdownMenu.Group>
  );
};
