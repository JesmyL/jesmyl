import { translateBase } from '#basis/locale';
import { Modal, ModalBody, ModalHeader } from '#shared/ui/modal';
import { useAtomValue } from 'atomaric';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { indexTextTransferDeviceDetailsAtom } from '../model/model';

export const IndexTextTransferDeviceDetailsModal = () => {
  const device = useAtomValue(indexTextTransferDeviceDetailsAtom);

  return (
    <Modal openAtom={indexTextTransferDeviceDetailsAtom}>
      <ModalHeader>{translateBase(BaseLocaleKey.TextTransfer)}</ModalHeader>
      {device && (
        <ModalBody className="flex flex-col gap-1 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-xl">{device.emoji}</span>
            <span className="min-w-0 flex-1 truncate opacity-70">
              {[device.browser, device.os].filter(Boolean).join(' · ')}
            </span>
          </div>
          <span className="text-right text-x6">{device.ip}</span>
          <span className="text-right text-x6">v{device.version}</span>
        </ModalBody>
      )}
    </Modal>
  );
};
