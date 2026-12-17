import { ChordVisibleVariant } from '#shared/model/cm/Cm.model';
import { ICmComOrderHeaderAsComponentProps } from '#shared/model/cm/order/regions';
import { CmComOrderLine, ICmComOrderLineAsComponentProps } from '$cm/entities/com-order-line';
import React from 'react';
import { makeRegExp } from 'regexpert';
import { CmComLinei, CmComLineiNe, CmComTextSquareBracketsMode } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { commentHolderNodes } from 'shared/const/cm/commentHolderNodes';
import { CmComOrder } from 'shared/const/cm/order/Order';
import { applyCmComTextReplacements } from 'shared/utils/cm/com/textReplacement';
import { twJoin, twMerge } from 'tailwind-merge';
import { useCmComOrderTextReplacementOrDefault } from '../lib/textReplacement';

interface Props {
  asLineNode?: (props: ICmComOrderLineAsComponentProps) => React.ReactNode;
  asHeaderNode?: (props: ICmComOrderHeaderAsComponentProps) => React.ReactNode;
  isMiniAnchor?: boolean;
  ord: CmComOrder;
  ordi: number;
  com: CmCom;
  chordVisibleVariant: ChordVisibleVariant;
  showInvisibles?: boolean;
  specialClassId?: string;
  isHideRepeats?: boolean;
}

export function TheCmComOrder(props: Props) {
  const ord = props.ord;
  const rp = useCmComOrderTextReplacementOrDefault(props.com);

  if (
    (props.isMiniAnchor && (ord.me.isAnchorInherit || ord.me.isAnchorInheritPlus)) ||
    (!props.showInvisibles && !ord.isVisible)
  )
    return null;

  const { ordi, com } = props;
  const styleAttributes = ord.me.kind?.takeBlockAttributes(ord.me.leadOrd?.me.kind?.key);

  if (props.isMiniAnchor && ord.isAnchor && !ord.isOpened) {
    return (
      <div
        className="styled-header anchor"
        {...styleAttributes}
        ref={el => {
          if (el) ord.element = el;
        }}
      >
        {ord.me.header({
          isTexted: false,
          repeats: ord.repeatsTitle,
        })}
        {commentHolderNodes}
      </div>
    );
  }

  const isTexted =
    ord.texti == null ? !(!props.chordVisibleVariant || (!ord.isMin && props.chordVisibleVariant === 1)) : true;

  const blockHeader = ord.me.isInherit
    ? null
    : ord.me.header({
        isTexted,
        repeats: ord.texti == null ? ord.repeatsTitle : '',
      });

  const chordedOrd = ord.isCanShowChordsInText(props.chordVisibleVariant);

  const node = blockHeader ? (
    <div
      className="styled-header"
      {...styleAttributes}
    >
      {blockHeader}
      {commentHolderNodes}
    </div>
  ) : (
    !ord.me.kind?.isHeaderNoneForce && <div className="styled-header empty">{commentHolderNodes}</div>
  );

  const header = props.asHeaderNode
    ? props.asHeaderNode({
        chordedOrd,
        ord,
        ordi,
        com: props.com,
        isJoinLetters: true,
        node,
      })
    : node;

  if (!ord.text) {
    if (!ord.chords) return null;

    return (
      <div
        ord-selector={ord.wid}
        anchor-ord={ord.anchor}
        className={twJoin(props.specialClassId, 'composition-block styled-block', !ord.isVisible && ' opacity-30')}
        ref={el => {
          if (el) ord.element = el;
        }}
      >
        {header}
        {isTexted && (
          <div
            key={ordi}
            className="chords-block"
            {...styleAttributes}
          >
            {com.chordLabels[ordi]
              .map((_, linei) => props.ord.lineChordLabels(linei, props.ordi))
              .map(line => line.join(' '))
              .join('\n')
              .split(makeRegExp('/(\\|)/'))
              .map((text, texti) => {
                return (
                  <span
                    key={texti}
                    className={text === '|' ? 'text-x7' : ''}
                  >
                    {text === '|' ? ' | ' : text}
                  </span>
                );
              })}
          </div>
        )}
      </div>
    );
  }

  const lines = (props.isHideRepeats ? ord.text : ord.repeatedText(CmComTextSquareBracketsMode.AsIs) || '').split(
    makeRegExp('/\\n/'),
  );
  let lineOffset = 0;

  return (
    <div
      ord-selector={ord.wid}
      anchor-ord={ord.anchor}
      {...styleAttributes}
      className={twMerge(
        'composition-block styled-block',
        !ord.isVisible && 'opacity-30',
        chordedOrd ? 'chorded-block' : 'without-chords',
        props.specialClassId,
      )}
      ref={el => {
        if (el) ord.element = el;
      }}
    >
      {header}
      {lines.map((rawTextLine, textLinei, textLinea) => {
        const currentLineOffset = lineOffset;
        lineOffset += rawTextLine.length + 1;
        // замена текста в песне должна делаться до вычисления позиций аккордов
        const textLine =
          rp && rawTextLine
            ? applyCmComTextReplacements(rawTextLine, rp.rules, {
                comw: rp.comw,
                m: rp.m,
                scope: rp.scope,
                tail: rp.tail,
                ordw: ord.wid,
                offset: currentLineOffset,
              })
            : rawTextLine;
        const words = textLine?.split(makeRegExp('/ +/'));

        const lineProps: ICmComOrderLineAsComponentProps = {
          chordedOrd,
          line: textLine,
          linei: textLinei as CmComLinei,
          solidLinei: CmComLineiNe,
          linesLen: textLinea.length,
          ord,
          ordi,
          wordCount: words.length,
          words,
          prevLinesCount: 1,
          com: props.com,
          isJoinLetters: true,
        };

        return (
          <React.Fragment key={textLinei}>
            {props.asLineNode ? props.asLineNode(lineProps) : <CmComOrderLine {...lineProps} />}
          </React.Fragment>
        );
      })}
    </div>
  );
}
