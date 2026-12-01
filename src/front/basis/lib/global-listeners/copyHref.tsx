import { translateBase } from '#basis/locale';
import { makeToastKOMoodConfig, makeToastOKMoodConfig } from '#shared/ui/modal';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { toast } from 'sonner';

const toastCopyOk = () => toast(translateBase(BaseLocaleKey.QuestionerLinkCopied), makeToastOKMoodConfig());

const toastCopyFailed = (href: string) =>
  toast(translateBase(BaseLocaleKey.CopyTextFailed, { l: true }), {
    ...makeToastKOMoodConfig(),
    duration: Infinity,
    description: <div className="user-select-all break-all">{href}</div>,
    action: { label: translateBase(BaseLocaleKey.Copy), onClick: () => copyHref(href) },
  });

export const copyHref = (href = window.location.href) => {
  const write = navigator.clipboard?.writeText(href);

  if (write) write.then(toastCopyOk, () => toastCopyFailed(href));
  else toastCopyFailed(href);
};
