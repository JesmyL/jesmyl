import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { CmComFaceLikeMark } from '$cm/entities/com-face';
import { useNavigate } from '@tanstack/react-router';
import { CmComWid } from 'shared/api';
import { CmSchEvComProblem } from 'shared/api/tsjrpc/cm/edit-com-externals.model';

export const CmMeetingEventComProblemTail = ({
  comw,
  problem,
}: {
  comw: CmComWid;
  problem: CmSchEvComProblem | nil;
}) => {
  const navigate = useNavigate();

  if (!problem) return <CmComFaceLikeMark comw={comw} />;

  return (
    <TheIconButton
      icon="Edit02"
      onClick={() => navigate({ to: '/cm/edit/coms/$comw/$tab', params: { comw: `${comw}`, tab: problem.tab } })}
    />
  );
};
