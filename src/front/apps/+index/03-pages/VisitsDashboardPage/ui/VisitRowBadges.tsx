import { Langi } from 'shared/api';
import { isBotAgent, isProAgent } from 'shared/utils/agent.utils';
import { IndexVisitsDashboardVisit } from '../model/model';

const langiFlagDict: Partial<Record<Langi, string>> = {
  [Langi.Ua]: '🇺🇦',
  [Langi.Kz]: '🇰🇿',
  [Langi.En]: '🇬🇧',
};

export const IndexVisitsDashboardRowBadges = ({ visit }: { visit: IndexVisitsDashboardVisit | null }) => {
  if (!visit) return;

  const flag = langiFlagDict[visit.langi];

  return (
    <>
      {flag && <span className="shrink-0">{flag}</span>}
      {isProAgent(visit.agent) && (
        <span className="shrink-0 rounded-full bg-sky-500/15 px-1.5 text-[10px] text-sky-500">PRO</span>
      )}
      {isBotAgent(visit.agent) && (
        <span className="shrink-0 rounded-full bg-red-500/15 px-1.5 text-[10px] text-red-500">BOT</span>
      )}
    </>
  );
};
