import { translateBase } from '#basis/locale';
import type { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { makeRegExp } from 'regexpert';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { emptyFunc } from 'shared/utils';

export const CmEditorComToolJsonContent = ({ ccom }: { ccom: EditableCom }) => (
  <>
    <div className="my-3">{translateBase(BaseLocaleKey.NumberSymbols, { n: JSON.stringify(ccom.top).length })}</div>
    <textarea
      className="size-full bg-x2!"
      readOnly
      onChange={emptyFunc}
      value={JSON.stringify(
        ccom.top,
        (key, value) => (isNaN(+key) || !Array.isArray(value) ? value : JSON.stringify(value)),
        2,
      ).replace(makeRegExp('/\\[\\s*((?:[-"\\d,.[\\]]*|null|,|\\s)*)\\s*\\]/g'), all =>
        all.replace(makeRegExp('/"/g'), ''),
      )}
    />
  </>
);
