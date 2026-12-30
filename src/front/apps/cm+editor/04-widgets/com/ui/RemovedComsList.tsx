import { currentLangiAtom, translateEditorBase } from '#basis/locale';
import { CmComFaceList } from '$cm/ext';
import { useAtomValue } from 'atomaric';
import { IExportableCom } from 'shared/api';
import { howMillisecondsInDay } from 'shared/const/ms';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { makeDateLabel } from 'shared/utils/makeDateLabel';
import { CmEditorComRemovedComsControls } from './RemovedComsComControls';

interface Props {
  icoms: IExportableCom[] | nil;
  importantOnClick: Parameters<typeof CmComFaceList>[0]['importantOnClick'];
}

export const CmEditorComRemovedComsList = ({ icoms, importantOnClick }: Props) => {
  const langi = useAtomValue(currentLangiAtom);

  return (
    <CmComFaceList
      list={icoms}
      importantOnClick={importantOnClick}
      comDescription={CmEditorComRemovedComsControls}
      comSubtitle={com => (
        <span className={Date.now() - com.m > 183 * howMillisecondsInDay ? 'text-xKO' : undefined}>
          {translateEditorBase(EditorLocaleKey.CmEditorRemovedComSubtitle, {
            d: makeDateLabel(com.m, langi),
          })}
        </span>
      )}
    />
  );
};
