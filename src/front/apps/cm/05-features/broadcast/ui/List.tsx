import { ChordVisibleVariant } from '#shared/model/cm/Cm.model';
import { RolledContent } from '#shared/ui/fullscreen-content/RolledContent';
import { useCmCom } from '$cm/entities/com';
import { CmComOrderList, TheCmComOrderTextReplacementProvider } from '$cm/entities/com-order';
import { CmComOrderLine } from '$cm/entities/com-order-line';
import { cmComSpeedRollKfAtom } from '$cm/entities/index';
import styled from '@emotion/styled';
import { useEffect, useMemo } from 'react';
import { makeRegExp } from 'regexpert';
import { CmComTextReplacementScope } from 'shared/api';
import { CmBroadcastSchWgtLiveDataValue } from 'shared/model/cm/SchWgtLive';

const _lineNamePrefix = 'live-broadcast-linei-';

export const CmBroadcastLiveList = (props: CmBroadcastSchWgtLiveDataValue) => {
  const com = useCmCom(props.comw);
  const lineSum = useMemo(() => {
    let lastSum = 0;
    const sum = [lastSum];

    com?.orders?.forEach(order => {
      const count = order.text.split(makeRegExp('/\\n/')).length;
      sum.push((lastSum += count));
    });

    return sum;
  }, [com]);

  const querySelector = useMemo(() => {
    const queries = [];
    for (let linei = props.fromLinei; linei < props.toLinei; linei++) {
      queries.push(`#${_lineNamePrefix}${linei}`);
    }
    return queries.join(', ');
  }, [props.fromLinei, props.toLinei]);

  useEffect(() => {
    try {
      document.querySelector(querySelector)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    } catch (_error) {
      //
    }
  }, [querySelector]);

  return (
    <RolledContent speedKfAtom={cmComSpeedRollKfAtom}>
      <List
        className="flex"
        $querySelector={querySelector}
      >
        {com && (
          <TheCmComOrderTextReplacementProvider
            com={com}
            scope={CmComTextReplacementScope.TrackSlides}
            tail={props.audioSrc}
          >
            <CmComOrderList
              chordVisibleVariant={ChordVisibleVariant.None}
              com={com}
              asHeaderNode={props =>
                props.ord.isRealText() ? (
                  props.node
                ) : (
                  <div id={`${_lineNamePrefix}${lineSum[props.ordi]}`}>{props.node}</div>
                )
              }
              asLineNode={props => (
                <div id={`${_lineNamePrefix}${lineSum[props.ordi] + props.linei}`}>
                  <CmComOrderLine {...props} />
                </div>
              )}
            />
          </TheCmComOrderTextReplacementProvider>
        )}
      </List>
    </RolledContent>
  );
};

const List = styled.div<{ $querySelector: string }>`
  .com-ord-list {
    margin: auto;
    max-width: 100vw;
    padding-right: var(--main-gap);
  }

  ${props => props.$querySelector} {
    background-color: var(--color--2);
  }

  .${_lineNamePrefix} {
    transition: background-color 0.3s;
  }
`;
