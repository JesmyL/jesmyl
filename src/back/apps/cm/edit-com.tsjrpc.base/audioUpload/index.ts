import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { CmEditComTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com.tsjrpc.model';
import { removeComAudio } from './removeComAudio';
import { takeComAudioTailUsingComwsCount } from './takeComAudioTailUsingComwsCount';
import { uploadComAudio } from './uploadComAudio';

export const cmEditComServerTsjrpcAudioUpload = {
  uploadComAudio,
  removeComAudio,
  takeComAudioTailUsingComwsCount,
} satisfies ServerTsjrpcSatisfy<CmEditComTsjrpcModel>;
