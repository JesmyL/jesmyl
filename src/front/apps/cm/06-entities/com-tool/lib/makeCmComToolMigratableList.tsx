import { useAuth } from '$index/shared/state';
import { Atom, useAtomValue } from 'atomaric';
import { ReactNode } from 'react';
import { CmComToolItemAttrsContext, CmComToolNameContext } from '../state/contexts';

export const makeCmComToolMigratableList = <ToolName extends number>(
  toolsDict: Record<ToolName, ReactNode>,
  toolKeys: ToolName[],
  topToolsAtom: Atom<ToolName[]>,
  save: (tools: ToolName[]) => void,
) => {
  const useList = () => {
    const topTools = useAtomValue(topToolsAtom);
    const auth = useAuth();

    const toggle = (tool: ToolName) => {
      const tools = topTools.indexOf(tool) < 0 ? [...topTools, tool] : topTools.filter(currTool => tool !== currTool);
      topToolsAtom.set(tools);

      if (!auth.login) return;
      save(tools);
    };

    return toolKeys.map(toolKey => (
      <div
        key={toolKey}
        className={topTools.includes(toolKey) ? '[&_.icon-box]:bg-x4 [&_.icon-box]:text-x2' : ''}
      >
        <CmComToolNameContext value={`${toolKey}`}>
          <CmComToolItemAttrsContext
            value={{
              onIconClick: event => {
                event.stopPropagation();
                event.preventDefault();
                toggle(toolKey);
              },
            }}
          >
            {toolsDict[toolKey]}
          </CmComToolItemAttrsContext>
        </CmComToolNameContext>
      </div>
    ));
  };

  return useList;
};
