import { CmAudioTail, parseCmAudioTail } from 'shared/api';

export const parseCmComTextReplacementTails = (value: string): CmAudioTail[] =>
  value.split(';').map(tail => {
    const parsedTail = parseCmAudioTail(tail);

    if (!parsedTail) throw tail;

    return parsedTail;
  });
