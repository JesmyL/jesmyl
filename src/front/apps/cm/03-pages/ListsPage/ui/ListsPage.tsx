import { translateBase } from '#basis/locale';
import { BrutalItem } from '#shared/ui/brutal-item/BrutalItem';
import { BrutalScreen } from '#shared/ui/brutal-screen/BrutalScreen';
import { PageContainerConfigurer } from '#shared/ui/phase-container/PageContainerConfigurer';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { useCmCatList } from '$cm/entities/cat';
import { cmComSelectedComwsAtom } from '$cm/entities/com';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { useAtomValue } from 'atomaric';
import { CmCat } from 'shared/const/cm/Cat';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';

export const CmListsPage = () => {
  const cats = useCmCatList();
  const selectedComws = useAtomValue(cmComSelectedComwsAtom);

  return (
    <StyledPhaseContainerConfigurer
      className="lists-container"
      withoutBackButton
      headTitle={translateBase(BaseLocaleKey.Lists)}
      contentClass="flex between column p-2"
      content={
        <>
          <Link
            to="/cm/li/fav"
            className="w-full"
          >
            <BrutalItem
              iconNode={<LazyIcon icon="Favourite" />}
              title={translateBase(BaseLocaleKey.Favorite)}
            />
          </Link>
          <Link
            to="/cm/li/events"
            className="w-full"
          >
            <BrutalItem
              iconNode={<LazyIcon icon="Calendar02" />}
              title={translateBase(BaseLocaleKey.Events)}
            />
          </Link>
          {selectedComws.length ? (
            <Link
              to="/cm/li/sel"
              className="w-full"
            >
              <BrutalItem
                iconNode={<LazyIcon icon="CheckmarkBadge01" />}
                title={translateBase(BaseLocaleKey.Selected)}
              />
            </Link>
          ) : null}
          <BrutalScreen>
            <div className="title sticky bg-inherit">{translateBase(BaseLocaleKey.CmThematics)}:</div>
            {cats.map(cat =>
              !cat.wid ? null : (
                <CmCatLink
                  key={cat.wid}
                  cat={cat}
                />
              ),
            )}
          </BrutalScreen>
        </>
      }
    />
  );
};

const CmCatLink = ({ cat }: { cat: CmCat }) => (
  <Link
    className="pointer item flex"
    to="/cm/li/cat/$catw"
    params={{ catw: `${cat.wid}` }}
  >
    <LazyIcon
      icon="BookOpen02"
      className="mx-5"
    />
    <div>{cat.name}</div>
  </Link>
);

const StyledPhaseContainerConfigurer = styled(PageContainerConfigurer)`
  .brutal-screen > .title {
    top: -1px;
  }
`;
