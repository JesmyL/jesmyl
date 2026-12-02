import { translateTop } from '#basis/locale';
import { TextInput } from '#shared/ui/TextInput';
import { useAtomValue } from 'atomaric';
import { useEffect, useRef, useState } from 'react';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';
import { indexSshActiveSessionAtom, indexSshSessionsAtom } from '../model/model';
import { indexSshBridgeConnection } from '../lib/sshBridge';
import { StyledIndexSshTerminalBox, StyledIndexSshTerminalOutput } from './style';

export const IndexSshTerminal = () => {
  const sessions = useAtomValue(indexSshSessionsAtom);
  const activeSessionId = useAtomValue(indexSshActiveSessionAtom);
  const session = sessions.find(item => item.id === activeSessionId);
  const [value, setValue] = useState('');
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    outputRef.current?.scrollTo({ top: outputRef.current.scrollHeight });
  }, [session?.output]);

  if (session == null) return null;

  const send = (data: string) => {
    if (!session.isOpen || !data || session.bridgeId == null) return;

    indexSshBridgeConnection.write({ id: session.bridgeId, data: `${data}\n` });
    setValue('');
  };

  return (
    <StyledIndexSshTerminalBox>
      <StyledIndexSshTerminalOutput
        ref={outputRef}
        className="whitespace-pre-wrap break-words rounded-lg border border-x4/40 bg-black/85 font-mono text-green-300"
      >
        {session.output}
      </StyledIndexSshTerminalOutput>
      <TextInput
        className="w-full"
        disabled={!session.isOpen}
        placeholder={translateTop(TopKey.SshCommandPlaceholder)}
        value={value}
        onInput={setValue}
        onKeyDown={event => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            send(value);
          }
        }}
      />
    </StyledIndexSshTerminalBox>
  );
};
