import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { makeCmEditorComTabRpScopeTitle } from './scopeTitle';

export const makeCmEditorComTabRpOptionsTitle = (options: CmComTextReplacementOptions | string) => {
  if (typeof options === 'string') return options;

  return (
    makeCmEditorComTabRpScopeTitle(options.scope) +
    (!options.tails.length ? '' : ` · ${options.tails.length}`) +
    (!options.orderWids.size ? '' : ` · ${options.orderWids.size}`)
  );
};
