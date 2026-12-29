import { translateEditorBase } from '#basis/locale';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmComTextReplacementBareNamedGroupRef } from 'shared/utils/cm/com/textReplacement';

export const CmEditorComTabRpBareNamedGroupRefsCaptions = ({
  refs,
}: {
  refs: CmComTextReplacementBareNamedGroupRef[];
}) => (
  <>
    {refs.map(({ ref, name }) => (
      <div
        key={ref}
        className="text-x3 text-[0.8em]"
      >
        {translateEditorBase(EditorLocaleKey.CmRpBareNamedGroupRef, { r: ref, n: name })}
      </div>
    ))}
  </>
);
