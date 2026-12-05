import { translateBase, translateEditorBase } from '#basis/locale';
import { Button } from '#shared/components/ui/button';
import { makeToastKOMoodConfig, makeToastOKMoodConfig } from '#shared/ui/modal';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { toast } from 'sonner';

export const CmEditorComTabRpRegExpError = ({ error }: { error: string }) => {
  const toastCopyFailed = () =>
    toast(translateBase(BaseLocaleKey.CopyTextFailed, { l: false }), {
      ...makeToastKOMoodConfig(),
      duration: Infinity,
      description: <div className="user-select-all break-all">{error}</div>,
    });

  const copyError = () => {
    const write = navigator.clipboard?.writeText(error);

    if (!write) return toastCopyFailed();

    write.then(() => toast(translateBase(BaseLocaleKey.ConfigTextCopied), makeToastOKMoodConfig()), toastCopyFailed);
  };

  return (
    <div className="flex items-center gap-1 text-xKO">
      {translateEditorBase(EditorLocaleKey.CmRpInvalidRule)}
      <Button
        icon="InformationCircle"
        onClick={() => {
          toast(error, {
            ...makeToastKOMoodConfig(),
            action: { label: translateBase(BaseLocaleKey.Copy), onClick: copyError },
          });
        }}
      />
    </div>
  );
};
