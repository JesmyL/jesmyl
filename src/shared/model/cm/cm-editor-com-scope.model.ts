import { IndexAppAccessRightTitles } from 'shared/model/index/access-rights';

export type CmEditorComScope = keyof OmitOwn<IndexAppAccessRightTitles['cm'], 'info'>;
