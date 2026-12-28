import { translateEditorBase } from '#basis/locale';
import { IconCheckbox } from '#shared/ui/the-icon/IconCheckbox';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

export const UrlObserverDeepSearch = ({
  isDeepSearch,
  setIsDeepSearch,
  isDeepSearchVisible,
}: {
  isDeepSearch: boolean;
  setIsDeepSearch: (value: boolean) => void;
  isDeepSearchVisible: boolean;
}) => {
  return (
    isDeepSearchVisible && (
      <IconCheckbox
        checked={isDeepSearch}
        onChange={setIsDeepSearch}
        postfix={translateEditorBase(EditorLocaleKey.CmEditorDeepSearch)}
      />
    )
  );
};
