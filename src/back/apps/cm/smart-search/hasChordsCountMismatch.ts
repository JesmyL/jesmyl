import { IExportableCom } from 'shared/api';
import { itIt } from 'shared/utils';

export const hasChordsCountMismatch = (comRow: IExportableCom) =>
  comRow.o?.some(
    ord =>
      ord.c != null &&
      ord.p &&
      comRow.c[ord.c]
        ?.split('\n')
        .some(
          (line, linei, linea) =>
            line && linei < linea.length - 1 && line.trim().split(' ').filter(itIt).length !== ord.p![linei]?.length,
        ),
  ) ?? false;
