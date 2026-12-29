import { CmAudioTail, CmComOrderWid, CmComTextReplacementScope } from 'shared/api';

export type CmComTextReplacementOptions = {
  disabled: boolean;
  allowSymbols: boolean;
  hasSimple: boolean;
  tails: CmAudioTail[];
  orderWids: Map<CmComOrderWid, number>;
  namedGroups: string | null;
};

export type CmComTextReplacementNamedPattern = {
  pattern: string;
  namedGroups: Map<string, number>;
};

export type CmComTextReplacementBareNamedGroupRef = {
  ref: string;
  name: string;
};

export type CmComTextReplacementHelpLineSegment = {
  text: string;
  isLiteral: boolean;
};

export type CmComTextReplacementInvalidSymbols = {
  mistakes: string;
  textWithIncorrects: string;
};

export type CmComTextReplacementParsedRule = {
  reg: RegExp;
  replaceTo: string;
  orderWids: Map<CmComOrderWid, number>;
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

export type CmComTextReplacementRegExpParts = {
  pattern: string;
  flags: string;
};
