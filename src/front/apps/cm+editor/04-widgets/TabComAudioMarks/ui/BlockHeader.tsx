import { CmComOrder } from 'shared/const/cm/order/Order';

export const CmEditorTabComAudioMarksBlockHeader = ({ ord }: { ord: CmComOrder }) => {
  if (ord.isChBlock() || ord.me.isInherit || ord.isEmptyHeader) return;

  const header = ord.me.header({ isTexted: true, repeats: '' });
  if (!header) return;

  return (
    <div
      className="styled-header block! opacity-50"
      {...ord.me.kind?.takeBlockAttributes(ord.me.leadOrd?.me.kind?.key)}
    >
      {header}
    </div>
  );
};
