import { ChordVisibleVariant } from '#shared/model/cm/Cm.model';
import { CmComNotFoundPage, useCmCom } from '$cm/entities/com';
import { CmComOrderList, TheCmComOrderTextReplacementProvider } from '$cm/entities/com-order';
import { RefObject } from 'react';
import { CmComTextReplacementScope, CmComWid } from 'shared/api';

interface Props {
  comw?: CmComWid;
  showInvisibles?: boolean;
  chordVisibleVariant?: ChordVisibleVariant;
  isMiniAnchor?: boolean;
  fontSize?: number;
  listRef?: RefObject<HTMLDivElement | null>;
  asHeaderNode?: Parameters<typeof CmComOrderList>[0]['asHeaderNode'];
  asAfterSolidOrdNode?: Parameters<typeof CmComOrderList>[0]['asAfterSolidOrdNode'];
  asAfterOrdNode?: Parameters<typeof CmComOrderList>[0]['asAfterOrdNode'];
  asLineNode?: Parameters<typeof CmComOrderList>[0]['asLineNode'];
}

export const TheCmCom = ({ comw, chordVisibleVariant, ...props }: Props) => {
  const com = useCmCom(comw);

  if (!com) return <CmComNotFoundPage />;

  return (
    <TheCmComOrderTextReplacementProvider
      com={com}
      scope={CmComTextReplacementScope.SimpleText}
      tail={null}
    >
      <CmComOrderList
        {...props}
        com={com}
        chordVisibleVariant={chordVisibleVariant ?? ChordVisibleVariant.Minimal}
      />
    </TheCmComOrderTextReplacementProvider>
  );
};
