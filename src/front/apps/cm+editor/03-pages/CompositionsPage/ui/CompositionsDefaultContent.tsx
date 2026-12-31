import { applicationLangi } from '#basis/locale';
import { CmComFaceList } from '$cm/ext';
import { useNavigate } from '@tanstack/react-router';
import { CmComWid } from 'shared/api';
import { makeDateLabel } from 'shared/utils/makeDateLabel';

type DefaultContentProps = {
  term: string;
  searchedComs: CmComWid[];
  catNumberSearch: { comws: CmComWid[]; descriptions: PRecord<CmComWid, string> } | null;
};

export const CmEditorCompositionsDefaultContent = ({ term, searchedComs, catNumberSearch }: DefaultContentProps) => {
  const navigate = useNavigate();

  return (
    <>
      {catNumberSearch && (
        <CmComFaceList
          isPutCcomFaceOff={!!term}
          list={catNumberSearch.comws}
          comSubtitle={com => <span className="text-x7/50">{catNumberSearch.descriptions[com.w]}</span>}
        />
      )}
      <CmComFaceList
        key={+!term}
        list={searchedComs}
        isPutCcomFaceOff={!!term}
        importantOnClick={({ com }) =>
          navigate({ to: '/cm/edit/coms/$comw/$tab', params: { comw: `${com.w}`, tab: 'watch' } })
        }
        comSubtitle={com => <span className="text-x7/50">{makeDateLabel(com.m || com.w, applicationLangi)}</span>}
      />
    </>
  );
};
