import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateEditorBase } from '#basis/locale';
import { ChordVisibleVariant } from '#shared/model/cm/Cm.model';
import { BottomPopup } from '#shared/ui/popup/bottom-popup/BottomPopup';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { TheButton } from '#shared/ui/TheButton';
import {
  CmEditorComOrderToolsProps,
  CmEditorComOrderToolsRedactorOrderTools,
} from '$cm+editor/entities/com-order-tools';
import { CmEditorComAddOrderRedactorAdditions } from '$cm+editor/features/com-add-order';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditComOrderClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { cmEditorHiddenBlockClassName } from '$cm+editor/shared/lib/consts';
import { cmEditorShowHiddenBlocksAtom } from '$cm+editor/shared/state/atoms';
import { CmComOrderOnClickBetweenData } from '$cm+editor/shared/model/Orders';
import { TheCmComOrder, useCmComPinchFontSize } from '$cm/ext';
import { useAtomValue } from 'atomaric';
import React, { useState } from 'react';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

export const CmEditorComTabComOrders = ({ ccom }: { ccom: EditableCom }) => {
  const [newBlockAdderPopupCom, setNewBlockAdderPopupCom] = useState<EditableCom | false>(false);
  const [toolProps, setToolProps] = useState<CmEditorComOrderToolsProps | false>(false);
  const [clickBetweenData, setClickBetweenOrds] = useState<CmComOrderOnClickBetweenData | null>(null);
  const checkAccess = useCheckUserAccessRights();
  const isCanCreate = checkAccess(AccessRightRule.CmComOrder, CRUDOperation.C);
  const isCanUpdate = checkAccess(AccessRightRule.CmComOrder, CRUDOperation.U);
  const { fontSize, ref } = useCmComPinchFontSize();
  const isShowHiddenBlocks = useAtomValue(cmEditorShowHiddenBlocksAtom);

  const zeroProps = {
    aboveLeadOrdw: null,
    ordAbove: null,
    ordBelow: ccom.orders?.[0] ?? null,
  };

  const cancelClickBetweenDataButtonNode = (
    <LazyIcon
      icon="Cancel01"
      className="pointer text-xKO"
      onClick={() => setClickBetweenOrds(null)}
    />
  );

  return (
    <div
      ref={ref}
      className="[--icon-color:var(--color--7)]"
      style={{ fontSize }}
    >
      {clickBetweenData && clickBetweenData.checkIsShowButton(zeroProps) && (
        <div className="flex gap-2 mt-5 center">
          <TheButton
            onClick={async () => {
              try {
                await clickBetweenData.onClick(zeroProps);
              } catch (_error) {
                //
              }
              setClickBetweenOrds(null);
            }}
          >
            {clickBetweenData.buttonTitle}
          </TheButton>
          {cancelClickBetweenDataButtonNode}
        </div>
      )}
      {ccom.orders?.map((ord, ordi, orda) => {
        if (!isShowHiddenBlocks && !ord.isVisible) return null;

        const editNode = isCanUpdate && !ord.me.isAnchorInherit && (
          <LazyIcon
            icon={ord.me.isAnchorInheritPlus ? 'InsertBottomImage' : ord.isAnchor ? 'Link02' : 'Edit02'}
            className="mx-2 mb-2 pointer align-middle"
            onClick={() => setToolProps({ com: ccom, onClose: setToolProps, ord, ordi, setClickBetweenOrds })}
          />
        );
        const isWithHead = ord.isWithHead();
        const betweenProps = {
          ordAbove: ord,
          aboveLeadOrdw: ord?.me.isAnchorInherit ? ord?.me.leadOrd?.wid : ord?.wid,
          ordBelow: orda[ordi + 1] ?? null,
        };

        return (
          <React.Fragment key={ordi}>
            <div className={ord.me.isAnchorInherit || ord.me.isAnchorInheritPlus ? 'text-x7 opacity-70' : ''}>
              <div className="mx-10 mt-2">
                {clickBetweenData || isWithHead ? null : ord.me.isAnchorInherit &&
                  ord.me.leadOrd &&
                  ord.me.anchorInheritIndex != null ? (
                  <TheIconButton
                    icon={ord.isVisible ? 'View' : 'ViewOffSlash'}
                    confirm={
                      <>
                        {translateEditorBase(EditorLocaleKey.CmEditorLinkPartVisibility, {
                          n: '' + (ord.me.anchorInheritIndex + 2),
                          h: ord.me.leadOrd.me.header(),
                          v: ord.me.leadOrd != null && ord.me.leadOrd.top._v?.[ord.me.anchorInheritIndex ?? 0] == null,
                        })}
                      </>
                    }
                    onClick={() =>
                      cmEditComOrderClientTsjrpcMethods.toggleAnchorInhVis({
                        comw: ord.com.wid,
                        ordw: ord.wid,
                      })
                    }
                  />
                ) : (
                  editNode
                )}
              </div>

              <TheCmComOrder
                ord={ord}
                ordi={ordi}
                com={ccom}
                showInvisibles={isShowHiddenBlocks}
                hiddenClassName={cmEditorHiddenBlockClassName}
                chordVisibleVariant={ChordVisibleVariant.Maximal}
                asHeaderNode={
                  clickBetweenData
                    ? undefined
                    : ({ node }) => (
                        <div className="flex">
                          {node}
                          {isWithHead && editNode}
                        </div>
                      )
                }
              />
            </div>
            {clickBetweenData && clickBetweenData.checkIsShowButton(betweenProps) && (
              <div className="flex gap-3 justify-center mt-5">
                <TheButton
                  onClick={async () => {
                    try {
                      await clickBetweenData.onClick(betweenProps);
                    } catch (_error) {
                      //
                    }
                    setClickBetweenOrds(null);
                  }}
                >
                  {clickBetweenData.buttonTitle}
                </TheButton>
                {cancelClickBetweenDataButtonNode}
              </div>
            )}
          </React.Fragment>
        );
      })}
      {isCanCreate && !clickBetweenData && (
        <div className="flex center m-5">
          <LazyIcon
            icon="PlusSignCircle"
            className="pointer mx-2"
            onClick={() => setNewBlockAdderPopupCom(ccom)}
          />
        </div>
      )}
      {isCanUpdate && toolProps && (
        <BottomPopup onClose={setToolProps}>
          <CmEditorComOrderToolsRedactorOrderTools {...toolProps} />
        </BottomPopup>
      )}

      {newBlockAdderPopupCom && (
        <BottomPopup onClose={setNewBlockAdderPopupCom}>
          <CmEditorComAddOrderRedactorAdditions
            com={newBlockAdderPopupCom}
            onClose={setNewBlockAdderPopupCom}
            setClickBetweenOrds={setClickBetweenOrds}
          />
        </BottomPopup>
      )}
    </div>
  );
};
