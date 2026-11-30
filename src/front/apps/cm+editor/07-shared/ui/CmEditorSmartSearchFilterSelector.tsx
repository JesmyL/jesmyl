import { translateBase } from '#basis/locale';
import {
  smartSearchComDescriptionsAtom,
  smartSearchComwsAtom,
  smartSearchFilterIdAtom,
} from '#basis/state/isNumberSearchAtom';
import { Dropdown } from '#shared/ui/dropdown/Dropdown';
import { makeToastKOMoodConfig } from '#shared/ui/modal';
import { StyledLoadingSpinner } from '#shared/ui/the-icon/IconLoading';
import { cmEditorClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { useCmEditorSmartSearchFilters } from '$cm+editor/shared/lib/useCmEditorSmartSearchFilters';
import { useAtomValue } from 'atomaric';
import { useEffect } from 'react';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { toast } from 'sonner';

export const CmEditorSmartSearchFilterSelector = () => {
  const selectedId = useAtomValue(smartSearchFilterIdAtom);
  const filters = useCmEditorSmartSearchFilters();

  useEffect(() => {
    smartSearchComwsAtom.set(null);
    smartSearchComDescriptionsAtom.set(null);

    if (selectedId == null) return;

    let isActual = true;
    cmEditorClientTsjrpcMethods
      .getSmartSearchComws_1({ filterId: selectedId })
      .then(({ comws, descriptions }) => {
        if (isActual) {
          smartSearchComwsAtom.set(comws);
          smartSearchComDescriptionsAtom.set(descriptions ?? null);
        }
      })
      .catch(error => {
        if (isActual) toast('' + error, makeToastKOMoodConfig());
      });

    return () => {
      isActual = false;
    };
  }, [selectedId]);

  if (!filters) return <StyledLoadingSpinner icon="Loading03" />;

  return (
    <Dropdown
      id={selectedId}
      placeholder={translateBase(BaseLocaleKey.CmSmartSearch)}
      onSelectId={smartSearchFilterIdAtom.set}
      items={filters}
    />
  );
};
