import { defaultQueryClient } from '#basis/config/queryClient';
import { QueryKey } from '#basis/model/QueryKey.model';
import { CmComRpValidationConfig } from 'shared/api/tsjrpc/cm/edit-com.rp.model';

export const takeCmEditorRpValidationConfig = (): CmComRpValidationConfig | null =>
  defaultQueryClient.getQueryData<CmComRpValidationConfig>([QueryKey.CmEditorRpValidationConfig]) ?? null;
