import { maxUploadAudioBytes } from 'back/audio/lib/audio.const';
import { takeAudioExtension } from 'back/audio/lib/takeAudioExtension';
import { takeBase64ByteLength } from 'back/audio/lib/takeBase64ByteLength';
import { backLocaleError } from 'back/locales/back';
import { ServerTSJRPCTool } from 'back/tsjrpc.base.server';
import { makeRegExp } from 'regexpert';
import { CmAudioTail, CmComWid } from 'shared/api';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { modifyCom } from '../lib/modifiers';
import { saveAndRegisterLocalAudio } from './saveAndRegisterLocalAudio';

export const uploadComAudio = async (props: { comw: CmComWid; name: string; data: string }, tool: ServerTSJRPCTool) => {
  let tail: CmAudioTail | nil = null;

  const result = await modifyCom<{ comw: CmComWid; name: string; data: string }>(
    AccessRightRule.CmComAudio,
    async (com, { name, data }) => {
      const ext = takeAudioExtension(name);
      if (!ext) throw backLocaleError(BackLocaleKey.AudioUploadFailed);
      if (!makeRegExp('/^[A-Za-z0-9+/]*={0,2}$/').test(data)) throw backLocaleError(BackLocaleKey.AudioUploadFailed);
      if (takeBase64ByteLength(data) > maxUploadAudioBytes) throw backLocaleError(BackLocaleKey.AudioUploadTooLarge);

      const key = await saveAndRegisterLocalAudio(data, ext);
      tail = key;

      const prev = com.al ?? [];
      if (prev.includes(key)) return null;

      com.al = [...prev, key];

      return {
        description: backLocaleError(BackLocaleKey.CmComAudioLinkAdded),
        was: prev,
        new: com.al,
      };
    },
  )(props, tool);

  const uploadedTail = tail;
  if (!uploadedTail) throw backLocaleError(BackLocaleKey.AudioUploadFailed);

  return { ...result, value: { tail: uploadedTail } };
};
