import { CmComTextReplacementRule } from 'shared/api';
import { CmComRpOptionStatus } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { useEffect, useRef, useState } from 'react';

type Args = {
  ccom: EditableCom;
  rules: CmComTextReplacementRule[];
};

export const useCmEditorComTabRpOptionsStatuses = ({ ccom, rules }: Args) => {
  const [statuses, setStatuses] = useState<CmComRpOptionStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const rulesRef = useRef(rules);
  rulesRef.current = rules;
  const rulesKey = JSON.stringify(rules);

  useEffect(() => {
    let isActual = true;

    setIsLoading(true);

    cmEditComClientTsjrpcMethods
      .takeRpOptionsStatuses({ comw: ccom.wid, rules: rulesRef.current })
      .then(result => {
        if (!isActual) return;

        setStatuses(result);
        setIsLoading(false);
      })
      .catch(() => {
        if (!isActual) return;

        setIsLoading(false);
      });

    return () => {
      isActual = false;
    };
  }, [ccom.wid, ccom.mod, rulesKey]);

  return { statuses, isLoading };
};
