import { cmComTopToolsAtom } from '$cm/entities/index';
import { cmUserStoreTsjrpcClient } from '$cm/shared/tsjrpc';
import { MenuComToolName } from 'shared/api';
import { makeCmComToolMigratableList } from './makeCmComToolMigratableList';
import { makeCmComToolMigratableTop } from './makeCmComToolMigratableTop';
import { cmComToolKeys } from './toolKeys';
import { cmComToolDict } from './toolsDict';

let saveTimeout: TimeOut;
const saveTopTools = (tools: MenuComToolName[]) => {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    cmUserStoreTsjrpcClient.favTools_v1({ tools });
  }, 1000);
};

export const useCmComToolMigratableList = makeCmComToolMigratableList(
  cmComToolDict,
  cmComToolKeys,
  cmComTopToolsAtom,
  saveTopTools,
);

export const useCmComToolMigratableTop = makeCmComToolMigratableTop(cmComToolDict, cmComTopToolsAtom);
