import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditorShowHiddenBlocksAtom } from '$cm+editor/shared/state/atoms';
import { useAtomValue } from 'atomaric';
import { useMemo } from 'react';
import { CmAudioTail, CmComTextReplacementRule } from 'shared/api';
import { takeCmEditorComTabRpVisiblePreviewBlocks } from './hiddenBlocks.utils';
import { useCmEditorComTabRpPreviewFetch } from './useRpPreviewFetch';

type Args = {
  ccom: EditableCom;
  rules: CmComTextReplacementRule[];
  rulei?: number;
  isTrack: boolean;
  tail: CmAudioTail | nil;
};

export const useCmEditorComTabRpPreview = ({ ccom, ...args }: Args) => {
  const { blocks, isError, isLoading } = useCmEditorComTabRpPreviewFetch({ ccom, ...args });
  const isShowHiddenBlocks = useAtomValue(cmEditorShowHiddenBlocksAtom);

  return {
    blocks: useMemo(
      () => takeCmEditorComTabRpVisiblePreviewBlocks(ccom, blocks, isShowHiddenBlocks),
      [ccom, blocks, isShowHiddenBlocks],
    ),
    isError,
    isLoading,
  };
};
