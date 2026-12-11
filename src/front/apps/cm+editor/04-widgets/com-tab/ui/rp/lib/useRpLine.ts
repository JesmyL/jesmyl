import { useAtom } from 'atomaric';
import { useMemo } from 'react';
import { CmComTextReplacementRule } from 'shared/api';
import { cmEditorComTabRpLineAtom } from '../state/atoms';
import { takeCmEditorComTabRpLineState, takeCmEditorComTabRpLinesUnion } from './linesUnion.utils';

export const useCmEditorComTabRpLine = (rules: CmComTextReplacementRule[]) => {
  const [tail, setTail] = useAtom(cmEditorComTabRpLineAtom);
  const union = useMemo(() => takeCmEditorComTabRpLinesUnion(rules), [rules]);
  const { showSelector, line } = takeCmEditorComTabRpLineState(union, tail);

  return { showSelector, line, tails: union.tails, setTail };
};
