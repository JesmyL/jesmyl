import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { CRUDOperation } from 'shared/model/index/crud-operation.enum';
import { checkUserAccessRight } from 'shared/utils/index/utils';

describe('checkUserAccessRight: GeneralAll fallback', () => {
  it('grants a rule check via GeneralAll when the rule-specific mask lacks the needed bit', () => {
    const rights = { [AccessRightRule.GeneralAll]: 15 };

    expect(checkUserAccessRight(null, rights, AccessRightRule.CmEditor)).toBe(true);
    expect(checkUserAccessRight(null, rights, AccessRightRule.CmEditor, CRUDOperation.C)).toBe(true);
    expect(checkUserAccessRight(null, rights, AccessRightRule.CmEditor, CRUDOperation.D)).toBe(true);
    expect(checkUserAccessRight(null, rights, [AccessRightRule.CmEditor, AccessRightRule.DashVisitsDashboard])).toBe(
      true,
    );
  });

  it('uses only the needed bit from GeneralAll and falls back per operation', () => {
    const rights = { [AccessRightRule.CmEditor]: 8, [AccessRightRule.GeneralAll]: 4 };

    expect(checkUserAccessRight(null, rights, AccessRightRule.CmEditor, CRUDOperation.C)).toBe(true);
    expect(checkUserAccessRight(null, rights, AccessRightRule.CmEditor, CRUDOperation.R)).toBe(true);
    expect(checkUserAccessRight(null, rights, AccessRightRule.CmEditor, CRUDOperation.U)).toBe(false);
    expect(checkUserAccessRight(null, rights, AccessRightRule.CmEditor, CRUDOperation.D)).toBe(false);
  });

  it('does not apply the fallback when checking GeneralAll itself', () => {
    const rights = { [AccessRightRule.GeneralAll]: 4 };

    expect(checkUserAccessRight(null, rights, AccessRightRule.GeneralAll, CRUDOperation.R)).toBe(true);
    expect(checkUserAccessRight(null, rights, AccessRightRule.GeneralAll, CRUDOperation.C)).toBe(false);
    expect(checkUserAccessRight(null, rights, AccessRightRule.GeneralAll, CRUDOperation.U)).toBe(false);
    expect(checkUserAccessRight(null, rights, AccessRightRule.GeneralAll, CRUDOperation.D)).toBe(false);
  });

  it('preserves role-vs-personal precedence for the rule mask and GeneralAll', () => {
    const roleRights = { [AccessRightRule.CmEditor]: 15, [AccessRightRule.GeneralAll]: 15 };
    const personalRights = { [AccessRightRule.CmEditor]: 1 };

    expect(checkUserAccessRight(roleRights, null, AccessRightRule.CmEditor, CRUDOperation.R)).toBe(true);
    expect(checkUserAccessRight(roleRights, personalRights, AccessRightRule.CmEditor, CRUDOperation.R)).toBe(true);
    expect(
      checkUserAccessRight(
        { [AccessRightRule.CmEditor]: 15 },
        { [AccessRightRule.CmEditor]: 1 },
        AccessRightRule.CmEditor,
        CRUDOperation.R,
      ),
    ).toBe(false);
    expect(
      checkUserAccessRight(
        { [AccessRightRule.GeneralAll]: 15 },
        { [AccessRightRule.GeneralAll]: 1 },
        AccessRightRule.CmEditor,
        CRUDOperation.R,
      ),
    ).toBe(false);
  });
});
