import { translateBase } from '#basis/locale';
import { smartSearchFilterIdAtom } from '#basis/state/isNumberSearchAtom';
import { Dropdown } from '#shared/ui/dropdown/Dropdown';
import { StyledLoadingSpinner } from '#shared/ui/the-icon/IconLoading';
import { useCmEditorSmartSearchFilters } from '$cm+editor/shared/lib/useCmEditorSmartSearchFilters';
import { useAtomValue } from 'atomaric';
import { useEffect } from 'react';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';

export const CmEditorSmartSearchFilterSelector = () => {
  const selectedId = useAtomValue(smartSearchFilterIdAtom);
  const filters = useCmEditorSmartSearchFilters();

  useEffect(() => {
    if (selectedId == null) return;
    if (!filters?.length) return;
    if (filters.some(filter => filter.id === selectedId)) return;
    smartSearchFilterIdAtom.reset();
  }, [filters, selectedId]);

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
