import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { constantsConfigFileStore } from 'back/apps/index/schedules/file-stores';
import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { backLocaleError } from 'back/locales/back';
import { translateBaseTexts } from 'back/locales/base';
import { ServerTSJRPCTool } from 'back/tsjrpc.base.server';
import { CmComWid, IExportableCom } from 'shared/api';
import { CmEditComTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com.tsjrpc.model';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { takeChordsBlockIncorrects } from 'shared/utils/cm/com/chordsBlockIncorrectMessage';
import { takeTextBlockIncorrects } from 'shared/utils/cm/com/takeTextBlockIncorrects';
import { textLinesLengthIncorrects } from 'shared/utils/cm/com/textLinesLengthIncorrects';
import { transformToClearText } from 'shared/utils/cm/com/transformToClearText';
import { textToNormalizedNewlines } from 'shared/utils/string.utils';
import { eePackFileStore } from '../file-stores';
import { modifyCom } from './lib/modifiers';
import { AccessRightRuleCheck } from './rightsCheck.model';

export const cmEditComServerTsjrpcTextableBlocks = {
  changeChordBlock: modifyCom(AccessRightRule.CmComChords, (com, { texti, value, isHard }) => {
    const normalizedValue = textToNormalizedNewlines(value);
    const { incorrectChords, complexChords } = takeChordsBlockIncorrects(normalizedValue, isHard);

    if (incorrectChords.length)
      throw backLocaleError(BackLocaleKey.CmChordBlockIncorrectChords, {
        c: incorrectChords.join(', '),
        n: incorrectChords.length,
      });
    if (complexChords.length)
      throw backLocaleError(BackLocaleKey.CmChordBlockComplexChords, {
        c: complexChords.join(', '),
        n: complexChords.length,
      });

    let prev;
    const next = trimChordBlock(normalizedValue);
    com.c ??= [];
    com.c1 = fillHardChords(com);

    if (isHard) {
      prev = com.c1[texti] || com.c[texti];
      com.c1[texti] = next;
    } else {
      prev = com.c[texti];
      if (!com.c1[texti]) com.c1[texti] = prev;
      com.c[texti] = next;
    }

    collapseIdenticalHardChords(com);

    return { description: backLocaleError(BackLocaleKey.CmChordBlockChanged), was: prev, new: next };
  }),
  changeTextBlock: modifyCom(
    AccessRightRule.CmComTexts,
    (com, { texti, value }) => {
      const normalizedValue = textToNormalizedNewlines(value);
      const incorrects = textLinesLengthIncorrects(
        normalizedValue,
        constantsConfigFileStore.getValue().maxAvailableComLineLength,
      );

      if (incorrects?.errors?.length) throw incorrects.errors[0].message;

      com.t ??= [];
      const prev = com.t[texti];
      const clearValue = transformToClearText(normalizedValue);

      com.t[texti] = clearValue;

      return { description: backLocaleError(BackLocaleKey.CmTextBlockChanged), was: prev, new: clearValue };
    },
    true,
  ),
  textCaps: modifyCom(
    AccessRightRule.CmComTexts,
    (com, { texts }, tool) => {
      const newTexts: string[] = [];
      const langi = tool.visitInfo?.langi;

      texts.forEach((newText, newTexti) => {
        const normalizedText = textToNormalizedNewlines(newText);
        const lenIncorrects = textLinesLengthIncorrects(
          normalizedText,
          constantsConfigFileStore.getValue().maxAvailableComLineLength,
        );

        if (lenIncorrects?.errors?.length) throw lenIncorrects.errors[0].message;

        const textIncorrects = takeTextBlockIncorrects(
          normalizedText,
          eePackFileStore.getValue(),
          '',
          (key, interpolation) => translateBaseTexts(langi, key, interpolation),
        );
        if (textIncorrects?.errors?.length) throw textIncorrects.errors[0].message;

        newTexts[newTexti] = transformToClearText(normalizedText);
      });

      com.t = newTexts;

      return backLocaleError(BackLocaleKey.CmTextBlocksChanged);
    },
    true,
  ),

  insertChordBlock: insertInTextableBlock('c', [AccessRightRule.CmComChords, CRUDOperation.C], ({ value }) => {
    return backLocaleError(BackLocaleKey.CmChordBlockInserted, { v: value ? `:\n\n${value}` : '' });
  }),
  insertTextBlock: insertInTextableBlock('t', [AccessRightRule.CmComTexts, CRUDOperation.C], ({ value }) => {
    return backLocaleError(BackLocaleKey.CmTextBlockInserted, { v: value ? `:\n\n${value}` : '' });
  }),

  removeChordBlock: removeTextableBlock('c', [AccessRightRule.CmComChords, CRUDOperation.D], ({ value }) => {
    return backLocaleError(BackLocaleKey.CmChordBlockRemoved, { v: value ? `:\n\n${value}` : '' });
  }),
  removeTextBlock: removeTextableBlock('t', [AccessRightRule.CmComTexts, CRUDOperation.D], ({ value }) => {
    return backLocaleError(BackLocaleKey.CmTextBlockRemoved, { v: value ? `:\n\n${value}` : '' });
  }),
} satisfies ServerTsjrpcSatisfy<CmEditComTsjrpcModel>;

function insertInTextableBlock<Props extends { value: string; comw: CmComWid; insertToi: number; isHard?: Bool }>(
  coln: 'c' | 't',
  rightsCheck: AccessRightRuleCheck,
  dsc: (props: Props, tool: ServerTSJRPCTool) => string,
) {
  return modifyCom<Props>(
    rightsCheck,
    (com, props, tool) => {
      const modify = (coln: 'c' | 'c1' | 't', value: string) => com[coln]?.splice(props.insertToi, 0, value);
      com.c1 = fillHardChords(com);

      if (coln === 'c') {
        modify('c1', props.isHard ? props.value : '');
        modify(coln, props.isHard ? '' : props.value);
      } else modify(coln, props.value);

      collapseIdenticalHardChords(com);

      com.o?.forEach(ord => {
        if (ord[coln] != null && ord[coln] >= props.insertToi) ord[coln]++;
      });

      return dsc(props, tool);
    },
    coln === 't',
  );
}

function removeTextableBlock<Props extends { comw: CmComWid; removei: number }>(
  coln: 'c' | 't',
  rightsCheck: AccessRightRuleCheck,
  dsc: (props: Props, tool: ServerTSJRPCTool) => string,
) {
  return modifyCom<Props>(
    rightsCheck,
    (com, props, tool) => {
      const modify = (coln: 'c' | 'c1' | 't') => com[coln]?.splice(props.removei, 1);
      com.c1 = fillHardChords(com);

      if (coln === 'c') {
        modify('c1');
        modify(coln);
      } else modify(coln);

      collapseIdenticalHardChords(com);

      com.o?.forEach(ord => {
        if (ord[coln] != null)
          if (ord[coln] > props.removei) ord[coln]--;
          else if (ord[coln] === props.removei) delete ord[coln];
      });

      com.o = com.o?.filter(ord => ord.a != null || ord.c != null || ord.t != null) ?? [];

      return dsc(props, tool);
    },
    coln === 't',
  );
}

const trimChordBlock = (text: string) =>
  text
    .split('\n')
    .map(line => line.trim())
    .join('\n')
    .trim();

// одинаковые блоки хранятся только в c; c1 хранит '' как метку «совпадает с c[i]»
const fillHardChords = (com: IExportableCom) => {
  if (!com.c1) return (com.c1 = com.c.map(() => ''));

  const hardChords = com.c1;

  if (hardChords.length !== com.c.length) {
    com.c.forEach((_, texti) => {
      if (hardChords[texti] == null) hardChords[texti] = '';
    });
    hardChords.forEach((text, texti) => (com.c[texti] ||= text));
  }

  return hardChords;
};

const collapseIdenticalHardChords = (com: IExportableCom) => {
  if (!com.c1) return;

  const hardChords = com.c1;

  hardChords.forEach((block, i) => {
    if (block && block === com.c[i]) hardChords[i] = '';
  });
  if (hardChords.every(block => !block)) com.c1 = null;
};
