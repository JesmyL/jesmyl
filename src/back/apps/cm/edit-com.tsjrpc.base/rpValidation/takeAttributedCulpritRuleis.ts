import { CmComTextReplacementRule, CmComTextReplacementScope, Langi } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { takeCmComRpAttributedErrors } from './takeAttributedBlockErrors';

export const takeCmComRpAttributedCulpritRuleis = (com: CmCom, rules: CmComTextReplacementRule[], langi?: Langi) => {
  const audio = com.audio ?? [];
  const contexts = [
    { scope: CmComTextReplacementScope.SimpleText, tail: null },
    ...(audio.length ? audio : [null]).map(tail => ({ scope: CmComTextReplacementScope.TrackSlides, tail })),
  ];
  const culpritRuleis = new Set<number>();

  (com.orders ?? []).forEach(ord => {
    if (!ord.text) return;

    contexts.forEach(({ scope, tail }) =>
      takeCmComRpAttributedErrors(ord.text, ord.wid, rules, scope, tail, langi).errors.forEach(({ rulei }) => {
        if (rulei != null) culpritRuleis.add(rulei);
      }),
    );
  });

  return culpritRuleis;
};
