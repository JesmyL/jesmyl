import { translateTop } from '#basis/locale';
import { PageContainerConfigurer } from '#shared/ui/phase-container/PageContainerConfigurer';
import { useAtomValue } from 'atomaric';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';
import {
  indexSshCryptoKeyAtom,
  indexSshEditingKeyAtom,
  indexSshFormOpenAtom,
  indexSshSessionsAtom,
} from '../model/model';
import { IndexSshConnectForm } from './ConnectForm';
import { IndexSshCryptoGate } from './CryptoGate';
import { IndexSshSavedConnections } from './SavedConnections';
import { IndexSshSessionTabs } from './SessionTabs';
import { StyledIndexSshFormArea, StyledIndexSshSavedBlock, StyledIndexSshWorkspace } from './style';
import { IndexSshTerminal } from './Terminal';

export function IndexSshPage() {
  const cryptoKey = useAtomValue(indexSshCryptoKeyAtom);

  return (
    <PageContainerConfigurer
      className=""
      headTitle={translateTop(TopKey.SshConnection)}
      content={cryptoKey == null ? <IndexSshCryptoGate /> : <IndexSshWorkspace />}
    />
  );
}

const IndexSshWorkspace = () => {
  const sessions = useAtomValue(indexSshSessionsAtom);
  const isFormOpen = useAtomValue(indexSshFormOpenAtom);
  const editingKey = useAtomValue(indexSshEditingKeyAtom);
  const isFormVisible = isFormOpen || editingKey != null || sessions.length === 0;

  return (
    <StyledIndexSshWorkspace>
      <IndexSshSessionTabs />
      <IndexSshTerminal />
      {isFormVisible && (
        <StyledIndexSshFormArea>
          <IndexSshConnectForm key={editingKey ?? 'new'} />
        </StyledIndexSshFormArea>
      )}
      <StyledIndexSshSavedBlock>
        <IndexSshSavedConnections />
      </StyledIndexSshSavedBlock>
    </StyledIndexSshWorkspace>
  );
};
