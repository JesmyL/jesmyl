import { CmAudioTail } from 'shared/api';

export type CmEditorComTabRpOption = {
  tail: CmAudioTail | nil;
};

export type CmEditorComTabRpLine = {
  isTrack: boolean;
  tail: CmAudioTail | nil;
};

export type CmEditorComTabRpLinesUnion = {
  hasSimple: boolean;
  tails: CmAudioTail[];
};

export type CmEditorComTabRpRuleDisplayView = {
  regExp: string;
  replaceTo: string;
};
