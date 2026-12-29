import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { throwIfNoUserAccessRight } from 'back/complect/throwIfNoUserAccessRight';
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
import { takeUserTiny } from 'back/apps/index/tinies/userTiny';
import { ServerTSJRPCTool } from 'back/tsjrpc.base.server';
import type { TSJRPCFeedbackEntry } from 'back/tsjrpc.model';
import { eq } from 'drizzle-orm';
import { CmComWid, IExportableCom } from 'shared/api';
import { checkIsNowInCurrentDay } from 'shared/const/ms';
import { Bool } from 'shared/enums';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { checkIsNotNil, checkIsString } from 'shared/utils/checkIs';
import { checkIsEq } from 'shared/utils/checkIsEq';
import { deepClone } from 'shared/utils/clone';
import { makeStoredCmComSlideChanges } from 'shared/utils/cm/com/makeStoredCmComSlideChanges.utils';
import { forEachObjectEntries } from 'shared/utils/object.utils';
import { resetComwTiny, takeComwTiny } from '../../com.tiny';
import { AccessRightRuleCheck } from '../rightsCheck.model';
import { cmShareServerTsjrpcMethods } from '../../tsjrpc.shares';
import { restartComSlideChangesDebounce, takeComSlideChangesUpdate } from './slideChanges';
import { stripComSlideChanges } from './stripComSlideChanges.utils';

type ComModifyResult = nil | string | TSJRPCFeedbackEntry;

export const modifyCom =
  <Props extends { comw: CmComWid }>(
    rightsCheck: AccessRightRuleCheck,
    mapper: (partialCom: IExportableCom, props: Props, tool: ServerTSJRPCTool) => PromiseOr<ComModifyResult>,
    isSlideChangesTracked = false,
  ) =>
  async (props: Props, tool: ServerTSJRPCTool) => {
    if (await throwIfNoUserAccessRight(tool.auth?.login, AccessRightRule.CmCom, CRUDOperation.U)) throw '';

    const [rule, operator] = Array.isArray(rightsCheck) ? rightsCheck : [rightsCheck];
    if (await throwIfNoUserAccessRight(tool.auth?.login, rule, operator)) throw '';

    const com = await selectPgCheckedExportableCom(props.comw, { amp: PgCheckFieldMode.RemoveIfNull });

    if (!com) throw backLocaleError(BackLocaleKey.CmComNotFound);
    const comName = com.n;
    const comClone = deepClone(com);
    const wasHidden = com.hidden === Bool.True;

    const feedback = await mapper(com, props, tool);
    const description = checkIsString(feedback) ? feedback : feedback?.description;
    const comNumber = description ? ((await takeComwTiny({ w: props.comw }, false))?.i ?? -1) + 1 : 0;

    const now = Date.now();
    let isSlideChangesUpdated = false;

    if (isSlideChangesTracked) {
      const editorLogin = tool.auth?.login;
      const editorId = editorLogin ? ((await takeUserTiny({ l: editorLogin }, false))?.id ?? null) : null;
      const nextSc = takeComSlideChangesUpdate(comClone, com, editorId, now);
      if (nextSc) {
        com.sc = nextSc;
        isSlideChangesUpdated = true;
      }
    }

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

    if (checkIsNotNil(comUpdates.m)) com.m = comUpdates.m;

    delete comUpdates.amp;
    if (comUpdates.sc) comUpdates.sc = makeStoredCmComSlideChanges(comUpdates.sc);

    const mod = comUpdates.amMod ?? comUpdates.m;

    if (mod) {
      await dbUpdate(comDB, comUpdates, eq(comDB.w, props.comw));
      if (isSlideChangesUpdated) restartComSlideChangesDebounce(props.comw);

      const isComUpdated = !!comUpdates.m;

      cmShareServerTsjrpcMethods.editedCom(
        { com: stripComSlideChanges({ ...com, am: undefined, amp: undefined }), mod },
        isComUpdated ? null : tool.client,
      );
    }

    return {
      value: props.comw,
      ...(checkIsString(feedback) || !feedback ? {} : feedback),
      description: description
        ? backLocalePayload(
            langi =>
              `${translateBackTexts(langi, wasHidden ? BackLocaleKey.CmHiddenComChanged : BackLocaleKey.CmComChanged, {
                i: comNumber,
                n: comName,
              })} ${localizeBackLocaleErrorPayload(description, langi)}`,
          )
        : null,
    };
  };
