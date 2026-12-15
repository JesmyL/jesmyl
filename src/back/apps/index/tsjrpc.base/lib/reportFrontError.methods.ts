import { insertDashMessage, isLocalhostVisit } from 'back/dash/visits';
import { makeFrontErrorReportContent } from 'back/dash/frontErrorReport.utils';
import type { ServerTSJRPCTool } from 'back/tsjrpc.base.server';
import type { FrontErrorReport } from 'shared/api';
import { DashMessageKind } from 'shared/model/index/visitsDashboard';
import { emptyFunc } from 'shared/utils';

export const indexTSJRPCBaseReportFrontError = {
  reportFrontError: (report: FrontErrorReport, { auth, visitInfo }: ServerTSJRPCTool) => {
    // '#closed' — отклонение soki-запросов при обрыве соединения; старые клиенты ещё шлют такие репорты — отбрасываем их полностью (решение разработчика).
    if (!auth?.login || report.isDuplicate || isLocalhostVisit(visitInfo) || report.message.includes('#closed')) return;

    const content = makeFrontErrorReportContent(report, visitInfo?.urls[0]);

    insertDashMessage(content.dashMessage, visitInfo, DashMessageKind.VisitError, auth.login, content.pushBody).catch(
      emptyFunc,
    );
  },
};
