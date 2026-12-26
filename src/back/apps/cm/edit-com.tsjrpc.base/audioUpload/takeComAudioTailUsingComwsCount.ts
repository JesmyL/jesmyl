import { throwIfNoUserAccessRight } from 'back/complect/throwIfNoUserAccessRight';
import { comDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { ServerTSJRPCTool } from 'back/tsjrpc.base.server';
import { arrayContains } from 'drizzle-orm';
import { CmAudioTail } from 'shared/api';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';

export const takeComAudioTailUsingComwsCount = async ({ tail }: { tail: CmAudioTail }, { auth }: ServerTSJRPCTool) => {
  if (await throwIfNoUserAccessRight(auth, AccessRightRule.CmComAudio)) throw '';

  const count = await db.$count(comDB, arrayContains(comDB.al, [tail]));

  return { value: count };
};
