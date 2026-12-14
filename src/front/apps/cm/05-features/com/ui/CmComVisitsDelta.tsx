import { CmComWid } from 'shared/api';
import { takeCmComVisitsDelta } from '../lib/RatingSortedComList.utils';
import { CmComVisitsDict } from '../model/RatingSortedComList.model';

interface Props {
  comw: CmComWid;
  visits: CmComVisitsDict;
  base: CmComVisitsDict;
}

export const CmComVisitsDelta = ({ comw, visits, base }: Props) => {
  const delta = takeCmComVisitsDelta(comw, visits, base);

  return (
    <span className="nowrap">
      {visits[comw] ?? 0}
      {delta > 0 && <span className="text-xOK">+{delta}</span>}
    </span>
  );
};
