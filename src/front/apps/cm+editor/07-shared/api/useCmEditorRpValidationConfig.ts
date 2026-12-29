import { QueryKey } from '#basis/model/QueryKey.model';
import { skipToken, useQuery } from '@tanstack/react-query';
import { cmEditComClientTsjrpcMethods } from '../lib/cm-editor.tsjrpc.methods';

export const useCmEditorRpValidationConfig = (isEditorOpen: boolean) =>
  useQuery({
    queryKey: [QueryKey.CmEditorRpValidationConfig],
    queryFn: isEditorOpen ? () => cmEditComClientTsjrpcMethods.takeRpValidationConfig() : skipToken,
    enabled: isEditorOpen,
  }).data ?? null;
