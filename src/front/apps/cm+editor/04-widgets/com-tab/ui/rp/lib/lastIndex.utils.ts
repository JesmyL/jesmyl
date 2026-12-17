import { CmComTextReplacementRule } from 'shared/api';
import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { splitCmComTextReplacementRegExp } from 'shared/utils/cm/com/textReplacement';

export const checkCmEditorComTabRpRuleIsSticky = (rule: CmComTextReplacementRule) =>
  splitCmComTextReplacementRegExp(rule[0]).flags.includes('y');

export const takeCmEditorComTabRpBlockBaseLength = (segments: CmComRpPreviewSegment[]) =>
  segments.reduce(
    (length, segment) => (segment.kind === CmComRpPreviewSegmentKind.Added ? length : length + segment.text.length),
    0,
  );

export const takeCmEditorComTabRpLastIndexInput = (value: string): number | nil => {
  if (!/^\d+$/.test(value)) return null;

  const lastIndex = Number(value);

  return Number.isSafeInteger(lastIndex) ? lastIndex : null;
};
