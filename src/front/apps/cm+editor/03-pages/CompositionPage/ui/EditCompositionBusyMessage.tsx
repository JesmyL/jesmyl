import { translateEditorBase } from '#basis/locale';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { ComEditBusy } from 'shared/api/tsjrpc/cm/editor.tsjrpc.shares.model';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

export const CmEditorCompositionBusyMessage = ({
  comBusies,
  isOwner,
}: {
  comBusies: ComEditBusy[];
  isOwner: boolean;
}) => {
  if (isOwner)
    return (
      <div className="text-xKO nowrap flex gap-2">
        {translateEditorBase(EditorLocaleKey.CmEditsToo, {
          m: comBusies.length > 3,
          l: comBusies
            .slice(1)
            .map(({ fio }) => fio)
            .join('; '),
        })}
      </div>
    );

  return (
    <div className="text-xKO flex gap-2 com-editors-busy">
      <LazyIcon icon="InformationCircle" />
      {translateEditorBase(EditorLocaleKey.CmEdits, { f: comBusies[0].fio })}
    </div>
  );
};
