import { translateBase, translateDynamic, translateEditorBase } from '#basis/locale';
import { takeBaseLanguageAtom } from '#basis/state/locale';
import { useAtomValue } from 'atomaric';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { IndexVisitsDashboardVisit } from '../model/model';

export const IndexVisitsDashboardVisitDetails = ({ visit }: { visit: IndexVisitsDashboardVisit }) => {
  const viewerLangi = useAtomValue(takeBaseLanguageAtom())[BaseLocaleKey.Langi];

  return (
    <div className="mt-2 w-full min-w-0 max-w-full overflow-x-auto border-t border-x2/50 pt-2">
      <div className="flex w-full min-w-0 max-w-full flex-col gap-1 text-xs leading-relaxed text-x4 [overflow-wrap:anywhere]">
        <span className="break-words">
          {visit.deviceEmoji} {visit.deviceId}
        </span>
        <span className="break-words">{visit.agent}</span>
        <span>
          {translateBase(BaseLocaleKey.VisitDetailsVersion)}: {visit.version}
        </span>
        <span>
          {translateEditorBase(EditorLocaleKey.Language)}:{' '}
          {translateDynamic(viewerLangi)(it => it[DynLocaleKey.Lang][visit.langi])}
        </span>
        {!visit.urls.length || (
          <>
            <span>{translateBase(BaseLocaleKey.VisitDetailsPages)}:</span>
            {visit.urls.map((url, index) => (
              <span
                key={index}
                className="break-words"
              >
                {url}
              </span>
            ))}
          </>
        )}
      </div>
    </div>
  );
};
