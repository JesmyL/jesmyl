import { SearchMode, searchModeAtom } from '#basis/state/isNumberSearchAtom';
import { PageCmEditorContainer } from '$cm+editor/shared/ui/PageCmEditorContainer';
import { CmComWithComListSearchFilterInput } from '$cm/ext';
import { useAtomValue } from 'atomaric';
import { useEffect } from 'react';
import { CmEditorCompositionsDefaultContent } from './CompositionsDefaultContent';
import { CmEditorCompositionsSmartSearchContent } from './CompositionsSmartSearchContent';

type ContentProps = Parameters<Parameters<typeof CmComWithComListSearchFilterInput>[0]['children']>[0] & {
  listRef: React.RefObject<HTMLDivElement | null>;
  onMoreClick: (isOpen: boolean) => void;
};

export const CmEditorCompositionsPageContent = (props: ContentProps) => {
  const searchMode = useAtomValue(searchModeAtom);

  useEffect(() => {
    if (props.listRef.current) props.listRef.current.scrollTop = 0;
  }, [props.listRef]);

  return (
    <PageCmEditorContainer
      className="edit-compositions"
      headClass="flex between w-full"
      head={props.inputNode}
      onMoreClick={props.onMoreClick}
      contentRef={props.listRef}
      content={
        searchMode === SearchMode.Smart ? (
          <CmEditorCompositionsSmartSearchContent term={props.term} />
        ) : (
          <CmEditorCompositionsDefaultContent {...props} />
        )
      }
    />
  );
};
