import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateBase, translateEditorBase } from '#basis/locale';
import { BrutalItem } from '#shared/ui/brutal-item/BrutalItem';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { PageCmEditorContainer } from '$cm+editor/shared/ui/PageCmEditorContainer';
import { Link } from '@tanstack/react-router';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

export const CmEditorPage = () => {
  const checkAccess = useCheckUserAccessRights();

  return (
    <PageCmEditorContainer
      className="cm-editor"
      withoutBackButton
      headTitle={translateBase(BaseLocaleKey.CmListsAdmin)}
      content={
        <>
          {checkAccess(AccessRightRule.CmCom) && (
            <Link to="/cm/edit/coms">
              <BrutalItem
                iconNode={
                  <LazyIcon
                    icon="MusicNote01"
                    kind="TwotoneRounded"
                  />
                }
                title={translateBase(BaseLocaleKey.CmComs)}
                idPostfix="coms"
              />
            </Link>
          )}
          {checkAccess(AccessRightRule.CmEvents, CRUDOperation.R) && (
            <Link to="/cm/edit/events">
              <BrutalItem
                iconNode={
                  <LazyIcon
                    icon="Calendar02"
                    kind="TwotoneRounded"
                  />
                }
                title={translateBase(BaseLocaleKey.Events)}
                idPostfix="events"
              />
            </Link>
          )}
          {checkAccess(AccessRightRule.CmCategory, CRUDOperation.R) && (
            <Link to="/cm/edit/categories">
              <BrutalItem
                iconNode={
                  <LazyIcon
                    icon="BookOpen02"
                    kind="TwotoneRounded"
                  />
                }
                title={translateEditorBase(EditorLocaleKey.CmEditorCategories)}
                idPostfix="categories"
              />
            </Link>
          )}
          {checkAccess(AccessRightRule.CmChords, CRUDOperation.R) && (
            <Link
              to="/cm/edit/chord"
              search={{ newChordName: '' }}
            >
              <BrutalItem
                iconNode={
                  <LazyIcon
                    icon="TwoFinger05"
                    kind="TwotoneRounded"
                  />
                }
                title={translateEditorBase(EditorLocaleKey.CmChords)}
                idPostfix="chord"
              />
            </Link>
          )}
          {checkAccess(AccessRightRule.CmMp3Rules, CRUDOperation.R) && (
            <Link to="/cm/edit/mp3Rules">
              <BrutalItem
                iconNode={
                  <LazyIcon
                    icon="Mp302"
                    kind="TwotoneRounded"
                  />
                }
                title={translateEditorBase(EditorLocaleKey.CmEditorMp3)}
                idPostfix="mp3Rules"
              />
            </Link>
          )}
          {checkAccess(AccessRightRule.CmYoYeRules, CRUDOperation.R) && (
            <Link to="/cm/edit/e-e">
              <BrutalItem
                iconNode={
                  <LazyIcon
                    icon="Text"
                    kind="TwotoneRounded"
                  />
                }
                title={translateEditorBase(EditorLocaleKey.CmEditorYoYeRules)}
                idPostfix="e-e"
              />
            </Link>
          )}
        </>
      }
    />
  );
};
