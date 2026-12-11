import { CmAudioTail, CmComOrderWid, CmComTextReplacementScope } from 'shared/api';

export type CmComTextReplacementOptions = {
  disabled: boolean;
  hasSimple: boolean;
  tails: CmAudioTail[];
  orderWids: Set<CmComOrderWid>;
};

export type CmComTextReplacementParsedRule = {
  reg: RegExp;
  replaceTo: string;
  orderWids: Set<CmComOrderWid>;
};

export type CmComTextReplacementRuleLine = {
  scope: CmComTextReplacementScope;
  tail: CmAudioTail | nil;
};

export type CmComTextReplacementCheckOrder = {
  wid: CmComOrderWid;
  isVisible: boolean;
  text: string | nil;
};
