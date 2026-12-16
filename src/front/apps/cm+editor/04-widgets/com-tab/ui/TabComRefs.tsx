import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateEditorBase } from '#basis/locale';
import { Button } from '#shared/components';
import { Modal, ModalBody, ModalFooter, ModalHeader } from '#shared/ui/modal';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditComExternalsClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { CmComFaceList, CmComJoinGroupList, CmComWithComListSearchFilterInput } from '$cm/ext';
import { Atom, atom } from 'atomaric';
import { CmComWid } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { itIt } from 'shared/utils';

let searchAtom: Atom<string>;
let otherRefGroupAtom: Atom<CmComWid | nil>;

export const CmEditorComTabComRefs = ({ ccom }: { ccom: EditableCom }) => {
  searchAtom ??= atom('');
  otherRefGroupAtom ??= atom<CmComWid | nil>(null);

  const checkAccess = useCheckUserAccessRights();

  return (
    <>
      <Modal openAtom={otherRefGroupAtom}>
        {withComw => (
          <>
            <ModalHeader>{translateEditorBase(EditorLocaleKey.CmEditorOtherGroup)}</ModalHeader>
            <ModalBody>
              <div>{translateEditorBase(EditorLocaleKey.CmEditorComInOtherGroup)}</div>
              <CmComJoinGroupList comw={withComw} />
            </ModalBody>
            <ModalFooter>
              <Button
                className="text-xKO"
                onClick={async () => {
                  await cmEditComExternalsClientTsjrpcMethods.switchComwRefs({
                    comw: ccom.wid,
                    withComw,
                  });

                  otherRefGroupAtom.reset();
                }}
              >
                {translateEditorBase(EditorLocaleKey.CmEditorMoveOutGroup)}
              </Button>
            </ModalFooter>
          </>
        )}
      </Modal>

      <CmComJoinGroupList
        comw={ccom.wid}
        emptyNode={
          <div className="my-5 text-x7 w-full text-center">
            {translateEditorBase(EditorLocaleKey.CmEditorNoReferences)}
          </div>
        }
        children={(comRefList, allRefs) =>
          checkAccess(AccessRightRule.CmComLinks, CRUDOperation.C) && (
            <>
              <CmComWithComListSearchFilterInput
                termAtom={searchAtom}
                comws={comRefList.concat(ccom.wid)}
                children={({ inputNode, searchedComs, term }) => {
                  return (
                    <div className="flex flex-col gap-3 mt-15">
                      {inputNode}
                      <div className="w-full">
                        {term && (
                          <CmComFaceList
                            list={searchedComs.slice(0, 10)}
                            isPutCcomFaceOff={false}
                            importantOnClick={itIt}
                            comDescription={withCom => {
                              return (
                                <>
                                  <Button
                                    icon="PlusSignSquare"
                                    className={allRefs[withCom.w] != null ? '' : 'text-xOK'}
                                    onClick={() => {
                                      if (allRefs[withCom.w] != null) {
                                        otherRefGroupAtom.set(withCom.w);
                                        return;
                                      }

                                      cmEditComExternalsClientTsjrpcMethods.switchComwRefs({
                                        comw: ccom.wid,
                                        withComw: withCom.w,
                                      });
                                    }}
                                  />
                                </>
                              );
                            }}
                          />
                        )}
                      </div>
                    </div>
                  );
                }}
              />

              <hr className="my-5" />
            </>
          )
        }
        comDescription={
          checkAccess(AccessRightRule.CmComLinks, CRUDOperation.D)
            ? withCom => {
                return (
                  <>
                    <TheIconButton
                      confirm={translateEditorBase(EditorLocaleKey.CmEditorRemoveReference)}
                      icon="Delete02"
                      className="text-xKO"
                      onClick={() =>
                        cmEditComExternalsClientTsjrpcMethods.switchComwRefs({
                          comw: ccom.wid,
                          withComw: withCom.w,
                        })
                      }
                    />
                  </>
                );
              }
            : undefined
        }
      />
    </>
  );
};
