import { CmComWid } from 'shared/api';
import { takeCmScheduleEventProblemFilterDict } from '../smart-search/takeCmScheduleEventProblemFilterDict';

export const takeCmSchEvProblemCheck = async (prevComws: CmComWid[] | nil, isSameDay: boolean) => {
  try {
    const problemFilterDict = await takeCmScheduleEventProblemFilterDict();

    return {
      problemFilterDict,
      prevProblemComws: isSameDay && prevComws ? prevComws.filter(comw => problemFilterDict[comw]) : null,
    };
  } catch (_error) {
    return null;
  }
};
