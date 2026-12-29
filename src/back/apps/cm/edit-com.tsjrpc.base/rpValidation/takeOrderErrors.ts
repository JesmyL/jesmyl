import { CmAudioTail, CmComTextReplacementRule, CmComTextReplacementScope, Langi } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import {
  applyCmComTextReplacementRules,
  applyRpRulesToLines,
  makeCmComTextReplacementContextRules,
} from 'shared/utils/cm/com/textReplacement';
import { stringTemplater } from 'shared/utils/stringTemplater';
import { editorLocales } from './editorLocales';
import { takeCmComRpBlockErrors } from './takeBlockErrors';
import { takeCmComRpDisabledErrors } from './takeDisabledBlockErrors';

export const takeCmComRpOrderErrors = (com: CmCom, rules: CmComTextReplacementRule[], langi?: Langi): string[] => {
  const audio = com.audio ?? [];
  const contexts = [
    { scope: CmComTextReplacementScope.SimpleText, tail: null as CmAudioTail | nil },
    ...(audio.length ? audio : [null]).map(tail => ({ scope: CmComTextReplacementScope.TrackSlides, tail })),
  ];

  return (com.orders ?? []).flatMap((ord, ordi) => {
    if (!ord.text) return [];

    const errors = [
      ...new Set(
        contexts.flatMap(({ scope, tail }) => {
          const contextRules = makeCmComTextReplacementContextRules(rules, scope, tail);
          const text =
            scope === CmComTextReplacementScope.TrackSlides
              ? applyCmComTextReplacementRules(ord.text, ord.wid, contextRules)
              : applyRpRulesToLines(ord.text, ord.wid, contextRules);
          const disabled = takeCmComRpDisabledErrors(ord.text, ord.wid, rules, scope, tail, langi);

          return [...takeCmComRpBlockErrors(text, langi), ...disabled.map(({ error }) => error)];
        }),
      ),
    ];
    if (!errors.length) return [];

    const header = ord.me.isInherit ? '' : ord.me.header({ isTexted: true });
    const label =
      header || stringTemplater(String(editorLocales[langi ?? Langi.Ru][EditorLocaleKey.CmRpBlock]), { b: ordi + 1 });

    return errors.map(reason => `${label}: ${reason}`);
  });
};
