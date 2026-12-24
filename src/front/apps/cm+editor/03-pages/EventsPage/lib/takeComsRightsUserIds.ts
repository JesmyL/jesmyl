import { IScheduleWidgetComsRights, UserId } from 'shared/api';
import { objectValues } from 'shared/utils/object.utils';

export const takeCmEditorEventsComsRightsUserIds = (rights: IScheduleWidgetComsRights | nil) => {
  const ids = new Set<UserId>();
  if (rights == null) return [];

  rights.users?.forEach(id => ids.add(id));

  for (const dayUsers of objectValues(rights.days)) dayUsers.forEach(id => ids.add(id));
  for (const dayEvents of objectValues(rights.events))
    for (const eventUsers of objectValues(dayEvents)) eventUsers.forEach(id => ids.add(id));

  return [...ids];
};
