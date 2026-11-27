import { UserId } from 'shared/api/complect/soki.model';
import {
  DashCounters,
  DashMessageKind,
  DashMessagesPage,
  DashReportRecipient,
  VisitsDashboard,
  VisitsDashboardMessagesArgs,
} from 'shared/model/index/visitsDashboard';

/**
 * Отдельная модель админского потока дашборда посещений.
 * Вынесена из общего `IndexTsjrpcModel`, чтобы обычные пользователи не могли даже сослаться
 * на эти методы в своём клиенте: доступ к потоку импортируют только админские экраны.
 */
export type IndexDashTsjrpcModel = {
  getVisitsDashboard_v2: () => VisitsDashboard;
  getDashMessages: (args: VisitsDashboardMessagesArgs) => DashMessagesPage;
  getDashCounters: () => DashCounters;
  markDashMessagesRead_v1: (args: { kind: DashMessageKind }) => PRecord<DashMessageKind, number>;
  sendDashEmailReport_v2: () => { sent: string[]; failed: string[] };
  removeAllDownFiles: () => void;
  getDashReportRecipients_v1: () => PRecord<string, DashReportRecipient>;
  setDashReportRecipients_v1: (args: {
    recipients: PRecord<string, DashReportRecipient>;
  }) => PRecord<string, DashReportRecipient>;
  getDashReportSelectableUsers: () => { id: UserId; name: string; email: string }[];
  getDashPushTestUsers: () => {
    id: UserId;
    name: string;
    subscriptionsCount: number;
    isMuted: boolean;
    subscriptionsTitle: string;
  }[];
  sendTestPushToUser: (args: { userId: UserId }) => { sentMessage: string; mutedMessage: string | nil };
};
