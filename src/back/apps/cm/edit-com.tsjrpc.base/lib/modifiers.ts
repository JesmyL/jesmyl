import { throwIfNoUserScopeAccessRight } from 'back/complect/throwIfNoUserScopeAccessRight';
import { comDB } from 'back/drizzle.schema';
import { dbUpdate } from 'back/drizzle/drizzle.db';
import { selectPgCheckedExportableCom } from 'back/drizzle/ex/com.selectors';
import { PgCheckFieldMode } from 'back/drizzle/ex';
import {
  backLocaleError,
  backLocalePayload,
  localizeBackLocaleErrorPayload,
  translateBackTexts,
} from 'back/locales/back';
import { ServerTSJRPCTool } from 'back/tsjrpc.base.server';
import type { TSJRPCFeedbackEntry } from 'back/tsjrpc.model';
import { eq } from 'drizzle-orm';
import { CmComWid, IExportableCom, Langi } from 'shared/api';
import { checkIsNowInCurrentDay } from 'shared/const/ms';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { IndexAppAccessRightTitles } from 'shared/model/index/access-rights';
import { checkIsString } from 'shared/utils/checkIs';
import { checkIsEq } from 'shared/utils/checkIsEq';
import { deepClone } from 'shared/utils/clone';
import { CRUDOperation } from 'shared/utils/index/utils';
import { forEachObjectEntries } from 'shared/utils/object.utils';
import { resetComwTiny, takeComwTiny } from '../../com.tiny';
import { cmShareServerTsjrpcMethods } from '../../tsjrpc.shares';

type ComModifyResult = nil | string | TSJRPCFeedbackEntry;

export const modifyCom =
  <Props extends { comw: CmComWid }>(
    rightsCheck:
      | keyof OmitOwn<IndexAppAccessRightTitles['cm'], 'info'>
      | [keyof OmitOwn<IndexAppAccessRightTitles['cm'], 'info'>, CRUDOperation],
    mapper: (partialCom: IExportableCom, props: Props, tool: ServerTSJRPCTool) => PromiseOr<ComModifyResult>,
  ) =>
  async (props: Props, tool: ServerTSJRPCTool) => {
    if (await throwIfNoUserScopeAccessRight(tool.auth?.login, 'cm', 'COM', 'U')) throw '';

    const [scope, operator] = checkIsString(rightsCheck) ? [rightsCheck] : rightsCheck;
    if (await throwIfNoUserScopeAccessRight(tool.auth?.login, 'cm', scope, operator)) throw '';

    const com = await selectPgCheckedExportableCom(props.comw, { amp: PgCheckFieldMode.RemoveIfNull });

    if (!com) throw backLocaleError(BackLocaleKey.CmComNotFound);
    const comName = com.n;
    const comClone = deepClone(com);

    const feedback = await mapper(com, props, tool);
    const description = checkIsString(feedback) ? feedback : feedback?.description;
    const comNumber = description ? ((await takeComwTiny({ w: props.comw }, false))?.i ?? -1) + 1 : 0;

    const now = Date.now();

    com.o?.forEach(ord => {
      if (ord.cre && !checkIsNowInCurrentDay(ord.cre)) delete ord.cre;
    });

    const comUpdates: Partial<typeof comDB.$inferInsert> = {};

    forEachObjectEntries(com, (key, value) => {
      if (checkIsEq(value, comClone[key])) return;

      if (key === 'am') comUpdates.amMod = now;
      else comUpdates.m = now;

      comUpdates[key as never] = value as never;
      resetComwTiny({ w: props.comw }, key);
    });

    delete comUpdates.amp;

    const mod = comUpdates.amMod ?? comUpdates.m;

    if (mod) {
      await dbUpdate(comDB, { ...comUpdates, l: comUpdates.l ?? Langi.Ru }, eq(comDB.w, props.comw));
      const isComUpdated = !!comUpdates.m;

      cmShareServerTsjrpcMethods.editedCom(
        { com: { ...com, am: undefined, amp: undefined }, mod },
        isComUpdated ? null : tool.client,
      );
    }

    return {
      value: props.comw,
      ...(checkIsString(feedback) || !feedback ? {} : feedback),
      description: description
        ? backLocalePayload(
            langi =>
              `${translateBackTexts(langi, BackLocaleKey.CmComChanged, { i: comNumber, n: comName })} ${localizeBackLocaleErrorPayload(description, langi)}`,
          )
        : null,
    };
  };
