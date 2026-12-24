import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateBase, translateEditorBase } from '#basis/locale';
import { Button } from '#shared/components';
import { Modal, ModalBody, ModalFooter, ModalHeader, makeToastKOMoodConfig } from '#shared/ui/modal';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditComExternalsClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { CmComFaceList, CmComJoinGroupList, CmComWithComListSearchFilterInput, useCmComAllWidList } from '$cm/ext';
import { Atom, atom, useAtomValue } from 'atomaric';
import { useMemo } from 'react';
import { toast } from 'sonner';
import { CmComWid, CmComWidRefGroupDict } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { itIt } from 'shared/utils';

let searchAtom: Atom<string>;
let otherRefGroupAtom: Atom<CmComWid | nil>;
let switchingRefComwsAtom: Atom<Set<CmComWid>>;

const switchComwRefsWithGuard = async (comw: CmComWid, withComw: CmComWid) => {
  const prev = switchingRefComwsAtom.get();
  if (prev.has(withComw)) return;

  switchingRefComwsAtom.set(new Set(prev).add(withComw));

  try {
    await cmEditComExternalsClientTsjrpcMethods.switchComwRefs({ comw, withComw });
  } catch {
    toast(translateBase(BaseLocaleKey.Error), makeToastKOMoodConfig());
  } finally {
    const current = switchingRefComwsAtom.get();
    const next = new Set(current);
    next.delete(withComw);
    switchingRefComwsAtom.set(next);
  }
};

const CmEditorComTabComRefsSearch = ({
  ccom,
  comRefList,
  allRefs,
  canCreate,
}: {
  ccom: EditableCom;
  comRefList: CmComWid[];
  allRefs: CmComWidRefGroupDict;
  canCreate: boolean;
}) => {
  const allComws = useCmComAllWidList();
  const switchingComws = useAtomValue(switchingRefComwsAtom);

  const comws = useMemo(() => {
    const excludedComws = new Set<CmComWid>([ccom.wid, ...comRefList]);
    return allComws.filter(comw => !excludedComws.has(comw));
  }, [allComws, ccom.wid, comRefList]);

  if (!canCreate) return null;

  return (
    <>
      <CmComWithComListSearchFilterInput
        termAtom={searchAtom}
        comws={comws}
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
                            isLoading={switchingComws.has(withCom.w)}
                            onClick={() => {
                              if (allRefs[withCom.w] != null) {
                                otherRefGroupAtom.set(withCom.w);
                                return;
                              }

                              return switchComwRefsWithGuard(ccom.wid, withCom.w);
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
  );
};

export const CmEditorComTabComRefs = ({ ccom }: { ccom: EditableCom }) => {
  searchAtom ??= atom('');
  otherRefGroupAtom ??= atom<CmComWid | nil>(null);
  switchingRefComwsAtom ??= atom<Set<CmComWid>>(new Set());

  const checkAccess = useCheckUserAccessRights();
  const canCreate = checkAccess(AccessRightRule.CmComLinks, CRUDOperation.C);
  const switchingComws = useAtomValue(switchingRefComwsAtom);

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
                isLoading={switchingComws.has(withComw)}
                onClick={async () => {
                  if (switchingComws.has(withComw)) return;

                  await switchComwRefsWithGuard(ccom.wid, withComw);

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
        children={(comRefList, allRefs) => (
          <CmEditorComTabComRefsSearch
            ccom={ccom}
            comRefList={comRefList}
            allRefs={allRefs}
            canCreate={canCreate}
          />
        )}
        comDescription={
          checkAccess(AccessRightRule.CmComLinks, CRUDOperation.D)
            ? withCom => {
                return (
                  <>
                    <TheIconButton
                      confirm={translateEditorBase(EditorLocaleKey.CmEditorRemoveReference)}
                      icon="Delete02"
                      className="text-xKO"
                      isLoading={switchingComws.has(withCom.w)}
                      onClick={() => switchComwRefsWithGuard(ccom.wid, withCom.w)}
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
