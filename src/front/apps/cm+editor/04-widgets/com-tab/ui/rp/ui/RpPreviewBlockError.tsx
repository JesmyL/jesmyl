import { translateEditorBase } from '#basis/locale';
import { CmComRpPreviewBlockError } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComTabRpCulpritRuleButton } from './RpCulpritRuleButton';

export const CmEditorComTabRpPreviewBlockError = ({
  errors,
  hasNoChanges,
}: {
  errors?: CmComRpPreviewBlockError[];
  hasNoChanges?: boolean;
}) => {
  const messages: CmComRpPreviewBlockError[] = [
    ...(errors ?? []),
    ...(hasNoChanges ? [{ error: translateEditorBase(EditorLocaleKey.CmRpNoChanges) }] : []),
  ];
  if (!messages.length) return null;

  return (
    <div className="flex custom-align-items w-full flex-col gap-1 text-[0.8em] text-xKO">
      {messages.map(({ error, rulei }, messagei) => (
        <div
          key={messagei}
          className="flex flex-wrap custom-align-items gap-2"
        >
          <div className="min-w-0 grow basis-1/2">{error}</div>
          {rulei != null && <CmEditorComTabRpCulpritRuleButton rulei={rulei} />}
        </div>
      ))}
    </div>
  );
};
