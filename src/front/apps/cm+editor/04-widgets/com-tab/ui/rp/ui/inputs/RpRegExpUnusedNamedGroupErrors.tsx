import { translateEditorBase } from '#basis/locale';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

export const CmEditorComTabRpRegExpUnusedNamedGroupErrors = ({ names }: { names: string[] }) => (
  <>
    {names.map(name => (
      <div
        key={name}
        className="flex items-center gap-1 text-xKO"
      >
        {translateEditorBase(EditorLocaleKey.CmRpUnusedNamedGroupError, { n: name })}
      </div>
    ))}
  </>
);
