import { translateEditorBase } from '#basis/locale';
import { Button } from '#shared/components/ui/button';
import { useDebounceValue } from '#shared/lib/hooks/useDebounceValue';
import { ModalBody, ModalFooter, ModalHeader, usePrompt } from '#shared/ui/modal';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { cmEditorComAudioMarksRedactorOpenTimeConfiguratorAtom } from '$cm+editor/entities/com-audio';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmComEditorAudioMarksEditPacksAtom } from '$cm+editor/shared/state/com';
import { cmEditorComAudioMarkTimeApply } from '../lib/cmEditorComAudioMarkTimeApply';
import {
  cmComAudioPlayerIsFromPlayerPageAtom,
  cmComAudioPlayerIsPlayAtom,
  cmComAudioPlayerSwitchIsPlay,
  cmComAudioPlayerUpdateCurrentTime,
  cmIDB,
  useCmComMarkTextValuesMaker,
} from '$cm/ext';
import { Atom, useAtomValue } from 'atomaric';
import { useState } from 'react';
import { CmComAudioMarkPackTime, CmAudioTail, CmComTextReplacementScope } from 'shared/api';
import { makeCmComAudioMarkTitleBySelector } from 'shared/const/cm/order/makeCmComAudioMarkTitleBySelector';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { TextCase } from 'shared/model/common';
import { extractNumber } from 'shared/utils';
import { checkIsArray, checkIsNil } from 'shared/utils/checkIs';
import { checkIsCmBroadcastMonolineSlideSelector } from 'shared/utils/cm/com/checkIsCmBroadcastMonolineSlideSelector.utils';
import { makeCmComTextInnerHtmlProp } from 'shared/utils/cm/com/const';
import { takeCmPhantomMonolineSlideText } from 'shared/utils/cm/com/takeCmPhantomMonolineSlideText.utils';
import { CmEditorComAudioMarksRedactorTimeConfiguratorRepeatDropdown } from './TimeConfiguratorModalRepeatDropdown';

interface Props {
  time: CmComAudioMarkPackTime;
  com: EditableCom;
  src: CmAudioTail;
  pinTimeAtom: Atom<CmComAudioMarkPackTime | null>;
}

export const CmEditorComAudioMarksRedactorOpenTimeConfiguratorModalInner = ({ time, com, src, pinTimeAtom }: Props) => {
  const prompt = usePrompt();
  const deltaButton = (delta: number, isAdd?: 1) => (
    <Button
      icon={isAdd ? 'PlusSign' : 'MinusSign'}
      onClick={addMaker(delta)}
      disabled={isPause}
      disabledReason={translateEditorBase(EditorLocaleKey.CmEditorComNotPlaying)}
    />
  );

  const trackMarks = cmIDB.useAudioTrackMarks(com.wid);
  const editPacks = useAtomValue(cmComEditorAudioMarksEditPacksAtom);
  const value = trackMarks?.marks?.[src]?.[time] ?? editPacks[com.wid]?.[src]?.[time];
  const selector = value?.sel ?? null;
  const tupleSelector = checkIsCmBroadcastMonolineSlideSelector(selector) ? selector : null;
  const { title, isShortTime } = makeCmComAudioMarkTitleBySelector(time, com, selector, trackMarks?.marks?.[src]);
  const [currentTime, setCurrentTime] = useState(() => extractNumber(time));
  const isPlayState = useAtomValue(cmComAudioPlayerIsPlayAtom);
  const isPause = useDebounceValue(!isPlayState, 500);

  const { timeSlideDict, slides } = useCmComMarkTextValuesMaker(
    com,
    src,
    TextCase.AsIs,
    undefined,
    CmComTextReplacementScope.TrackSlides,
    src,
  );

  const phantomText = tupleSelector && takeCmPhantomMonolineSlideText(slides, tupleSelector);

  const addMaker = (add: number) => () => {
    setCurrentTime(prev => {
      const result = (prev + add).toFixed(2);

      if (+result < 0) return prev;

      cmComAudioPlayerSwitchIsPlay(false);
      cmComAudioPlayerUpdateCurrentTime(+result);
      setTimeout(cmComAudioPlayerSwitchIsPlay, 500, true);

      return +result as CmComAudioMarkPackTime;
    });
  };

  return (
    <>
      <ModalHeader className="flex w-full justify-between">
        <span className={isShortTime ? 'text-xKO' : ''}>{title}</span>
        <span className="flex gap-3">
          <Button
            icon="Edit01"
            onClick={async () => {
              const newTitle = await prompt(
                checkIsArray(selector) ? translateEditorBase(EditorLocaleKey.CmEditorRenameUnbinds) : '',
                translateEditorBase(EditorLocaleKey.CmEditorNewValue),
                checkIsArray(selector) ? '' : selector || title,
                { multiline: true },
              );

              if (checkIsNil(newTitle)) return;

              cmComEditorAudioMarksEditPacksAtom.do.renameMark(com.wid, src, time, newTitle);
            }}
          />

          {(checkIsArray(selector) || !selector) && (
            <Button
              icon="PinLocation02"
              onClick={() => {
                cmEditorComAudioMarksRedactorOpenTimeConfiguratorAtom.reset();
                pinTimeAtom.set(time);
              }}
            />
          )}

          <TheIconButton
            icon="Delete02"
            className="text-xKO"
            confirm={<>{translateEditorBase(EditorLocaleKey.CmEditorRemovePoint, { t: title })}</>}
            onClick={() => {
              cmComEditorAudioMarksEditPacksAtom.do.removeMark(com.wid, src, time);
              cmEditorComAudioMarksRedactorOpenTimeConfiguratorAtom.reset();
            }}
          />
        </span>
      </ModalHeader>
      <ModalBody>
        <div className="flex justify-around">
          <Button
            icon="PlayCircle"
            onClick={() => {
              cmComAudioPlayerIsFromPlayerPageAtom.set(false);
              cmComAudioPlayerUpdateCurrentTime(currentTime);
              cmComAudioPlayerSwitchIsPlay(true);
            }}
          />
          <div>
            <div className="flex gap-2 justify-center">
              {deltaButton(1, 1)}.{deltaButton(0.1, 1)}
              {deltaButton(0.01, 1)}
            </div>
            <div className="flex justify-center text-2xl">{currentTime.toFixed(2)}</div>
            <div className="flex gap-2 justify-center">
              {deltaButton(-1)}.{deltaButton(-0.1)}
              {deltaButton(-0.01)}
            </div>
          </div>
        </div>

        <div
          className="white-pre"
          {...makeCmComTextInnerHtmlProp(phantomText ?? timeSlideDict[time]?.text)}
        />
      </ModalBody>
      <ModalFooter className="flex-wrap items-center gap-2">
        {tupleSelector && (
          <CmEditorComAudioMarksRedactorTimeConfiguratorRepeatDropdown
            comw={com.wid}
            src={src}
            time={time}
            selector={tupleSelector}
            slides={slides}
          />
        )}
        <Button
          icon="CheckmarkCircle01"
          disabled={time === currentTime || currentTime < 0}
          onClick={async () => {
            await cmEditorComAudioMarkTimeApply({ newTime: currentTime, src, time, comw: com.wid });
            cmEditorComAudioMarksRedactorOpenTimeConfiguratorAtom.reset();
          }}
        >
          {translateEditorBase(EditorLocaleKey.CmEditorApply)}
        </Button>
      </ModalFooter>
    </>
  );
};
