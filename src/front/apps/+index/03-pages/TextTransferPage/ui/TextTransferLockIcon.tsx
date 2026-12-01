import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';

export const IndexTextTransferLockIcon = ({ isEncrypted }: { isEncrypted: boolean }) => (
  <LazyIcon
    icon={isEncrypted ? 'SquareLock01' : 'SquareUnlock01'}
    className={`shrink-0 text-[.9em] opacity-70${isEncrypted ? '' : ' text-xKO'}`}
  />
);
