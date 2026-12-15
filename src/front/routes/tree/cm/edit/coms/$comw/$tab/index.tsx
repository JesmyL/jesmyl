import { createFileRoute } from '@tanstack/react-router';
import { CmAudioTail, parseCmAudioTail } from 'shared/api';
import { checkIsNumber, checkIsString } from 'shared/utils/checkIs';

export const Route = createFileRoute('/cm/edit/coms/$comw/$tab/')({
  validateSearch: (search): { src?: CmAudioTail; nl?: number } => {
    const nl = search.nl;

    return {
      src: (checkIsString(search.src) && parseCmAudioTail(search.src)) || undefined,
      nl: checkIsNumber(nl) && (nl === 0 || nl === 1) ? nl : undefined,
    };
  },
});
