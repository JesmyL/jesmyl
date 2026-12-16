import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { translateEditorBase } from '#basis/locale';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { CmEditorChordBlockRedactor } from '$cm+editor/entities/chord';
import { CmEditorComOrderAddTextableBlockAnchorTitles } from '$cm+editor/features/com-order';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { cmEditorComChordEditsHistoryAtom } from '$cm+editor/shared/state/atoms';
import { cmComIsChordHardLevelAtom } from '$cm/entities/index';
import { useAtomValue } from 'atomaric';
import React from 'react';
import { makeRegExp } from 'regexpert';
import { arrayByLength } from 'shared/utils/object.utils';
import { CmEditorComTabChordHardLevelSelector } from '../sub-ui/ChordHardLevelSelector';
import {
  CmEditorComTabTextBlockPrevValueButton,
  CmEditorComTabTextBlockPrevValueUpdateModal,
} from '../sub-ui/TextBlockPrevValueHistory';

export const CmEditorComTabChordsBlocks = ({ ccom }: { ccom: EditableCom }) => {
  const checkAccess = useCheckUserAccessRights();
  const isDisabled = !checkAccess(AccessRightRule.CmComChords, CRUDOperation.U);
  const isHardChords = useAtomValue(cmComIsChordHardLevelAtom);
  const textList = isHardChords ? ccom.transposedHardChords() : ccom.transposedSimpleChords();

  const notEqLenInLineList = ccom.top.c1
    ? ccom.top.c1.length !== ccom.top.c.length
      ? arrayByLength(30, () => '!!!!!!')
      : ccom.top.c1.map((hardText, hardTexti) => {
          const resolved = hardText || ccom.top.c[hardTexti] || '';
          const textLines = ccom.top.c[hardTexti]?.split('\n');
          if (!textLines) return '';
          const hardLines = resolved.split('\n');

          const notEqi = hardLines.findIndex(
            (line, linei) => line.split(' ').length !== textLines[linei]?.split(' ').length,
          );

          if (notEqi < 0) return '';

          return `${notEqi + 1} <${isHardChords ? textLines[notEqi] : hardLines[notEqi]}>`;
        })
    : [];

  return (
    <React.Fragment key={isHardChords}>
      <div
        key={isHardChords}
        className="flex justify-between mt-2"
      >
        {checkAccess(AccessRightRule.CmComChords, CRUDOperation.C) && (
          <TheIconButton
            icon="PlusSignCircle"
            confirm={translateEditorBase(EditorLocaleKey.CmEditInsertBlockX, { x: 'b' })}
            onClick={() =>
              cmEditComClientTsjrpcMethods.insertChordBlock({
                value: '',
                comw: ccom.wid,
                insertToi: 0,
                isHard: isHardChords,
              })
            }
          />
        )}
        <CmEditorComTabChordHardLevelSelector />
      </div>
      {(textList?.length ? textList : ['']).map((text, texti) => {
        return (
          <div
            key={texti}
            className="my-3"
          >
            <div className="flex between">
              <CmEditorComOrderAddTextableBlockAnchorTitles
                chordi={texti}
                com={ccom}
              />

              <span className="flex gap-2">
                {checkAccess(AccessRightRule.CmComChords, CRUDOperation.U) && (
                  <CmEditorComTabTextBlockPrevValueButton
                    historyAtom={cmEditorComChordEditsHistoryAtom}
                    comw={ccom.wid}
                    texti={texti}
                  />
                )}
                {makeRegExp('/[A-H]b/').exec(text) && (
                  <LazyIcon
                    className="pointer"
                    icon="Grid"
                    onClick={() => ccom.replaceBemoles(texti)}
                  />
                )}
                {checkAccess(AccessRightRule.CmComChords, CRUDOperation.D) && (
                  <TheIconButton
                    icon="Cancel01"
                    confirm={translateEditorBase(EditorLocaleKey.DeleteX, { x: `\n\n${text}` })}
                    onClick={() =>
                      cmEditComClientTsjrpcMethods.removeChordBlock({
                        comw: ccom.wid,
                        value: text,
                        removei: texti,
                      })
                    }
                  />
                )}
              </span>
            </div>
            <CmEditorChordBlockRedactor
              text={text}
              texti={texti}
              ccom={ccom}
              isDisabled={isDisabled}
              notEqLenInLine={notEqLenInLineList[texti]}
            />
            {checkAccess(AccessRightRule.CmComChords, CRUDOperation.C) && (
              <TheIconButton
                icon="PlusSignCircle"
                confirm={translateEditorBase(EditorLocaleKey.CmEditInsertBlockX, { x: 'h' })}
                onClick={() =>
                  cmEditComClientTsjrpcMethods.insertChordBlock({
                    value: '',
                    comw: ccom.wid,
                    insertToi: texti + 1,
                    isHard: isHardChords,
                  })
                }
              />
            )}
          </div>
        );
      })}

      <CmEditorComTabTextBlockPrevValueUpdateModal
        historyAtom={cmEditorComChordEditsHistoryAtom}
        comw={ccom.wid}
        onPaste={(value, texti) => ccom.changeChordsBlock(texti, value)}
        texts={ccom.chords}
      />
    </React.Fragment>
  );
};
