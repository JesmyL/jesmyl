import { Badge } from '#shared/components/ui/badge';
import { cmComTrackPreSwitchTimeAtom } from '$cm/shared/state';
import { useAtomValue } from 'atomaric';
import { CmAudioSrc } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { twMerge } from 'tailwind-merge';
import { isCmComAudioPlayerOpenMoversAtom } from '../state/atoms';
import { CmComAudioPlayer } from './ComPlayer';
import { CmComAudioPlayerMarksMovers } from './ComPlayerMarksMovers';

interface Props {
  links: CmAudioSrc | CmAudioSrc[];
  com: CmCom;
  className?: string;
  hideMarksForce?: boolean;
}

export const CmComAudioPlayerWithMarks = (props: Props) => {
  const isOpenButtons = useAtomValue(isCmComAudioPlayerOpenMoversAtom);

  return (
    <CmComAudioPlayer
      className={twMerge('fixed top-[calc(var(--header-height)+var(--safe-top))] left-0 w-full z-10', props.className)}
      links={props.links}
      addRender={src =>
        !props.hideMarksForce &&
        isOpenButtons && (
          <CmComAudioPlayerMarksMovers
            src={src}
            com={props.com}
            preSwitchTimeAtom={cmComTrackPreSwitchTimeAtom}
            isHidePanelOnEmptyMarks
          />
        )
      }
      timeRender={
        props.hideMarksForce
          ? undefined
          : timeNode => (
              <Badge
                variant={isOpenButtons ? 'destructive' : 'secondary'}
                onClick={isCmComAudioPlayerOpenMoversAtom.do.toggle}
              >
                {timeNode}
              </Badge>
            )
      }
    />
  );
};
