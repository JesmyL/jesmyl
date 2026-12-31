import { CmComFaceList, cmIDB } from '$cm/ext';
import { useMemo } from 'react';
import { CmComWid, CmComWidRefGroupDict } from 'shared/api';
import { extractNumber, itIt } from 'shared/utils';
import { forEachObjectEntries } from 'shared/utils/object.utils';

export const CmComJoinGroupList = ({
  comw,
  comAction,
  children,
  importantOnClick = itIt,
  emptyNode,
}: {
  comw: CmComWid;
  /** Пробрасывается в список композиций: хвост строки-действие (функция либо вариант); undefined сохраняет дефолтную метку избранного. */
  comAction?: Parameters<typeof CmComFaceList>[0]['comAction'];
  children?: (comJoinsList: CmComWid[], allJoins: CmComWidRefGroupDict) => React.ReactNode;
  importantOnClick?: Parameters<typeof CmComFaceList>[0]['importantOnClick'];
  emptyNode?: React.ReactNode;
}) => {
  const refs = cmIDB.useValue.comWidRefDict();

  const comJoinsList = useMemo(() => {
    if (refs[comw] == null) return [];
    const comJoinGroupId = refs[comw];
    const comws: CmComWid[] = [];

    forEachObjectEntries(refs, (comwStr, joinGroupId) => {
      if (comJoinGroupId === joinGroupId && +comwStr !== comw) comws.push(extractNumber(comwStr));
    });

    return comws;
  }, [comw, refs]);

  return (
    <>
      {children?.(comJoinsList, refs)}
      {comJoinsList.length ? (
        <CmComFaceList
          list={Array.from(comJoinsList)}
          isPutCcomFaceOff={false}
          importantOnClick={importantOnClick}
          className="max-h-[40vh]"
          comAction={comAction}
        />
      ) : (
        emptyNode
      )}
    </>
  );
};
