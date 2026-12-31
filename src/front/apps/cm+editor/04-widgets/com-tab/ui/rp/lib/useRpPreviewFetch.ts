import { CmComRpPreviewBlock } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { useEffect, useRef, useState } from 'react';
import { CmAudioTail, CmComTextReplacementRule } from 'shared/api';

type Args = {
  ccom: EditableCom;
  rules: CmComTextReplacementRule[];
  rulei?: number;
  isTrack: boolean;
  tail: CmAudioTail | nil;
};

export const useCmEditorComTabRpPreviewFetch = ({ ccom, rules, rulei, isTrack, tail }: Args) => {
  const [blocks, setBlocks] = useState<CmComRpPreviewBlock[]>([]);
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const rulesRef = useRef(rules);
  rulesRef.current = rules;
  const rulesKey = JSON.stringify(rules);

  useEffect(() => {
    let isActual = true;

    setIsError(false);
    setIsLoading(true);

    cmEditComClientTsjrpcMethods
      .previewRp({ comw: ccom.wid, rules: rulesRef.current, rulei, tail, isTrack })
      .then(result => {
        if (!isActual) return;

        setBlocks(result);
        setIsError(false);
        setIsLoading(false);
      })
      .catch(() => {
        if (!isActual) return;
        setIsError(true);
        setIsLoading(false);
      });

    return () => {
      isActual = false;
    };
  }, [ccom.wid, ccom.mod, rulesKey, rulei, isTrack, tail]);

  return { blocks, isError, isLoading };
};
