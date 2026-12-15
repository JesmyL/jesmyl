import { useNavigate } from '@tanstack/react-router';
import { CmComWid } from 'shared/api';
import { CmEditorComTab } from 'shared/model/cm/cm-editor-com-tab.enum';

export const useCmEditorCompositionsSmartSearchComNavigate = (
  query: PRecord<CmComWid, string> | undefined,
  tab: CmEditorComTab,
) => {
  const navigate = useNavigate();

  return (comw: CmComWid) => {
    const comQuery = query?.[comw];
    if (comQuery) return navigate({ href: `/cm/edit/coms/${comw}/${tab}?${comQuery}` });

    navigate({ to: '/cm/edit/coms/$comw/$tab', params: { comw: `${comw}`, tab } });
  };
};
