import { CmComTextReplacementScope, Langi } from 'shared/api';
import { CmComRpPreviewArgs, CmComRpPreviewBlock } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmCom } from 'shared/const/cm/Com';
import {
  applyCmComTextReplacementRules,
  applyRpRulesToLines,
  CmComTextReplacementParsedRule,
  makeCmComTextReplacementContextRules,
  makeCmComRpPreviewSegments,
} from 'shared/utils/cm/com/textReplacement';
import { takeCmComRpAttributedErrors, takeCmComRpBlockErrors, takeCmComRpDisabledErrors } from '../rpValidation';

export const makeRpPreview = (com: CmCom, args: CmComRpPreviewArgs, langi?: Langi): CmComRpPreviewBlock[] => {
  const { rules, rulei, isTrack, tail } = args;
  const isPerRule = rulei != null;
  const scope = isTrack ? CmComTextReplacementScope.TrackSlides : CmComTextReplacementScope.SimpleText;
  const priorRules = makeCmComTextReplacementContextRules(isPerRule ? rules.slice(0, rulei) : [], scope, tail);
  const currentRule = rulei == null ? null : rules[rulei];
  const currentRules = currentRule ? makeCmComTextReplacementContextRules([currentRule], scope, tail, true, true) : [];

  return (com.orders ?? []).flatMap(ord => {
    if (!ord.isVisible || !ord.text) return [];

    const apply = (value: string, rules: CmComTextReplacementParsedRule[]) =>
      isTrack ? applyCmComTextReplacementRules(value, ord.wid, rules) : applyRpRulesToLines(value, ord.wid, rules);
    const text = ord.text;
    const before = isPerRule ? apply(text, priorRules) : text;
    const resultText = isPerRule ? apply(before, currentRules) : text;
    const attributed = isPerRule ? null : takeCmComRpAttributedErrors(text, ord.wid, rules, scope, tail, langi);
    const finalText = attributed ? attributed.text : resultText;
    const errors = attributed
      ? [
          ...attributed.errors,
          ...takeCmComRpDisabledErrors(text, ord.wid, rules, scope, tail, langi, attributed.errors),
        ]
      : takeCmComRpBlockErrors(resultText, langi).map(error => ({ error }));
    const segments = isPerRule
      ? makeCmComRpPreviewSegments(text, before, resultText)
      : makeCmComRpPreviewSegments(text, text, finalText);
    const header = ord.me.isInherit ? '' : ord.me.header({ isTexted: true });

    return [{ ordw: ord.wid, header, segments, errors }];
  });
};
