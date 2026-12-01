import { translateBase, translateEditorBase } from '#basis/locale';
import { langCodeDict } from 'shared/const/+locale';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { IndexVisitsDashboardVisit } from '../model/model';

export const IndexVisitsDashboardVisitDetails = ({ visit }: { visit: IndexVisitsDashboardVisit }) => (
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
        {translateEditorBase(EditorLocaleKey.Language)}: {langCodeDict[visit.langi]}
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
