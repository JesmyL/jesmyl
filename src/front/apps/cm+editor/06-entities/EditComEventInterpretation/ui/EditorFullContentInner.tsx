import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateEditorBase } from '#basis/locale';
import { Button } from '#shared/components';
import { ChordVisibleVariant } from '#shared/model/cm/Cm.model';
import { BottomPopup } from '#shared/ui/popup/bottom-popup/BottomPopup';
import {
  CmEditorComOrderToolsChangeTonType,
  CmEditorComOrderToolsModulation,
  CmEditorComOrderToolsOrderVisibility,
} from '$cm+editor/entities/com-order-tools';
import { CmEditorComEditBemoled } from '$cm+editor/features/ComEditBemoled';
import { CmEditorComEditBpm } from '$cm+editor/features/ComEditBpm';
import { CmEditorComEditTransposition } from '$cm+editor/features/ComEditTransposition';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { EditableComOrder } from '$cm+editor/shared/classes/EditableComOrder';
import { cmEditComExternalsClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { cmComIsChordHardLevelAtom } from '$cm/entities/index';
import { TheCmComOrder, useCmCom } from '$cm/ext';
import { indexIDB } from '$index/shared/state';
import { useAtomValue } from 'atomaric';
import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { CmComOrderWid, CmComWid, CmComWidDef, ScheduleWidgetWid } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

export const CmEditorEditComEventInterpretationFullContentInner = ({
  comw,
  schw,
  linkNode,
}: {
  comw: CmComWid;
  schw: ScheduleWidgetWid;
  linkNode: React.ReactNode;
}) => {
  const com = useCmCom(comw ?? CmComWidDef, schw);
  const schedule = useLiveQuery(() => indexIDB.db.schs.get(schw), [schw]);
  const checkAccess = useCheckUserAccessRights();
  const canFixIntp = checkAccess(AccessRightRule.CmComInterpretation, CRUDOperation.U);
  const [editOrdw, setEditOrdw] = useState<CmComOrderWid | nil>(null);
  const onEditClose = () => setEditOrdw(null);
  const ordOnEditi = (editOrdw && com?.orders?.findIndex(o => o.wid === editOrdw)) ?? -1;
  const ordOnEdit = com?.orders?.[ordOnEditi];
  const isHardChords = useAtomValue(cmComIsChordHardLevelAtom);

  const editCom = com && new EditableCom(com.top, com.fix, com.intp, isHardChords);
  const editOrd = editCom && ordOnEdit && new EditableComOrder(ordOnEdit.me, editCom);

  return (
    <>
      <div className="my-3 max-w-[calc(100vw-80px)]">
        {translateEditorBase(EditorLocaleKey.CmEditorInterpretationEdit)}
        <span className="text-x7"> {schedule?.title}</span>
      </div>
      {linkNode}

      {canFixIntp && com && (
        <>
          <CmEditorComEditBpm
            def={com.beatsPerMinute}
            onChange={bpm => cmEditComExternalsClientTsjrpcMethods.bpmIntp({ comw: com.wid, bpm, schw })}
            onRemove={() => cmEditComExternalsClientTsjrpcMethods.bpmIntp({ comw: com.wid, bpm: null, schw })}
            isRemovable={com.intp?.bpm != null}
          />

          <CmEditorComEditTransposition
            icom={com.top}
            onChange={ton => cmEditComExternalsClientTsjrpcMethods.tonIntp({ comw: com.wid, ton, schw })}
          />

          <CmEditorComEditBemoled
            value={com.isBemoled}
            onChange={val => cmEditComExternalsClientTsjrpcMethods.bemoleIntp({ schw, comw: com.wid, val })}
          />

          {com.orders?.map((ord, ordi) => {
            return (
              <div
                key={ord.wid}
                className={ord.isVisible ? '' : 'opacity-70'}
              >
                <TheCmComOrder
                  ord={ord}
                  ordi={ordi}
                  com={com}
                  chordVisibleVariant={ChordVisibleVariant.Maximal}
                  showInvisibles
                  asHeaderNode={({ node, ord }) => (
                    <div className="flex gap-3">
                      {node}
                      <Button
                        icon="Edit03"
                        onClick={() => setEditOrdw(ord.wid)}
                      />
                    </div>
                  )}
                />
              </div>
            );
          })}

          {!editOrd || (
            <BottomPopup onClose={onEditClose}>
              <CmEditorComOrderToolsOrderVisibility
                ord={editOrd}
                onClose={onEditClose}
                onEdit={() =>
                  cmEditComExternalsClientTsjrpcMethods.ordVisIntp({
                    comw,
                    ordw: ordOnEdit.wid,
                    schw,
                  })
                }
              />

              <CmEditorComOrderToolsModulation
                com={editCom}
                ord={editOrd}
                ordi={ordOnEditi}
                onEdit={md =>
                  cmEditComExternalsClientTsjrpcMethods.ordMudlIntp({
                    comw,
                    ordw: ordOnEdit.wid,
                    schw,
                    md,
                  })
                }
              />

              <CmEditorComOrderToolsChangeTonType
                com={editCom}
                ord={editOrd}
                onEdit={() =>
                  cmEditComExternalsClientTsjrpcMethods.ordMdSwitchIntp({
                    comw,
                    ordw: ordOnEdit.wid,
                    schw,
                  })
                }
              />
            </BottomPopup>
          )}
        </>
      )}
    </>
  );
};
