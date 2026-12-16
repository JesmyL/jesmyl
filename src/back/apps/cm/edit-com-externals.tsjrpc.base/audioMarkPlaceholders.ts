import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { throwIfNoUserAccessRight } from 'back/complect/throwIfNoUserAccessRight';
import { comDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { eq } from 'drizzle-orm';
import { CmComAudioMarkPlaceholders, CmComWid } from 'shared/api';
import { CmEditComExternalsTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com-externals.tsjrpc.model';
import { checkIsNotNil } from 'shared/utils/checkIs';
import { CRUDOperation } from 'shared/utils/index/utils';
import { addAudioMarkPlaceholder } from './addAudioMarkPlaceholder';
import { removeAudioMarkPlaceholder } from './removeAudioMarkPlaceholder';
import { saveAmp } from './saveAmp';

const audioMarkPlaceholdersMinVersion = 1386;

const selectAmp = async (comw: CmComWid) =>
  (await db.select({ amp: comDB.amp }).from(comDB).where(eq(comDB.w, comw)).limit(1)).at(0)?.amp;

export const cmEditComExternalsTsjrpcAudioMarkPlaceholders = {
  takeFreshComAudioMarkPlaceholders: async ({ comw }, { auth, visitInfo }) => {
    if (await throwIfNoUserAccessRight(auth, AccessRightRule.CmComAudioMarks, CRUDOperation.R)) throw '';

    return {
      value: {
        comw,
        amp: !visitInfo || visitInfo.version < audioMarkPlaceholdersMinVersion ? null : await selectAmp(comw),
      },
    };
  },

  updateAudioMarkPlaceholders: async ({ comw, src, add, remove }, { auth }) => {
    const requiredOperations = new Set<CRUDOperation>();
    if (checkIsNotNil(add)) requiredOperations.add(CRUDOperation.C);
    if (checkIsNotNil(remove)) requiredOperations.add(CRUDOperation.D);

    if (
      requiredOperations.size &&
      (await throwIfNoUserAccessRight(auth, AccessRightRule.CmComAudioMarks, [...requiredOperations]))
    )
      throw '';

    const amp: CmComAudioMarkPlaceholders = { ...(await selectAmp(comw)) };

    if (checkIsNotNil(add)) addAudioMarkPlaceholder(amp, src, add);
    if (checkIsNotNil(remove)) removeAudioMarkPlaceholder(amp, src, remove);

    return { value: await saveAmp(comw, amp) };
  },
} satisfies ServerTsjrpcSatisfy<CmEditComExternalsTsjrpcModel>;
