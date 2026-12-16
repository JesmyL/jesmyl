import { translateBase } from '#basis/locale';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { AccessRightTitleGroup } from 'shared/model/index/access-rights.model';
import { accessRightsCRUDOperations, CRUDOperation } from 'shared/utils/index/utils';
import { IndexUserListAccessRightsUpdateTableRow } from './AccessRightsUpdateTableRow';
import { indexUserListAccessRightsCrudOperationLabels } from './const';
export function IndexUserListAccessRightsUpdateTableGroup({
  group,
  onChange,
  takeRuleClassName,
  takeIsChecked,
}: {
  group: AccessRightTitleGroup;
  onChange: (args: { rule: AccessRightRule; operation: CRUDOperation }) => Promise<unknown>;
  takeRuleClassName?: (rule: AccessRightRule) => string | und;
  takeIsChecked: (rule: AccessRightRule, operation: CRUDOperation) => boolean;
}) {
  return (
    <div className={group.rules.some(({ rule }) => rule === AccessRightRule.GeneralAll) ? 'disabled' : undefined}>
      <h2>{group.title}</h2>
      <table className="ml-2">
        <thead>
          <tr>
            {accessRightsCRUDOperations.map(operation => (
              <th key={operation}>{indexUserListAccessRightsCrudOperationLabels[operation]}</th>
            ))}
            <th>{translateBase(BaseLocaleKey.Name)}</th>
          </tr>
        </thead>
        <tbody>
          {group.rules.map(({ rule, title }) => (
            <IndexUserListAccessRightsUpdateTableRow
              key={rule}
              rule={rule}
              title={title}
              onChange={onChange}
              takeRuleClassName={takeRuleClassName}
              takeIsChecked={takeIsChecked}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
