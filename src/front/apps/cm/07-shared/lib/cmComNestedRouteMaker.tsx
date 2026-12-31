import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import {
  metronomeCurrentBpmAtom,
  metronomeCurrentMeterSizeAtom,
  metronomeExternalBpmSetCountAtom,
} from '#widgets/metronome/lib/atoms';
import { CmBroadcast } from '$cm/entities/broadcast';
import {
  CmComCurrentComPackContext,
  CmComInterpretationSchwContext,
  CmComNotFoundPage,
  cmComLastOpenComwAtom,
  cmComLastOpenSchwAtom,
  cmComOpenedFromEventSchwAtom,
  CmComOpenRouteProps,
  CmComWithComListSearchFilterInput,
  CmComWithSearchedWords,
  useCmCom,
} from '$cm/entities/com';
import { TheCmComComposition } from '$cm/widgets/com';
import { FileRoutesByPath, useParams, useSearch } from '@tanstack/react-router';
import { atom, useAtomValue } from 'atomaric';
import { JSX, useEffect } from 'react';
import { CmCatWid, CmComWid } from 'shared/api';
import { CmComMetricNum } from 'shared/model/cm/com-metric-nums';
import { takeCmAdditionalCategory } from 'shared/const/cm/additionalCategories';
import { CmAdditionalCatKind } from 'shared/const/cm/enums';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { checkIsNotNil } from 'shared/utils/checkIs';
import { takeCorrectMetronomeBpm } from 'shared/utils/cm';
import { CRUDOperation } from 'shared/utils/index/utils';
import { takeCatTermAtom } from './Cat';

interface Props<Path extends keyof FileRoutesByPath> {
  isIgnoreSearch?: boolean;
  isIgnoreLastOpenSchw?: boolean;
  path: Path;
  RouteComponent: () => JSX.Element;
  useComwList: () => CmComWid[];
  BroadcastComponent?: () => JSX.Element;
}

let emptyTextAtom;

export const makeCmComNestedRoute = <Path extends keyof FileRoutesByPath>({
  RouteComponent,
  path,
  useComwList,
  BroadcastComponent,
  isIgnoreSearch,
  isIgnoreLastOpenSchw,
}: Props<Path>) => {
  const ComRouteComponent = () => {
    const { comw, tran, schw } = useSearch({ from: path }) as CmComOpenRouteProps;
    const { catw } = useParams({ from: path }) as { catw?: string };
    const isHidden = takeCmAdditionalCategory(catw ? +catw : null)?.num === CmAdditionalCatKind.hidden;
    const checkAccess = useCheckUserAccessRights();
    const com = useCmCom(comw, schw);
    const comws = useComwList();
    const termAtom = isIgnoreSearch ? takeCatTermAtom(catw ? +catw : CmCatWid.all) : (emptyTextAtom ??= atom(''));
    const term = useAtomValue(termAtom);
    const meterSize = com?.meterSize ?? CmComMetricNum.Four;
    const beatsPerMinute = takeCorrectMetronomeBpm(com?.beatsPerMinute);

    useEffect(() => {
      if (comw) cmComLastOpenComwAtom.set(comw);
      if (schw) {
        if (!isIgnoreLastOpenSchw) cmComLastOpenSchwAtom.set(schw);
        cmComOpenedFromEventSchwAtom.set(schw);
      } else cmComOpenedFromEventSchwAtom.set(null);
      metronomeCurrentMeterSizeAtom.set(meterSize);
      if (metronomeCurrentBpmAtom.get() !== beatsPerMinute) {
        metronomeCurrentBpmAtom.set(beatsPerMinute);
        metronomeExternalBpmSetCountAtom.do.increment();
      }
    }, [beatsPerMinute, comw, meterSize, schw]);

    if (isHidden && !checkAccess(AccessRightRule.CmHiddenComs, CRUDOperation.R))
      return <CmComNotFoundPage backButtonPath="/cm/li/" />;

    const render = (node: React.ReactNode) =>
      comw != null && term && !schw ? (
        <CmComWithComListSearchFilterInput
          comws={comws}
          termAtom={termAtom}
          isHidden={isHidden}
        >
          {({ searchedComs, wordFounds }) => (
            <CmComCurrentComPackContext value={{ comws: searchedComs }}>
              {wordFounds[comw] ? (
                <CmComWithSearchedWords wordFounds={wordFounds[comw]}>{node}</CmComWithSearchedWords>
              ) : (
                node
              )}
            </CmComCurrentComPackContext>
          )}
        </CmComWithComListSearchFilterInput>
      ) : (
        <CmComCurrentComPackContext value={{ comws }}>{node}</CmComCurrentComPackContext>
      );

    const content = tran ? (
      render(BroadcastComponent ? <BroadcastComponent /> : <CmBroadcast />)
    ) : com || comw != null ? (
      render(<TheCmComComposition />)
    ) : (
      <RouteComponent />
    );

    return <CmComInterpretationSchwContext value={schw ?? null}>{content}</CmComInterpretationSchwContext>;
  };

  return {
    ComRouteComponent,
    component: ComRouteComponent,
    validateSearch: (search: PRecord<string, unknown>): CmComOpenRouteProps => ({
      comw: (+search.comw! as CmComWid) || undefined,
      tran: checkIsNotNil(search.tran) ? '-!-' : undefined,
    }),
  };
};
