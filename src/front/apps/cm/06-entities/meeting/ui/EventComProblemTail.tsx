import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { CmComFaceLikeMark } from '$cm/entities/com-face';
import { useNavigate } from '@tanstack/react-router';
import { IExportableCom } from 'shared/api';
import { CmSchEvComProblem } from 'shared/api/tsjrpc/cm/edit-com-externals.model';

export const CmMeetingEventComProblemTail = ({
  com,
  problem,
}: {
  com: IExportableCom;
  problem: CmSchEvComProblem | nil;
}) => {
  const navigate = useNavigate();

  if (!problem) return <CmComFaceLikeMark comw={com.w} />;

  return (
    <div className="flex items-center gap-2">
      <span className="text-xKO">{problem.titles.join(', ')}</span>
      <TheIconButton
        icon="Edit02"
        onClick={() => navigate({ to: '/cm/edit/coms/$comw/$tab', params: { comw: `${com.w}`, tab: problem.tab } })}
      />
    </div>
  );
};
