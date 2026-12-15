import { cmBroadcastCurrentNameSpaceiAtom } from '$cm/entities/broadcast';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useLayoutEffect } from 'react';
import { CmEditorComTab } from 'shared/model/cm/cm-editor-com-tab.enum';

export const useCmEditorCompositionNlSearchParam = (tab: string) => {
  const { nl } = useSearch({ from: '/cm/edit/coms/$comw/$tab/' });
  const navigate = useNavigate();

  useLayoutEffect(() => {
    if (tab !== CmEditorComTab.Tr || nl == null) return;

    cmBroadcastCurrentNameSpaceiAtom.set(nl);
    navigate({
      to: '.',
      replace: true,
      search: prev => {
        const nextSearch = { ...prev };
        delete nextSearch.nl;
        return nextSearch;
      },
    });
  }, [navigate, nl, tab]);
};
