import { translateBase } from '#basis/locale';
import { takeBaseLanguageAtom } from '#basis/state/locale';
import { useAtomValue } from 'atomaric';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { makeDateLabel } from 'shared/utils/makeDateLabel';
import { CmComVisitsSnapshot } from '../model/RatingSortedComList.model';

export const CmComRatingSortedComListDataFrom = ({ snapshot }: { snapshot: CmComVisitsSnapshot }) => {
  const langi = useAtomValue(takeBaseLanguageAtom())[BaseLocaleKey.Langi];

  return (
    <div className="opacity-80">
      {translateBase(BaseLocaleKey.CmVisitsDataFrom, { d: makeDateLabel(snapshot.m, langi) })}
    </div>
  );
};
