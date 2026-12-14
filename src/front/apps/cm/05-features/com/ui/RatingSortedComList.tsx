import { TheIconLoading } from '#shared/ui/the-icon/IconLoading';
import { CmComFaceList } from '$cm/entities/com-face';
import { CmComWid } from 'shared/api';
import { takeCmComSortedComws } from '../lib/RatingSortedComList.utils';
import { useCmComVisits } from '../lib/useCmComVisits';
import { CmComVisitsDelta } from './CmComVisitsDelta';
import { CmComRatingSortedComListDataFrom } from './RatingSortedComListDataFrom';
import { CmComRatingSortedComListHeader } from './RatingSortedComListHeader';

interface Props {
  comws: CmComWid[];
}

export const CmComRatingSortedComList = ({ comws }: Props) => {
  const { snapshot, visits, base, isLoading, isFetching, refresh } = useCmComVisits();
  const sortedComws = takeCmComSortedComws(comws, visits, base);

  return (
    <>
      <CmComRatingSortedComListHeader
        visits={visits}
        base={base}
        isFetching={isFetching}
        onRefresh={refresh}
      />
      {snapshot && <CmComRatingSortedComListDataFrom snapshot={snapshot} />}
      {snapshot || !isLoading ? (
        !sortedComws.length || (
          <CmComFaceList
            list={sortedComws}
            className="min-h-[110%]"
            isPutCcomFaceOff
            comDescription={com => (
              <CmComVisitsDelta
                comw={com.w}
                visits={visits}
                base={base}
              />
            )}
          />
        )
      ) : (
        <TheIconLoading />
      )}
    </>
  );
};
