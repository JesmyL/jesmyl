import { translateEditorBase } from '#basis/locale';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { ObserveUrlResource } from '$cm+editor/shared/ui/ObserveUrlResource';
import { CmEditorComAudioUploadButton } from '$cm+editor/features/com-audio';
import { CmEditorComAudioControlledList } from '$cm+editor/widgets/com-audio';
import { useState } from 'react';
import { HttpNumLeadLink } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { takeCmEditorComTabAudioGoogleSearch } from '../lib/takeCmEditorComTabAudioGoogleSearch';

export const CmEditorComTabAudioAddBlock = ({ ccom }: { ccom: EditableCom }) => {
  const [hrefs, setHrefs] = useState<HttpNumLeadLink[]>([]);

  return (
    <>
      <h2>{translateEditorBase(EditorLocaleKey.CmEditAddAudio)}</h2>
      <div className="flex flex-wrap items-start gap-2">
        <div className="min-w-60 flex-1">
          <ObserveUrlResource
            onSuccess={({ links }) => {
              setHrefs(links.filter(link => !ccom.audio?.some(audio => audio === link)) as HttpNumLeadLink[]);
            }}
            onGoogleSearch={takeCmEditorComTabAudioGoogleSearch(ccom)}
          />
        </div>
        <CmEditorComAudioUploadButton comw={ccom.wid} />
      </div>
      <CmEditorComAudioControlledList
        srcs={hrefs}
        icon="PlusSignCircle"
        onToggle={async src => {
          await cmEditComClientTsjrpcMethods.toggleAudioLink({ comw: ccom.wid, link: src });
          setHrefs(prev => prev.filter(href => href !== src));
        }}
      />
    </>
  );
};
