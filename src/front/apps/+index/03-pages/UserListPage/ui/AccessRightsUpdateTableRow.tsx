import { IconCheckbox } from '#shared/ui/the-icon/IconCheckbox';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { accessRightsCRUDOperations, CRUDOperation } from 'shared/utils/index/utils';

export function IndexUserListAccessRightsUpdateTableRow({
  rule,
  title,
  onChange,
  takeRuleClassName,
  takeIsChecked,
}: {
  rule: AccessRightRule;
  title: string | und;
  onChange: (args: { rule: AccessRightRule; operation: CRUDOperation }) => Promise<unknown>;
  takeRuleClassName?: (rule: AccessRightRule) => string | und;
  takeIsChecked: (rule: AccessRightRule, operation: CRUDOperation) => boolean;
}) {
  return (
    <tr className={takeRuleClassName?.(rule)}>
      {accessRightsCRUDOperations.map(operation => (
        <td key={operation}>
          <IconCheckbox
            className="ml-1"
            checked={takeIsChecked(rule, operation)}
            onClick={() => onChange({ operation, rule })}
          />
        </td>
      ))}
      <td>
        <span className="mx-2">{title}</span>
      </td>
    </tr>
  );
}
