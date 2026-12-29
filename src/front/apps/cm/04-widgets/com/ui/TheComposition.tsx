import { Skeleton } from '#shared/components';
import { FullContent } from '#shared/ui/fullscreen-content/FullContent';
import { BottomPopup } from '#shared/ui/popup/bottom-popup/BottomPopup';
import { DocTitle } from '#shared/ui/tags/DocTitle';
import { WithAtomTruthfulValue } from '#shared/ui/WithAtomTruthfulValue';
import {
  CmComCatMentions,
  CmComNotFoundPage,
  CmComNumber,
  useCmCom,
  useCmComCurrentComPackContext,
  useCmComInterpretationSchw,
  useCmComLastOpenComw,
  useCmComNotFoundShown,
} from '$cm/entities/com';
import { cmComAudioPlayerPlaySrcAtom, isCmComAudioPlayerOpenMoversAtom } from '$cm/entities/com-audio-player';
import { cmComCommentRedactOrdSelectorIdAtom } from '$cm/entities/com-comment';
import { CmComToolList, useCmComToolMigratableTop } from '$cm/entities/com-tool';
import { cmComChordVisibleVariantAtom, cmComIsShowCatBindsInCompositionAtom } from '$cm/entities/index';
import { CmAudioMarkControlButtonsContext } from '$cm/ext';
import {
  CmComCommentConstructorTextRulesConstructor,
  useCmComCommentConstructorListenChanges,
} from '$cm/features/ComCommentConstructor';
import { cmComTrackPreSwitchTimeAtom } from '$cm/shared/state';
import { Link } from '@tanstack/react-router';
import { useAtomValue } from 'atomaric';
import { useState } from 'react';
import { checkIsNil, checkIsString } from 'shared/utils/checkIs';
import { useCmComCompositionControls } from '../lib/useComCompositionControls';
import { StyledCmComCompositionContainer } from '../style/Composition';
import { CmComAudioPlayerInCompositionPage } from './AudioPlayer';
import { TheCmComControlled } from './TheControlledCom';

export function TheCmComComposition() {
  const [isOpenTools, setIsOpenTools] = useState(false);

  const comw = useCmComLastOpenComw();
  const isNotFoundShown = useCmComNotFoundShown(comw);
  const ccom = useCmCom(comw, useCmComInterpretationSchw());
  const { laterComws, comListRef } = useCmComCompositionControls(ccom);
  const chordVisibleVariant = useAtomValue(cmComChordVisibleVariantAtom);
  const comToolsNode = useCmComToolMigratableTop();
  const { comws } = useCmComCurrentComPackContext();
  const isOpenMoversButtons = useAtomValue(isCmComAudioPlayerOpenMoversAtom);
  const currentSrc = useAtomValue(cmComAudioPlayerPlaySrcAtom);

  useCmComCommentConstructorListenChanges();

  if (checkIsNil(ccom)) return isNotFoundShown ? <CmComNotFoundPage /> : <Skeleton className="full-size" />;

  return (
    <StyledCmComCompositionContainer
      $isInLaterList={laterComws.includes(ccom.wid)}
      className="TheCmComComposition"
      headTitle={<CmComNumber comw={ccom.wid} />}
      onMoreClick={setIsOpenTools}
      contentClass="composition-content p-2"
      contentRef={comListRef}
      withoutBackSwipe
      backButtonRender={(linkRef, backNode) => (
        <Link
          ref={linkRef}
          to="."
          search={prev => ({ ...(prev as object), comw: undefined })}
        >
          {backNode}
        </Link>
      )}
      head={
        <div
          id="com-tools-top-panel"
          className="flex items-center"
        >
          {comToolsNode}
        </div>
      }
      content={
        <>
          {(!currentSrc || ccom.audio?.some(audioSrc => audioSrc === currentSrc)) && <DocTitle title={ccom.name} />}

          <CmComAudioPlayerInCompositionPage ccom={ccom} />

          <WithAtomTruthfulValue atom={cmComIsShowCatBindsInCompositionAtom}>
            <div className="opacity-50 w-full text-x7">
              <CmComCatMentions com={ccom} />
            </div>
          </WithAtomTruthfulValue>

          <CmAudioMarkControlButtonsContext
            com={ccom}
            preTimeAtom={cmComTrackPreSwitchTimeAtom}
            isHideShortTime
            isNeedCompute={isOpenMoversButtons}
            mapNode={(node, time, selector) =>
              checkIsString(selector) ? (
                <div
                  key={time}
                  className="my-3"
                >
                  {node}
                </div>
              ) : (
                node
              )
            }
          >
            <TheCmComControlled
              com={ccom}
              comws={comws}
              chordVisibleVariant={chordVisibleVariant}
            />
          </CmAudioMarkControlButtonsContext>

          <FullContent
            key="com-comment-constructor"
            openAtom={cmComCommentRedactOrdSelectorIdAtom}
          >
            {selector =>
              selector != null && (
                <CmComCommentConstructorTextRulesConstructor
                  com={ccom}
                  selector={selector}
                />
              )
            }
          </FullContent>

          <BottomPopup
            id="com-tools-bottom-popup"
            open={isOpenTools}
            title={ccom.name}
            onClose={setIsOpenTools}
          >
            <CmComToolList onClose={setIsOpenTools} />
          </BottomPopup>
        </>
      }
    />
  );
}
