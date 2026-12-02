import { translateTop } from '#basis/locale';
import { TheButton } from '#shared/ui/TheButton';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { useAtomValue } from 'atomaric';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';
import { twMerge } from 'tailwind-merge';
import {
  indexSshActiveSessionAtom,
  indexSshBridgeStateAtom,
  indexSshEditingKeyAtom,
  indexSshFormOpenAtom,
  indexSshSessionsAtom,
} from '../model/model';
import { indexSshRetryTab } from '../lib/sshReconnect';
import { indexSshRemoveTab } from '../lib/sshTabs';
import { StyledIndexSshBridgeChip } from './bridgeChipStyle';

const bridgeKeyDict = {
  connected: TopKey.SshBridgeConnected,
  connecting: TopKey.SshBridgeConnecting,
  unavailable: TopKey.SshBridgeUnavailable,
} as const;

export const IndexSshSessionTabs = () => {
  const sessions = useAtomValue(indexSshSessionsAtom);
  const activeSessionId = useAtomValue(indexSshActiveSessionAtom);
  const bridgeState = useAtomValue(indexSshBridgeStateAtom);

  return (
    <div className="flex w-full min-w-0 flex-wrap items-center gap-1">
      {sessions.map(session => (
        <TheButton
          key={session.id}
          className={twMerge(
            'flex max-w-full min-w-0 items-center gap-1 px-3 py-0.5 text-xs',
            session.id === activeSessionId && 'bg-x6 text-x1',
          )}
          onClick={() => indexSshActiveSessionAtom.set(session.id)}
        >
          <span className="min-w-0 truncate">{session.title}</span>
          {session.status === 'failed' && (
            <span title={translateTop(TopKey.SshRetry)}>
              <TheIconButton
                icon="Refresh"
                iconClassName="size-6"
                onClick={() => indexSshRetryTab(session.id)}
              />
            </span>
          )}
          <TheIconButton
            icon="Cancel01"
            iconClassName="size-6"
            onClick={() => indexSshRemoveTab(session.id)}
          />
        </TheButton>
      ))}
      <TheIconButton
        icon="Add02"
        onClick={() => {
          indexSshEditingKeyAtom.set(null);
          indexSshFormOpenAtom.set(isOpen => !isOpen);
        }}
      />
      <StyledIndexSshBridgeChip data-state={bridgeState}>
        {translateTop(bridgeKeyDict[bridgeState])}
      </StyledIndexSshBridgeChip>
    </div>
  );
};
