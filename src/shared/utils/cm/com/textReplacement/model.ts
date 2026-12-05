import { CmAudioTail, CmComOrderWid, CmComTextReplacementScope } from 'shared/api';

export type CmComTextReplacementOptions = {
  disabled: boolean;
  scope: CmComTextReplacementScope | 3;
  tails: CmAudioTail[];
  orderWids: Set<CmComOrderWid>;
};

export type CmComTextReplacementParsedRule = {
  reg: RegExp;
  replaceTo: string;
  orderWids: Set<CmComOrderWid>;
};
