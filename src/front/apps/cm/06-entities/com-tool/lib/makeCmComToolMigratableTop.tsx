import { Atom, useAtomValue } from 'atomaric';
import { ReactNode } from 'react';
import { CmComToolIsComToolIconItemsContext, CmComToolNameContext } from '../state/contexts';

export const makeCmComToolMigratableTop = <ToolName extends number>(
  toolsDict: Record<ToolName, ReactNode>,
  topToolsAtom: Atom<ToolName[]>,
) => {
  const useTop = () => {
    const topTools = useAtomValue(topToolsAtom);

    return (
      <CmComToolIsComToolIconItemsContext value={true}>
        {topTools.map(toolKey => (
          <CmComToolNameContext
            key={toolKey}
            value={`${toolKey} tool-in-top`}
          >
            {toolsDict[toolKey]}
          </CmComToolNameContext>
        ))}
      </CmComToolIsComToolIconItemsContext>
    );
  };

  return useTop;
};
