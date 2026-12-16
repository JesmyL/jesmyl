import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateBase } from '#basis/locale';
import { FaceItem } from '#basis/ui/FaceItem';
import { PageContainerConfigurer } from '#shared/ui/phase-container/PageContainerConfigurer';
import { BottomPopup } from '#shared/ui/popup/bottom-popup/BottomPopup';
import { BottomPopupItem } from '#shared/ui/popup/bottom-popup/BottomPopupItem';
import { TheIconLoading } from '#shared/ui/the-icon/IconLoading';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { questionerIDB } from '$q/shared/state/qIdb';
import { Link, useNavigate } from '@tanstack/react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { useQuestionerBlankListCreateBlankMutation } from '../api/useQuestionerCreateBlankMutation';

export const QuestionerBlankListPage = () => {
  const checkAccess = useCheckUserAccessRights();
  const [isOpenTools, setIsOpenTools] = useState(false);
  const navigate = useNavigate();
  const createBlankMutation = useQuestionerBlankListCreateBlankMutation();
  const blanks = useLiveQuery(() => questionerIDB.tb.blanks.toArray());

  return (
    <PageContainerConfigurer
      className="QuestionerRedactorPage"
      headTitle={translateBase(BaseLocaleKey.QuestionerSurveys)}
      onMoreClick={setIsOpenTools}
      withoutBackButton
      content={
        <>
          {blanks?.map(blank => {
            return (
              <Link
                key={blank.w}
                to="/q/r/$blank"
                params={{ blank: '' + blank.w }}
              >
                <FaceItem.Root>
                  <FaceItem.Logo>
                    <LazyIcon icon="Message01" />
                  </FaceItem.Logo>
                  <FaceItem.Title>{blank.title}</FaceItem.Title>
                </FaceItem.Root>
              </Link>
            );
          })}
          <BottomPopup
            open={isOpenTools}
            onClose={setIsOpenTools}
          >
            {checkAccess(AccessRightRule.QEditor, CRUDOperation.C) && (
              <BottomPopupItem
                icon="PlusSign"
                iconNode={createBlankMutation.isPending && <TheIconLoading />}
                title={translateBase(BaseLocaleKey.QuestionerNewSurvey)}
                onClick={async event => {
                  event.stopPropagation();
                  const newBlankw = await createBlankMutation.mutateAsync();

                  navigate({ to: '/q/r/$blank', params: { blank: '' + newBlankw } });
                  setIsOpenTools(false);
                }}
              />
            )}
          </BottomPopup>
        </>
      }
    />
  );
};
