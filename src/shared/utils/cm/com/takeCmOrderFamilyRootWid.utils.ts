import { CmComOrderWid } from 'shared/api';

type CmOrderFamilyMember = {
  wid: CmComOrderWid;
  me?: { leadOrd?: { wid: CmComOrderWid } | nil } | nil;
};

export const takeCmOrderFamilyRootWid = (ord: CmOrderFamilyMember) => ord.me?.leadOrd?.wid ?? ord.wid;
