import { UserAuth } from 'shared/api';
import * as rolesFromFile from '../../../back/apps/index/+case/userRoles.json';
import type { UserAccessRightRules } from './access-rights.model';

export type UserAccessRole = keyof typeof rolesFromFile;

export type AccessRightsOwnerInfo<Role extends string> = UserAuth & {
  role?: Role;
};

export type UserAccessRoleStoraged = PRecord<UserAccessRole, { r?: UserAccessRightRules | nil }>;

export type UserAccessRoleInfo = NullifyOptionals<{
  m: number;
  n: UserAccessRole;
  r?: UserAccessRightRules;
}>;

rolesFromFile satisfies UserAccessRoleStoraged;

export * from './access-rights.model';
