import { CmMp3PageResource, CmOrigin } from 'shared/model/cm/mp3.model';

export type CmMp3PageParser = (args: { src: string; html: string; origin: CmOrigin }) => CmMp3PageResource;
