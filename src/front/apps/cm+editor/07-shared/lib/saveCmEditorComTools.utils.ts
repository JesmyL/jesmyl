import { cmUserStoreTsjrpcClient } from '$cm/shared/tsjrpc';
import { CmEditorComToolName } from 'shared/model/cm/cm-editor-com-tool.enum';

let saveTimeout: TimeOut;

export const saveCmEditorComTools = (tools: CmEditorComToolName[]) => {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    cmUserStoreTsjrpcClient.eTools({ tools });
  }, 1000);
};
