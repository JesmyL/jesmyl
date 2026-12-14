import { insertDashMessage, isLocalhostVisit } from 'back/dash/visits';
import { makeFrontErrorReportContent } from 'back/dash/frontErrorReport.utils';
import type { ServerTSJRPCTool } from 'back/tsjrpc.base.server';
import type { FrontErrorReport } from 'shared/api';
import { DashMessageKind } from 'shared/model/index/visitsDashboard';
import { emptyFunc } from 'shared/utils';

export const indexTSJRPCBaseReportFrontError = {
  reportFrontError: (report: FrontErrorReport, { auth, visitInfo }: ServerTSJRPCTool) => {
    if (!auth?.login || report.isDuplicate || isLocalhostVisit(visitInfo)) return;

    const content = makeFrontErrorReportContent(report, visitInfo?.urls[0]);

    insertDashMessage(content.dashMessage, visitInfo, DashMessageKind.VisitError, auth.login, content.pushBody).catch(
      emptyFunc,
    );
  },
};
