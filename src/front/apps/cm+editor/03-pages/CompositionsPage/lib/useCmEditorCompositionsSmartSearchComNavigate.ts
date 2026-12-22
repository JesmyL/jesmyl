import { useNavigate } from '@tanstack/react-router';
import { CmComWid } from 'shared/api';
import { CmEditorComTab } from 'shared/model/cm/cm-editor-com-tab.enum';

export const useCmEditorCompositionsSmartSearchComNavigate = (
  query: PRecord<CmComWid, string> | undefined,
  tab: CmEditorComTab,
  tabs?: PRecord<CmComWid, CmEditorComTab>,
) => {
  const navigate = useNavigate();

  return (comw: CmComWid) => {
    const comTab = tabs?.[comw] ?? tab;
    const comQuery = query?.[comw];
    if (comQuery) return navigate({ href: `/cm/edit/coms/${comw}/${comTab}?${comQuery}` });

    navigate({ to: '/cm/edit/coms/$comw/$tab', params: { comw: `${comw}`, tab: comTab } });
  };
};
