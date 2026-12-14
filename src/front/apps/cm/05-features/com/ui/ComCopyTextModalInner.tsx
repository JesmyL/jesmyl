import { hookEffectPipe, setTimeoutPipe } from '#shared/lib/hookEffectPipe';
import { CopyTextButton } from '#shared/ui/CopyTextButton';
import { ModalBody, ModalFooter, ModalHeader } from '#shared/ui/modal';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import {
  CmComToolChordsVariant,
  CmComToolIsComToolIconItemsContext,
  CmComToolMiniAnchorSwitch,
} from '$cm/entities/com-tool';
import { takeCmComOrderTextReplacementOrDefault } from '$cm/entities/com-order';
import { cmComChordVisibleVariantAtom, cmComIsComMiniAnchorAtom } from '$cm/entities/index';
import { TheCmComCurrent } from '$cm/widgets/com';
import { useAtomValue } from 'atomaric';
import { useEffect, useMemo, useState } from 'react';
import { CmComTextSquareBracketsMode } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { comNbspReg } from 'shared/utils/cm/com/const';
import { makeCmComCopyTextReplacedText } from '../lib/makeCmComCopyTextReplacedText.utils';

export const CmComCopyTextModalInner = ({ com }: { com: CmCom }) => {
  const [text, setText] = useState('');
  const chordVisibleVariant = useAtomValue(cmComChordVisibleVariantAtom);
  const isMiniAnchor = useAtomValue(cmComIsComMiniAnchorAtom);
  const rp = useMemo(() => takeCmComOrderTextReplacementOrDefault(com), [com]);

  useEffect(() => {
    return hookEffectPipe()
      .pipe(
        setTimeoutPipe(() => {
          const text =
            com.orders
              ?.map((ord, ordi) => {
                const isShowChordsInText = ord.isCanShowChordsInText(chordVisibleVariant);

                const isMini =
                  isMiniAnchor && (ord.me.isAnchor || ord.me.isAnchorInherit || ord.me.isAnchorInheritPlus);
                const header = ord.me.isInherit ? '' : ord.me.header({ isTexted: !isMini });

                if (isMini) return header && `\n${header}.`;
                const chordLabels = com.chordLabels[ordi];

                if (!ord.text)
                  return `\n${ord.me.header()}.${isShowChordsInText ? `\n${chordLabels?.map(line => line.join(' ')).join('\n') ?? ''}` : ''}`;

                const preparedText = ord
                  .repeatedText(
                    CmComTextSquareBracketsMode.NlBrackets,
                    undefined,
                    undefined,
                    rp ? makeCmComCopyTextReplacedText(ord.text, ord.wid, rp) : null,
                  )
                  .replace(comNbspReg, ' ');
                if (!isShowChordsInText) return `${header && `\n${header}\n`}${preparedText}`;

                const textLines = preparedText.split('\n');
                const chordLines = chordLabels.map((line, linei) =>
                  line.slice(0, ord.positions?.[linei]?.length ?? 0).join(' '),
                );
                const lines: string[] = [];
                for (const textLinei in textLines) {
                  lines.push(chordLines[textLinei], textLines[textLinei]);
                }

                return `${header ? `\n${header}\n` : ''}${isMini ? '' : lines.join('\n')}`;
              })
              .join('\n') ?? '';

          setText(text);
        }, 200),
      )
      .effect();
  }, [chordVisibleVariant, com.chordLabels, com.orders, isMiniAnchor, rp]);

  return (
    <>
      <ModalHeader className="flex gap-2">
        <LazyIcon icon="Copy01" />
        {com.name}
      </ModalHeader>
      <ModalBody>
        <TheCmComCurrent com={com} />
      </ModalBody>
      <ModalFooter className="flex w-full justify-between!">
        <div className="flex gap-2">
          <CmComToolIsComToolIconItemsContext value>
            <CmComToolChordsVariant />
            <CmComToolMiniAnchorSwitch />
          </CmComToolIsComToolIconItemsContext>
        </div>
        <CopyTextButton text={text} />
      </ModalFooter>
    </>
  );
};
