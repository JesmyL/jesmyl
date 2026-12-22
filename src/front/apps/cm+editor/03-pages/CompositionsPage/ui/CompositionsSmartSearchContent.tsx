import { translateBase } from '#basis/locale';
import { smartSearchFilterIdAtom } from '#basis/state/isNumberSearchAtom';
import { makeToastKOMoodConfig } from '#shared/ui/modal';
import { StyledLoadingSpinner } from '#shared/ui/the-icon/IconLoading';
import { useCmEditorSmartSearchComws } from '$cm+editor/shared/lib/useCmEditorSmartSearchComws';
import { useCmEditorSmartSearchFilters } from '$cm+editor/shared/lib/useCmEditorSmartSearchFilters';
import { CmComFaceList } from '$cm/ext';
import { useAtomValue } from 'atomaric';
import { useEffect } from 'react';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { CmEditorComTab } from 'shared/model/cm/cm-editor-com-tab.enum';
import { toast } from 'sonner';
import { useCmEditorCompositionsSmartSearchComNavigate } from '../lib/useCmEditorCompositionsSmartSearchComNavigate';
import { cmEditorCompositionsComDescriptionClassName } from './const';

export const CmEditorCompositionsSmartSearchContent = ({ term }: { term: string }) => {
  const filterId = useAtomValue(smartSearchFilterIdAtom);
  const comTab = useCmEditorSmartSearchFilters()?.find(filter => filter.id === filterId)?.tab ?? CmEditorComTab.Watch;
  const { data, error: queryError, isError, isPending } = useCmEditorSmartSearchComws();
  const navigateToCom = useCmEditorCompositionsSmartSearchComNavigate(data?.query, comTab, data?.tabs);

  useEffect(() => {
    if (isError) toast('' + queryError, makeToastKOMoodConfig());
  }, [queryError, isError]);

  if (filterId == null) return null;
  if (isPending) return <StyledLoadingSpinner icon="Loading03" />;
  if (!data?.comws.length)
    return data && <div className="p-2 text-x7/50">{translateBase(BaseLocaleKey.CmComListEmpty)}</div>;

  return (
    <CmComFaceList
      key={+!term}
      list={data.comws}
      isPutCcomFaceOff={!!term}
      comDescription={com => {
        const error = data.error?.[com.w];
        if (error) return <div className={`${cmEditorCompositionsComDescriptionClassName} text-xKO`}>{error}</div>;

        const dsc = data.dsc?.[com.w];
        return dsc && <div className={`${cmEditorCompositionsComDescriptionClassName} text-x7/50`}>{dsc}</div>;
      }}
      importantOnClick={({ com }) => navigateToCom(com.w)}
    />
  );
};
