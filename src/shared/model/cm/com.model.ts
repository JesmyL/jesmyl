import { CmComWid } from 'shared/api';
import { Bool } from 'shared/enums';

export type CmRemovedComStub = {
  w: CmComWid;
  isRemoved: Bool.True;
  hidden?: nil;
};
