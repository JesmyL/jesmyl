import { ChordVisibleVariant } from '#shared/model/cm/Cm.model';
import { TheCmComOrder } from '$cm/ext';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { EditableComOrder } from '$cm+editor/shared/classes/EditableComOrder';
import { CmEditorComOrderToolsMakeAnchorPin } from './MakeAnchorPin';

export const CmEditorComOrderToolsMakeAnchorList = ({
  com,
  ord,
  onDone,
}: {
  com: EditableCom;
  ord: EditableComOrder;
  onDone: () => void;
}) => (
  <>
    {com.orders?.map((targetOrd, ordi) => {
      const isEnabled =
        targetOrd.wid !== ord.wid &&
        !targetOrd.isAnchor &&
        !targetOrd.isAnyInherited &&
        targetOrd.texti === ord.texti &&
        (targetOrd.me.sourceIndex ?? 0) < (ord.me.sourceIndex ?? 0);

      return (
        <TheCmComOrder
          key={targetOrd.wid}
          ord={targetOrd}
          ordi={ordi}
          com={com}
          chordVisibleVariant={ChordVisibleVariant.Maximal}
          showInvisibles
          asHeaderNode={({ node }) => (
            <div className="flex gap-3">
              {node}
              <CmEditorComOrderToolsMakeAnchorPin
                comw={com.wid}
                ordw={ord.wid}
                targetOrdw={targetOrd.wid}
                disabled={!isEnabled}
                onDone={onDone}
              />
            </div>
          )}
        />
      );
    })}
  </>
);
