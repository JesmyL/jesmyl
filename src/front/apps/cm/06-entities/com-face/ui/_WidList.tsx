import { useCmComIComList } from '$cm/entities/com';
import { CmComWid } from 'shared/api';
import { ICmComFaceList } from '../model/model';
import { CmComFaceListComList } from './_ComList';

interface Props extends ICmComFaceList {
  list: CmComWid[];
  titles?: Record<number, string>;
}

export const CmComFaceWidList = ({ list, ...comProps }: Props) => {
  const icoms = useCmComIComList(list);

  return (
    <>
      {!icoms.length || (
        <CmComFaceListComList
          list={icoms}
          {...comProps}
        />
      )}
    </>
  );
};
