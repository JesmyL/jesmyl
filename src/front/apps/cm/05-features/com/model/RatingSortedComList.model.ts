import type { CmIDBStorage } from '$cm/shared/state/cmIDB';
import { CmComWid } from 'shared/api';

export type CmComVisitsDict = PRecord<CmComWid, number>;

export type CmComVisitsSnapshot = NonNullable<CmIDBStorage['comwVisits']>;
