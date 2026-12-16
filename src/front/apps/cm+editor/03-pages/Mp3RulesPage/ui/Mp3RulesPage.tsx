import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateEditorBase } from '#basis/locale';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { cmEditorClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { useCmMp3Rules } from '$cm+editor/shared/lib/useCmMp3Rules';
import { PageCmEditorContainer } from '$cm+editor/shared/ui/PageCmEditorContainer';
import { CmEditorMp3RuleEditor } from '$cm+editor/widgets/mp3-rule';
import { useState } from 'react';
import { CmMp3Rule } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

export const CmEditorMp3RulesPage = () => {
  const [newRules, updateNewRules] = useState<CmMp3Rule[]>([]);
  const { data: mp3Rules } = useCmMp3Rules();
  const [isOpenNewRule, setIsOpenNewRule] = useState(false);
  const checkAccess = useCheckUserAccessRights();
  const isCanUpdate = checkAccess(AccessRightRule.CmMp3Rules, CRUDOperation.U);

  return (
    <PageCmEditorContainer
      className="mp3-rules-redactor"
      headTitle={translateEditorBase(EditorLocaleKey.CmEditorMp3RulesEditor)}
      content={
        <>
          {mp3Rules?.map(rule => {
            return (
              <CmEditorMp3RuleEditor
                key={rule.w}
                {...rule}
                onComplete={newRule => cmEditorClientTsjrpcMethods.setMp3Rule({ rule: newRule })}
                isCanRedact={isCanUpdate}
              />
            );
          })}

          {checkAccess(AccessRightRule.CmMp3Rules, CRUDOperation.C) && (
            <>
              {newRules.map(({ w, ...rule }) => {
                return (
                  <CmEditorMp3RuleEditor
                    key={w}
                    {...rule}
                  />
                );
              })}
              <h2 className="flex gap-2">
                {translateEditorBase(EditorLocaleKey.CmEditorNewRule)}
                {!isOpenNewRule && (
                  <LazyIcon
                    icon="PlusSignCircle"
                    onClick={() => setIsOpenNewRule(true)}
                  />
                )}
              </h2>
            </>
          )}
          {isOpenNewRule && (
            <CmEditorMp3RuleEditor
              redact
              newRule
              onComplete={rule => {
                updateNewRules([...newRules, rule]);
                setIsOpenNewRule(false);

                cmEditorClientTsjrpcMethods.addMp3Rule({ rule });
              }}
            />
          )}
        </>
      }
    />
  );
};
