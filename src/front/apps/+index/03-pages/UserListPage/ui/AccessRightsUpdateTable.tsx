import { QueryKey } from '#basis/model/QueryKey.model';
import { indexTsjrpcClientMethods } from '$index/shared/tsjrpc';
import { useQuery } from '@tanstack/react-query';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { CRUDOperation } from 'shared/utils/index/utils';
import { IndexUserListAccessRightsUpdateTableGroup } from './AccessRightsUpdateTableGroup';

export function IndexUserListAccessRightsUpdateTable({
  onChange,
  takeRuleClassName,
  takeIsChecked,
}: {
  onChange: (args: { rule: AccessRightRule; operation: CRUDOperation }) => Promise<unknown>;
  takeRuleClassName?: (rule: AccessRightRule) => string | und;
  takeIsChecked: (rule: AccessRightRule, operation: CRUDOperation) => boolean;
}) {
  const { data: rightTitleGroups } = useQuery({
    queryKey: [QueryKey.AccessRightTitles],
    queryFn: () => indexTsjrpcClientMethods.getAccessRightTitles_1(),
  });

  if (rightTitleGroups == null) return;

  return (
    <>
      {rightTitleGroups.map(group => (
        <IndexUserListAccessRightsUpdateTableGroup
          key={group.title}
          group={group}
          onChange={onChange}
          takeRuleClassName={takeRuleClassName}
          takeIsChecked={takeIsChecked}
        />
      ))}
    </>
  );
}
