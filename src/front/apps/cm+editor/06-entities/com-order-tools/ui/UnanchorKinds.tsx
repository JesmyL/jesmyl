import { translateDynamic } from '#basis/locale';
import { IconCheckbox } from '#shared/ui/the-icon/IconCheckbox';
import { cmEditComOrderClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { comBlockKinds } from 'shared/values/cm/block-kinds/BlockKind';
import { CmEditorComOrderToolsProps } from '../model';

export const CmEditorComOrderToolsUnanchorKinds = ({
  com,
  ord,
  ordi,
  onDone,
}: Omit<CmEditorComOrderToolsProps, 'onClose' | 'setClickBetweenOrds'> & { onDone: () => void }) => {
  const target = ord.me.targetOrd;
  if (target == null) return null;

  const td = translateDynamic(com.langi);
  const checkedKind = ord.kind ?? target.kind;
  const isChordedTarget = target.texti == null;

  return (
    <>
      {comBlockKinds.kinds.map(kindBlock => {
        if ((ordi === 0 || ord.me.isTarget) && kindBlock.isInherit) return null;
        if (isChordedTarget ? kindBlock.isBlockForTextableOnly : kindBlock.isBlockForChordedOnly) return null;

        const kindTitle = td(it => it[DynLocaleKey.CmComKind][kindBlock.key]);

        return (
          <IconCheckbox
            key={kindBlock.key}
            checked={kindBlock.key === checkedKind}
            className="mt-2"
            onChange={onDone}
            postfix={kindTitle}
            onClick={() =>
              cmEditComOrderClientTsjrpcMethods.unsetAnchor({ ordw: ord.wid, comw: com.wid, kind: kindBlock.key })
            }
          />
        );
      })}
    </>
  );
};
