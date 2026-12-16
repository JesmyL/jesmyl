import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { questionerBlanksStore } from 'back/apps/q/db-stores';
import { takeUserTiny } from 'back/apps/index/tinies/userTiny';
import { throwIfNoUserAccessRight } from 'back/complect/throwIfNoUserAccessRight';
import { takeLogginedAuthOrThrow } from 'back/utils';
import { QuestionerBlankRole } from 'shared/model/q';
import { questionerAdminServerTsjrpcBase } from '..';
import { questionerAdminServerTsjrpcShare } from '../../admin.tsjrpc.share';

export const questionerTSJRPCCreateBlank: typeof questionerAdminServerTsjrpcBase.createBlank = async (_, tool) => {
  const auth = takeLogginedAuthOrThrow(tool.auth);
  if (await throwIfNoUserAccessRight(auth?.login, AccessRightRule.QEditor, CRUDOperation.C)) throw '';
  const authUser = await takeUserTiny({ l: auth.login });

  const now = Date.now();

  const { item } = await questionerBlanksStore.createItem(() => ({
    w: now,
    m: now,
    title: 'Новый опрос',
    dsc: '',
    tmp: {},
    ord: [],
    team: {
      [authUser.id]: {
        r: QuestionerBlankRole.Owner,
      },
    },
  }));

  questionerAdminServerTsjrpcShare.updateBlanks({ blanks: [item], maxMod: now }, tool.client);

  return { value: item.w };
};
