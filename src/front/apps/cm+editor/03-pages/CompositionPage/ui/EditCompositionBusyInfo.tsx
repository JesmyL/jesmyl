import { translateEditorBase } from '#basis/locale';
import { soki } from '#shared/soki';
import { TheIconLoading } from '#shared/ui/the-icon/IconLoading';
import { cmEditorClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { comEditorBusiesAtom } from '$cm+editor/shared/state/com';
import { indexDeviceIdAtom } from '$index/shared/state';
import { useAtomValue } from 'atomaric';
import { useEffect } from 'react';
import { CmComWid } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { emptyFunc } from 'shared/utils';
import { CmEditorCompositionBusyMessage } from './EditCompositionBusyMessage';

export const CmEditorCompositionBusyInfo = ({ comw }: { comw: CmComWid }) => {
  const deviceId = useAtomValue(indexDeviceIdAtom);
  const busies = useAtomValue(comEditorBusiesAtom);

  useEffect(() => {
    const unlisten = soki.listenOnConnectionOpenEvent(() =>
      cmEditorClientTsjrpcMethods.watchComBusies({ comw }).catch(emptyFunc),
    );

    return () => {
      unlisten();
      cmEditorClientTsjrpcMethods.unwatchComBusies().catch(emptyFunc);
    };
  }, [comw]);

  if (!busies) return <TheIconLoading />;

  const comBusies = busies.filter(busy => busy.comw === comw);

  if (comBusies.length < 2)
    return <div className="text-xOK">{translateEditorBase(EditorLocaleKey.CmNoEditorsMore)}</div>;

  return <CmEditorCompositionBusyMessage comBusies={comBusies} isOwner={comBusies[0].deviceId === deviceId} />;
};
