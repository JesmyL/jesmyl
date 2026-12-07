import { Langi } from 'shared/api/complect/enums';
import { SokiAuthLogin } from 'shared/api/complect/soki.model';
import { LocConfArgs } from 'shared/model/+locale/locConf.model';
import { LocaleBase } from 'shared/model/+locale/base';
import { LocaleDynamic } from 'shared/model/+locale/dynamic';
import { LocaleCmEditor } from 'shared/model/+locale/editor';
import { LocaleTop } from 'shared/model/+locale/top';
import { ConstantsConfig } from 'shared/model/constantsConfig';
import { IndexAccessScopeRules } from 'shared/model/index/access-rights';
import { DashMessage, DashVisit } from 'shared/model/index/visitsDashboard';
import { toast } from 'sonner';
import { StameskaIconName } from 'stameska-icon/pack';
import { StameskaIconKind, StameskaIconPack } from 'stameska-icon/utils';

export type IndexTsjrpcSharesModel = {
  refreshAccessRights: (args: { rights: IndexAccessScopeRules; mod: number }) => unknown;
  updateKnownIconPacks: (args: {
    actualIconPacks: PRecord<StameskaIconName, StameskaIconPack | null>;
    iconsMd5Hash: string;
  }) => unknown;

  otherFooterIcon: (args: { icon: StameskaIconName | nil }) => unknown;
  otherFooterIconNames: (args: { iconNames: StameskaIconName[] }) => unknown;

  /** from v1041 */
  userModal: (args: { text: string; header?: string; footer?: string }) => void;

  /** from v1041 */
  userToast: (args: {
    text: string;
    icon?: KnownStameskaIconName;
    iconKind?: StameskaIconKind;
    mood?: 'ko' | 'ok';
    config?: Parameters<typeof toast>[1];
  }) => void;

  constConfig: (args: { config: Partial<ConstantsConfig>; mod: number }) => unknown;

  visitsOnline: (args: { count: number; login: SokiAuthLogin | nil; isEnter: boolean }) => unknown;

  dashMessage: (args: { message: DashMessage }) => unknown;

  /** Live-ряд нового визита: дашборд вставляет его в начало вкладки VisitError без ожидания опроса. */
  dashVisit: (args: { visit: DashVisit }) => unknown;

  locConf: (args: LocConfArgs) => unknown;

  baseLocConf: (args: { base: LocaleBase<Langi>; mod: number }) => unknown;
  editorLocConf: (args: { editor: LocaleCmEditor; mod: number }) => unknown;
  topLocConf: (args: { top: LocaleTop<Langi>; mod: number }) => unknown;
  dynLocConf: (args: { dyns: LocaleDynamic<Langi>[]; mod: number }) => unknown;
};
