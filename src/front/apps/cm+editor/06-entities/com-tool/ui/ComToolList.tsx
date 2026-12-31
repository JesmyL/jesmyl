import { translateBase } from '#basis/locale';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { useCmEditorComToolList } from '../lib/useEditorComTools';

export const CmEditorComToolList = () => (
  <>
    <div className="flex justify-center text-center w-full opacity-50 text-xs mt-3">
      {translateBase(BaseLocaleKey.CmAddByClick)}
    </div>
    {useCmEditorComToolList()}
  </>
);
