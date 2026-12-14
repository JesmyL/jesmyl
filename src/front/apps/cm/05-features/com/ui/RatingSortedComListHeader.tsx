import { translateBase } from '#basis/locale';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { objectValues } from 'shared/utils/object.utils';
import { CmComVisitsDict } from '../model/RatingSortedComList.model';

interface Props {
  visits: CmComVisitsDict;
  base: CmComVisitsDict;
  isFetching: boolean;
  onRefresh: () => Promise<void>;
}

export const CmComRatingSortedComListHeader = ({ visits, base, isFetching, onRefresh }: Props) => {
  const total = objectValues(visits).reduce<number>((sum, curr) => sum + (curr ?? 0), 0);
  const baseTotal = objectValues(base).reduce<number>((sum, curr) => sum + (curr ?? 0), 0);

  return (
    <div className="sticky top-0 py-5 bg-x5 flex items-center gap-2">
      <TheIconButton
        icon="Refresh"
        isLoading={isFetching}
        onClick={onRefresh}
      />
      <span>
        {translateBase(BaseLocaleKey.CmWatchedCount, {
          c: total,
          d: total - baseTotal,
          NEXT: (key, value) => {
            if (!key) return value;
            return value ? <span className="text-xOK">+{value}</span> : '';
          },
        })}
      </span>
    </div>
  );
};
