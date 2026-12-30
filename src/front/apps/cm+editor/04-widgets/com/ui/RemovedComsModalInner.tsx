import { translateEditorBase } from '#basis/locale';
import { QueryKey } from '#basis/model/QueryKey.model';
import { Modal, ModalBody, ModalHeader } from '#shared/ui/modal';
import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { TheCmCom } from '$cm/ext';
import { useQuery } from '@tanstack/react-query';
import { Atom, atom } from 'atomaric';
import { CmComWid } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComRemovedComsList } from './RemovedComsList';

let openComwAtom: Atom<CmComWid | null>;

export const CmEditorComRemovedComsModalInner = () => {
  openComwAtom ??= atom<CmComWid | null>(null);

  const { data: icoms } = useQuery({
    queryKey: [QueryKey.TakeRemovedComs],
    queryFn: () => cmEditComClientTsjrpcMethods.takeRemovedComs(),
  });

  return (
    <>
      <ModalHeader>{translateEditorBase(EditorLocaleKey.CmEditRemovedComs)}</ModalHeader>
      <ModalBody>
        <CmEditorComRemovedComsList
          icoms={icoms}
          importantOnClick={({ com }) => openComwAtom.set(com.w)}
        />
      </ModalBody>

      <Modal
        openAtom={openComwAtom}
        checkIsOpen={it => it != null}
      >
        {openComw => (
          <ModalBody>
            <TheCmCom comw={icoms?.find(com => com.w === openComw)?.w} />
          </ModalBody>
        )}
      </Modal>
    </>
  );
};
