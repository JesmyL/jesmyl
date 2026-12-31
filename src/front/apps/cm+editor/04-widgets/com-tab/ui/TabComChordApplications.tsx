import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { translateEditorBase } from '#basis/locale';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { cmComChordsErrorDict } from 'shared/model/cm/chords';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { ChordVisibleVariant } from '#shared/model/cm/Cm.model';
import { makeToastKOMoodConfig } from '#shared/ui/modal';
import { StyledLoadingSpinner } from '#shared/ui/the-icon/IconLoading';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import {
  CmEditorComOrderApplikaturaButton,
  isCmEditorComOrderApplikaturaLinkWithoutOwnAps,
  isCmEditorComOrderApplikaturaOwnApsIdenticalToForeign,
  makeCmEditorComOrderApplikaturaLinkWithoutOwnApsToast,
} from '$cm+editor/features/com-order-applikatura';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditComOrderClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { cmEditorHiddenBlockClassName } from '$cm+editor/shared/lib/consts';
import { cmEditorShowHiddenBlocksAtom } from '$cm+editor/shared/state/atoms';
import { CmComOrderLine, TheCmCom, TheCmComOrder, useCmComPinchFontSize } from '$cm/ext';
import { useAtomValue } from 'atomaric';
import React, { useEffect } from 'react';
import { makeRegExp } from 'regexpert';
import { CmComWid } from 'shared/api';
import { toast } from 'sonner';
import { useCmEditorComTabUpdateLinePositions } from '../lib/useUpdateChordLinePositions';
import { CmEditorComTabChordApplicationsStyledContent } from '../style/CmEditorTabComChordApplicationsStyledContent.styled';

const toastedChordsErrorComwSet = new Set<CmComWid>();

export const CmEditorComTabChordApplications = ({ ccom }: { ccom: EditableCom }) => {
  const { updateLinePositions, linesOnUpdateSet, ordLinePositionsOnSend } = useCmEditorComTabUpdateLinePositions();
  const checkAccess = useCheckUserAccessRights();
  const { fontSize, ref } = useCmComPinchFontSize();
  const isAdmin = checkAccess(AccessRightRule.CmComApplicatura, CRUDOperation.U);
  const isShowHiddenBlocks = useAtomValue(cmEditorShowHiddenBlocksAtom);

  useEffect(() => {
    if (!isAdmin) return;

    const message = cmComChordsErrorDict[ccom.wid];

    if (!message || toastedChordsErrorComwSet.has(ccom.wid)) return;

    toast(message, makeToastKOMoodConfig());
    toastedChordsErrorComwSet.add(ccom.wid);
  }, [ccom.wid, isAdmin]);

  if (!isAdmin)
    return (
      <TheCmCom
        comw={ccom.wid}
        chordVisibleVariant={ChordVisibleVariant.Maximal}
        isMiniAnchor={false}
        listRef={ref}
        fontSize={fontSize}
        showInvisibles={isShowHiddenBlocks}
        hiddenClassName={cmEditorHiddenBlockClassName}
      />
    );

  return (
    <CmEditorComTabChordApplicationsStyledContent
      id="chord-application-redactor"
      ref={ref}
      style={{ fontSize }}
    >
      {ccom.orders?.map((ord, ordi) => {
        if (!isShowHiddenBlocks && !ord.isVisible) return;

        const isOwnApsRepeatsForeign = isCmEditorComOrderApplikaturaOwnApsIdenticalToForeign(ord);
        const isLinkWithoutOwnAps = isCmEditorComOrderApplikaturaLinkWithoutOwnAps(ord);

        return (
          <React.Fragment key={ordi}>
            <TheCmComOrder
              ord={ord}
              ordi={ordi}
              chordVisibleVariant={ChordVisibleVariant.Maximal}
              com={ccom}
              showInvisibles={isShowHiddenBlocks}
              hiddenClassName={cmEditorHiddenBlockClassName}
              specialClassId={isOwnApsRepeatsForeign ? 'relative border-2 border-xKO' : undefined}
              asHeaderNode={({ node }) => (
                <div className={isOwnApsRepeatsForeign ? 'flex gap-2 pr-8' : 'flex gap-2'}>
                  {node}
                  {isAdmin && (
                    <CmEditorComOrderApplikaturaButton
                      comw={ccom.wid}
                      ord={ord}
                    />
                  )}
                  {!linesOnUpdateSet[ord.wid]?.size || <StyledLoadingSpinner icon="Loading03" />}
                  {isOwnApsRepeatsForeign && (
                    <TheIconButton
                      icon="MessageQuestion"
                      className="absolute right-0 top-0"
                      onClick={() =>
                        toast(
                          translateEditorBase(EditorLocaleKey.CmEditorOwnApplikaturaRepeatsOriginal),
                          makeToastKOMoodConfig(),
                        )
                      }
                    />
                  )}
                </div>
              )}
              asLineNode={props => {
                const { com, line, linei } = props;
                const lineOnLoad = ordLinePositionsOnSend[`${ord.wid}/${linei}`];
                const linePositions = lineOnLoad ?? ord.positions?.[linei] ?? [];

                const { cutLine, diffCount } = ord.makeCutChordPositions(linePositions, line, linei);

                return (
                  <div className={isLinkWithoutOwnAps ? 'opacity-50' : undefined}>
                    <div
                      className={`binder pointer${linePositions?.includes(-1) ? ' active' : ''}`}
                      com-letter-chorded="pre"
                      onClick={() => {
                        if (makeCmEditorComOrderApplikaturaLinkWithoutOwnApsToast(ord)) return;

                        updateLinePositions(ord, linei, -1);
                      }}
                    />
                    <CmComOrderLine
                      key={linei}
                      {...props}
                      chordedOrd
                      ord={ord}
                      positions={linePositions}
                      com={com}
                      ordi={ordi}
                      isJoinLetters={false}
                      onClick={async event => {
                        const letteriStr = (event.nativeEvent.composedPath() as (HTMLSpanElement | nil)[])
                          .find(span => span?.hasAttribute('com-letter-index'))
                          ?.getAttribute('com-letter-index');

                        if (letteriStr != null) {
                          if (makeCmEditorComOrderApplikaturaLinkWithoutOwnApsToast(ord)) return;

                          updateLinePositions(ord, linei, +letteriStr);
                        }
                      }}
                    />
                    <div
                      className={'binder pointer' + (linePositions?.includes(-2) ? ' active' : '')}
                      com-letter-chorded="post"
                      onClick={() => {
                        if (makeCmEditorComOrderApplikaturaLinkWithoutOwnApsToast(ord)) return;

                        updateLinePositions(ord, linei, -2);
                      }}
                    />
                    {!diffCount ||
                      (cutLine ? (
                        <span
                          className={`ml-2 pointer text-xKO ${lineOnLoad ? ' disabled pointers-none' : ''}`}
                          onClick={() =>
                            cmEditComOrderClientTsjrpcMethods.setPositionsLine({
                              comw: com.wid,
                              ordw: ord.wid,
                              linei,
                              line: cutLine,
                              lineChangesText: line,
                            })
                          }
                        >
                          {-diffCount}
                        </span>
                      ) : (
                        <span className="ml-2">{diffCount}</span>
                      ))}
                  </div>
                );
              }}
            />
            {(ord.positions?.length ?? 0) > ord.text.split(makeRegExp('/\n/')).length && (
              <TheIconButton
                icon="Cancel01"
                className="text-xKO"
                prefix={<div className="h-3 w-30 bg-xKO" />}
                onClick={() =>
                  cmEditComOrderClientTsjrpcMethods.trimOverPositions({
                    comw: ccom.wid,
                    ordw: ord.wid,
                  })
                }
              />
            )}
          </React.Fragment>
        );
      })}
    </CmEditorComTabChordApplicationsStyledContent>
  );
};
