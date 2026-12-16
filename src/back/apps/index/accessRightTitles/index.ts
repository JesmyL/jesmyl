import { translateBackTexts } from 'back/locales/back';
import { Langi } from 'shared/api';
import { AccessRightTitleGroup } from 'shared/model/index/access-rights';
import { accessRightRuleLocaleKeys } from './accessRightRuleLocaleKeys';
import { accessRightTitleGroups } from './accessRightTitleGroups';

export const takeAccessRightTitles = (langi = Langi.Ru): AccessRightTitleGroup[] =>
  accessRightTitleGroups.map(group => ({
    title: translateBackTexts(langi, group.title),
    rules: group.rules.map(rule => ({
      rule,
      title: translateBackTexts(langi, accessRightRuleLocaleKeys[rule]),
    })),
  }));
