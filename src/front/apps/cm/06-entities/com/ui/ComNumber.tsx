import { cmIDB } from '$cm/shared/state';
import { useComNumber } from '$cm/shared/lib';
import { useLiveQuery } from 'dexie-react-hooks';
import { memo } from 'react';
import { CmComWid } from 'shared/api';
import { cmComWidNumberDictAtom } from '../state/atoms';

type Props = { comw: CmComWid };

export const CmComNumber = memo(function CmComNumber({ comw }: Props) {
  const hiddenCom = useLiveQuery(() => cmIDB.tb.hiddenComs.get(comw), [comw]);
  const number = cmComWidNumberDictAtom.get()[comw]?.i ?? <NumberGetter comw={comw} />;

  return hiddenCom != null ? <span className="underline">{number}</span> : number;
});

const NumberGetter = ({ comw }: Props) => useComNumber(comw);
