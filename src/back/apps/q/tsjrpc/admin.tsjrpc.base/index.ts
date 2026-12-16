import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { backLocaleError } from 'back/locales/back';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { throwIfNoUserAccessRight } from 'back/complect/throwIfNoUserAccessRight';
import { takeUserLoginsByIds, takeUserTiny } from 'back/apps/index/tinies/userTiny';
import { ServerTSJRPCTool, TsjrpcBaseServer } from 'back/tsjrpc.base.server';
import { takeLogginedAuthOrThrow } from 'back/utils';
import { UserId } from 'shared/api';
import { QuestionerAdminTsjrpcModel } from 'shared/api/tsjrpc/q/admin.tsjrpc.model';
import { questionerTextIncludeSymbols } from 'shared/const/q/textIncludeSymbols';
import { questionerTypeDefaultIfConditionOperatorDict } from 'shared/const/q/typeDefaultIfConditionOperator';
import {
  QuestionerAnswerId,
  QuestionerBlank,
  QuestionerBlankRole,
  QuestionerBlankSelector,
  QuestionerTemplate,
  QuestionerTemplateId,
  QuestionerTemplateSelector,
  QuestionerType,
} from 'shared/model/q';
import { takeKeyId, withInsertedBeforei } from 'shared/utils';
import { objectKeys } from 'shared/utils/object.utils';
import { questionerBlanksStore } from '../../db-stores';
import { questionerAdminServerTsjrpcShare } from '../admin.tsjrpc.share';
import { questionerTSJRPCAddBlankTemplate } from './lib/addBlankTemplate';
import { questionerTSJRPCCreateBlank } from './lib/createBlank';
import { questionerTSJRPCFixTextIncludeTemplateTextValue } from './lib/fixTextIncludeTemplateTextValue';

export const questionerAdminServerTsjrpcBase =
  new (class QuestionerAdmin extends TsjrpcBaseServer<QuestionerAdminTsjrpcModel> {
    constructor() {
      super({
        scope: 'QuestionerAdmin',
        methods: {
          createBlank: questionerTSJRPCCreateBlank,
          addBlankTemplate: questionerTSJRPCAddBlankTemplate,

          requestFreshes: async ({ lastModfiedAt }, { client, auth }) => {
            lastModfiedAt = Math.trunc(lastModfiedAt);

            if (auth?.login == null) return;
            const authUser = await takeUserTiny({ l: auth.login });
            const { items, maxMod } = await questionerBlanksStore.getFreshItems(lastModfiedAt, item =>
              adminRoles.has(item.team[authUser.id]?.r),
            );

            if (items.length) questionerAdminServerTsjrpcShare.updateBlanks({ blanks: items, maxMod }, client);
          },

          getAdminBlank: async ({ blankw }, { auth }) => {
            if (await throwIfNoUserAccessRight(auth, AccessRightRule.QEditor, CRUDOperation.U)) throw '';
            const blank = await questionerBlanksStore.getItem(blankw);

            return { value: blank ? { ...blank, w: blankw } : null };
          },

          changeBlankTitle: updateBlank((blank, { value }) => (blank.title = value)),
          changeBlankDescription: updateBlank((blank, { value }) => (blank.dsc = value)),
          switchBlankIsAnonymous: updateBlank(blank => (blank.anon = blank.anon ? undefined : 1)),

          changeTemplatePosition: updateBlank((blank, { templateId }) => {
            const templateKeys: QuestionerTemplateId[] = Array.from(
              new Set([...blank.ord, ...objectKeys(blank.tmp).map(Number)]),
            );
            const index = templateKeys.indexOf(+templateId);
            blank.ord = withInsertedBeforei(templateKeys, index - 1, index);
          }),

          changeTemplateTitle: updateTemplate((template, { value }) => (template.title = value)),
          changeTemplateDescription: updateTemplate((template, { value }) => (template.dsc = value)),
          changeTemplateRequiredSign: updateTemplate((template, { value }) => (template.req = value ? 1 : undefined)),
          switchTemplateHiddenSign: updateTemplate(template => (template.hidden = template.hidden ? undefined : 1)),
          changeTemplateRandomSortSign: updateTemplate((template, { value }) => {
            if (template.type === QuestionerType.Check || template.type === QuestionerType.Radio) {
              template.rSort = value ? 1 : undefined;
            }
          }),
          changeTemplateAboveText: updateTemplate((template, { text }) => {
            if (template.type === QuestionerType.Sorter) template.above = text || undefined;
          }),
          changeTemplateBelowText: updateTemplate((template, { text }) => {
            if (template.type === QuestionerType.Sorter) template.below = text || undefined;
          }),
          switchTemplateNoCorrectsSign: updateTemplate(template => {
            if (template.type === QuestionerType.Sorter) {
              template.noCorrect = template.noCorrect ? undefined : 1;
              template.needSelect = undefined;
            }
          }),
          switchTemplateNeedSelectSign: updateTemplate(template => {
            if (template.type === QuestionerType.Sorter) {
              template.needSelect = template.needSelect ? undefined : 1;

              if (!template.needSelect) {
                const answerIds = objectKeys(template.variants).map(Number);
                if (template.correct?.length !== answerIds.length) {
                  template.correct = Array.from(new Set([...(template.correct ?? []), ...answerIds]));
                }
              }
            }
          }),
          changeTemplateMinSign: updateTemplate((template, { value }) => {
            if (template.type === QuestionerType.Check) {
              template.min = value > 1 ? value : undefined;
              if (template.max! < template.min!) template.min = template.max;
            }
          }),
          changeTemplateMaxSign: updateTemplate((template, { value }) => {
            if (template.type === QuestionerType.Check) {
              template.max = value > 0 ? value : undefined;
              if (template.max! < template.min!) template.max = template.min;
            }
          }),

          changeTemplateAnswerVariantTitle: updateTemplate((template, { value, answerId }) => {
            if ('variants' in template && template.variants[answerId]) {
              template.variants[answerId].title = value;
            }
          }),

          addTemplateAnswerVariant: updateTemplate(template => {
            if (
              template.type === QuestionerType.Check ||
              template.type === QuestionerType.Radio ||
              template.type === QuestionerType.Sorter
            ) {
              template.variants ??= {};
              const answerId = takeKeyId(template.variants, QuestionerAnswerId.min);
              template.variants[answerId] = { title: '' };

              if (template.type === QuestionerType.Sorter) template.correct?.push(answerId);
            }
          }),

          changeTemplateCorrectAnswerSign: updateTemplate((template, { answerId }) => {
            if (template.type === QuestionerType.Check || template.type === QuestionerType.Sorter) {
              template.correct = template.correct?.includes(answerId)
                ? template.correct.filter(id => id !== answerId)
                : (template.correct?.concat(answerId) ?? [answerId]);

              return;
            }

            if (template.type === QuestionerType.Radio) {
              template.correct = template.correct === answerId ? undefined : answerId;

              return;
            }
          }),

          changeTemplateCorrectAnswerIndex: updateTemplate((template, { answerId }) => {
            if (template.type === QuestionerType.Sorter) {
              template.correct ??= objectKeys(template.variants).map(Number);
              const answeri = template.correct.indexOf(+answerId);
              template.correct = withInsertedBeforei(template.correct, answeri - 1, answeri);

              return;
            }
          }),

          switchTemplateReplacementTextValue: updateTemplate((template, { textValue, textCode }) => {
            if (template.type === QuestionerType.TextInclude) {
              template.correct ??= {};
              template.correct[textCode] = textValue || '';
            }
          }),
          switchTemplateTextValue: updateTemplate((template, { text }) => {
            if (template.type === QuestionerType.TextInclude) {
              questionerTSJRPCFixTextIncludeTemplateTextValue(text, template);
            }
          }),

          addTemplateTextValue: updateTemplate(template => {
            if (template.type === QuestionerType.TextInclude) {
              template.addTexts ??= [];
              template.addTexts.push('');
            }
          }),

          changeTemplateTextValue: updateTemplate((template, { text, texti }) => {
            if (template.type === QuestionerType.TextInclude) {
              template.addTexts ??= [];
              template.addTexts[texti] = text;
            }
          }),

          switchTemplateSymbolExistance: updateTemplate((template, { symbol }) => {
            if (template.type === QuestionerType.TextInclude) {
              const allSymbolsSet = new Set((template.symbols || questionerTextIncludeSymbols).split(''));

              if (allSymbolsSet.has(symbol)) {
                if (template.text.includes(symbol)) {
                  throw backLocaleError(BackLocaleKey.QSymbolAlreadyUsed);
                }
                allSymbolsSet.delete(symbol);
              } else allSymbolsSet.add(symbol);

              template.symbols = Array.from(allSymbolsSet).sort().join('');

              if (!template.symbols || template.symbols === questionerTextIncludeSymbols) {
                delete template.symbols;
              }

              questionerTSJRPCFixTextIncludeTemplateTextValue(template.text, template);
            }
          }),
          setTemplateConditionOperator: updateTemplate((template, { operator, nexti }) => {
            template.if ??= { next: [] };
            if (nexti != null) {
              template.if.next[nexti].t = operator || undefined;
              return;
            }

            template.if.t = operator || undefined;
          }),
          addTemplateConditionNext: updateTemplate(template => {
            template.if ??= { next: [] };
            template.if.next.push({ next: [] });
          }),
          addTemplateConditionNextNext: updateTemplate((template, { nexti, templateId }, blank) => {
            const ids = objectKeys(blank.tmp);
            const tmpId = +ids[0] === +templateId ? ids[1] : ids[0];

            if (tmpId == null) return;

            template.if ??= { next: [] };
            template.if.next[nexti].next.push({ tmpId: +tmpId });
          }),
          removeTemplateCondition: updateTemplate((template, { nexti, nextNexti }) => {
            if (template.if == null) return;

            if (nextNexti != null) {
              template.if.next[nexti].next.splice(nextNexti, 1);
              if (!template.if.next[nexti].next.length) template.if.next.splice(nexti, 1);
            } else template.if.next.splice(nexti, 1);

            if (!template.if.next.length) delete template.if;
          }),
          setTemplateConditionNextTemplateId: updateTemplate((template, { nexti, conditionTemplateId, nextNexti }) => {
            if (template.if == null) return;
            template.if.next[nexti].next[nextNexti] = { tmpId: conditionTemplateId };
          }),
          setTemplateConditionNextValue: updateTemplate((template, { nexti, nextNexti, match }, blank) => {
            if (template.if == null) return;
            const nextTemplateCondition = template.if.next[nexti].next[nextNexti];
            const nextTemplate = blank.tmp[nextTemplateCondition.tmpId];
            if (nextTemplate == null) return;
            const operator =
              nextTemplateCondition.op ?? questionerTypeDefaultIfConditionOperatorDict[nextTemplate.type];
            const value = match[nextTemplate.type]?.[operator as never];

            if (value === undefined) return;
            nextTemplateCondition.val = value;
          }),
          setTemplateConditionNextOperator: updateTemplate((template, { nexti, nextNexti, match }, blank) => {
            if (template.if == null) return;
            const nextTemplateCondition = template.if.next[nexti].next[nextNexti];
            const nextTemplate = blank.tmp[nextTemplateCondition.tmpId];
            if (nextTemplate == null) return;
            const operator = match[nextTemplate.type];
            if (operator === undefined) return;
            nextTemplateCondition.op = operator;
          }),
        },
      });
    }
  })();

const adminRoles = new Set<QuestionerBlankRole | nil>([QuestionerBlankRole.Owner, QuestionerBlankRole.Admin]);

function updateBlank<Args extends QuestionerBlankSelector>(
  updater: (blank: OmitOwn<QuestionerBlank, 'w'>, args: Args) => void,
): (args: Args, tool: ServerTSJRPCTool) => void {
  return async (args, tool) => {
    const auth = takeLogginedAuthOrThrow(tool.auth);
    if (await throwIfNoUserAccessRight(auth.login, AccessRightRule.QEditor, CRUDOperation.U)) throw '';

    const authUser = await takeUserTiny({ l: auth.login });
    const blank = await questionerBlanksStore.getItem(args.blankw);

    if (!blank) throw backLocaleError(BackLocaleKey.QBlankNotFound);
    if (!adminRoles.has(blank.team[authUser.id]?.r))
      throw backLocaleError(BackLocaleKey.NoAccessWithNumber, { n: 63412393 });

    updater(blank, args);
    blank.m = Date.now();

    const maxMod = await questionerBlanksStore.saveItem(args.blankw, blank);

    if (maxMod != null)
      questionerAdminServerTsjrpcShare.updateBlanks(
        { blanks: [blank], maxMod },
        { logins: await takeUserLoginsByIds(objectKeys(blank.team).map(key => +key as UserId)) },
      );
  };
}

function updateTemplate<Args extends QuestionerTemplateSelector>(
  updater: (template: QuestionerTemplate, args: Args, blank: OmitOwn<QuestionerBlank, 'w'>) => void,
): (args: Args, tool: ServerTSJRPCTool) => void {
  return updateBlank((blank, args) => {
    const template = blank.tmp[args.templateId];
    if (template == null)
      throw backLocaleError(BackLocaleKey.QTemplateNotFound, { t: args.templateId, n: blank.title });

    updater(template, args, blank);
  });
}
