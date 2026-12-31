import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { useConnectionState } from '#basis/lib/useConnectionState';
import { translateEditorBase } from '#basis/locale';
import { Skeleton } from '#shared/components';
import { hookEffectPipe, setTimeoutPipe } from '#shared/lib/hookEffectPipe';
import { BottomPopup } from '#shared/ui/popup/bottom-popup/BottomPopup';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { CmEditorComToolComContext, CmEditorComToolList, useCmEditorComToolTop } from '$cm+editor/entities/com-tool';
import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { useEditableCcom } from '$cm+editor/shared/lib/useEditableCom';
import { cmEditorComIsOpenPlayerAtom } from '$cm+editor/shared/state/atoms';
import { removedCompositionsAtom } from '$cm+editor/shared/state/com';
import { PageCmEditorContainer } from '$cm+editor/shared/ui/PageCmEditorContainer';
import { cmEditorComTabCompositionNavs } from '$cm+editor/widgets/com-tab';
import { CmComNotFoundPage } from '$cm/entities/com';
import { CmComAudioPlayerWithMarks, CmComNumber } from '$cm/ext';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { useAtomValue } from 'atomaric';
import { Suspense, useEffect, useState } from 'react';
import { CmComWid } from 'shared/api';
import { cmEditorComTabScopes } from 'shared/const/cm/cmEditorComTabScopes';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { checkIsNaN } from 'shared/utils/checkIs';
import { objectEntries } from 'shared/utils/object.utils';
import { twMerge } from 'tailwind-merge';
import { useCmEditorCompositionTrySendAudioMarks } from '../api/useCmComEditorTrySendAudioMarks';
import { CmEditorCompositionBusyInfo } from './EditCompositionBusyInfo';

export const CmEditorCompositionPage = ({
  tab,
  ccomw,
}: {
  tab: keyof typeof cmEditorComTabCompositionNavs;
  ccomw: CmComWid;
}) => {
  const ccom = useEditableCcom(ccomw);
  const removedComs = useAtomValue(removedCompositionsAtom);
  const isOpenPlayer = useAtomValue(cmEditorComIsOpenPlayerAtom);
  const [isOpenTools, setIsOpenTools] = useState(false);
  const [isNotFoundShown, setIsNotFoundShown] = useState(false);
  const comToolsNode = useCmEditorComToolTop();
  const connectionNode = useConnectionState('m-2');
  const checkAccess = useCheckUserAccessRights();
  const TabComponent =
    (tab && checkAccess(cmEditorComTabScopes[tab]) && cmEditorComTabCompositionNavs[tab]?.Component) ||
    cmEditorComTabCompositionNavs.watch.Component;

  useCmEditorCompositionTrySendAudioMarks();

  useEffect(() => {
    return hookEffectPipe()
      .pipe(
        setTimeoutPipe(() => {
          setIsNotFoundShown(!ccom && (checkIsNaN(ccomw) || removedComs[ccomw] == null));
        }, 2500),
      )
      .effect();
  }, [ccom, ccomw, removedComs]);

  if (!ccom) {
    if (checkIsNaN(ccomw) || removedComs[ccomw] == null)
      return isNotFoundShown ? <CmComNotFoundPage backButtonPath="/cm/edit/coms/" /> : null;

    return (
      <PageCmEditorContainer
        className="edit-composition"
        headTitle={removedComs[ccomw]}
        content={
          <div className="flex column">
            <h2 className="text-xKO">{translateEditorBase(EditorLocaleKey.CmComRemoved)}</h2>
            <TheIconButton
              icon="MapsRefresh"
              postfix={translateEditorBase(EditorLocaleKey.CmComeBack)}
              className="text-xOK"
              onClick={() => cmEditComClientTsjrpcMethods.bringBackToLife({ comw: ccomw })}
            />
          </div>
        }
      />
    );
  }

  return (
    <CmEditorComToolComContext value={ccom}>
      <StyledContainer
        className={twMerge('edit-composition', ccom.isRemoved && 'com-removed')}
        headTitle={<>#{<CmComNumber comw={ccom.wid} />}</>}
        withoutBackSwipe
        backButtonPath="/cm/edit/coms/"
        onMoreClick={setIsOpenTools}
        head={
          <div className="flex items-center">
            {connectionNode}
            <div
              id="editor-com-tools-top-panel"
              className="flex items-center"
            >
              {comToolsNode}
            </div>
          </div>
        }
        content={
          <>
            {checkIsNaN(ccomw) || (
              <div className="my-2">{connectionNode ?? <CmEditorCompositionBusyInfo comw={ccomw} />}</div>
            )}

            <div className="flex justify-around gap-x-2 px-2 sticky -top-[8px] bg-x1 overflow-auto no-scrollbar">
              {objectEntries(cmEditorComTabCompositionNavs).map(
                ([tab, { icon }]) =>
                  checkAccess(cmEditorComTabScopes[tab]) && (
                    <Link
                      key={tab}
                      to="/cm/edit/coms/$comw/$tab"
                      params={{ comw: `${ccom.wid}`, tab }}
                      className="pointer"
                    >
                      {({ isActive }) =>
                        icon ? (
                          isActive ? (
                            <TheIconButton
                              icon={icon}
                              className="text-x7"
                            />
                          ) : (
                            <TheIconButton
                              icon={icon}
                              kind="BulkRounded"
                            />
                          )
                        ) : null
                      }
                    </Link>
                  ),
              )}
            </div>

            {!ccom.audio?.length ||
              (isOpenPlayer && (
                <div className="sticky com-player">
                  <CmComAudioPlayerWithMarks
                    className="static"
                    links={ccom.audio}
                    com={ccom}
                  />
                </div>
              ))}
            {TabComponent && (
              <StyledOutlet>
                <Suspense fallback={<Skeleton className="w-[100cqw] h-[100cqh] m-auto" />}>
                  <TabComponent ccom={ccom} />
                </Suspense>
              </StyledOutlet>
            )}
            <BottomPopup
              id="editor-com-tools-bottom-popup"
              open={isOpenTools}
              title={ccom.name}
              onClose={setIsOpenTools}
            >
              <CmEditorComToolList />
            </BottomPopup>
          </>
        }
      />
    </CmEditorComToolComContext>
  );
};

const StyledOutlet = styled.div``;

const StyledContainer = styled(PageCmEditorContainer)`
  &.com-removed .header > a .pointer {
    color: var(--color-xKO);
  }

  &:has(.com-editors-busy) ${StyledOutlet} {
    opacity: 0.3;
  }

  .com-player {
    top: 28px;
  }
`;
