import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateBase } from '#basis/locale';
import { AppFooter } from '$app/AppFooter';
import { AppFooterItem } from '$app/AppFooterItem';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';

export const QuestionerFooter = () => {
  const checkAccessRights = useCheckUserAccessRights();

  return (
    <AppFooter appName="q">
      {() => [
        <AppFooterItem
          key="answers"
          idPostfix="answers"
          to="/q/i"
          title={translateBase(BaseLocaleKey.QuestionerAnswer)}
          icon="BubbleChat"
        />,
        checkAccessRights(AccessRightRule.QEditor, CRUDOperation.U) && (
          <AppFooterItem
            key="redactor"
            idPostfix="redactor"
            to="/q/r/"
            title={translateBase(BaseLocaleKey.QuestionerEditor)}
            icon="MessageEdit01"
          />
        ),
        checkAccessRights(AccessRightRule.QEditor) && (
          <AppFooterItem
            key="answers"
            idPostfix="answers"
            to="/q/a/"
            title={translateBase(BaseLocaleKey.QuestionerReview)}
            icon="MessageUser01"
          />
        ),
      ]}
    </AppFooter>
  );
};
