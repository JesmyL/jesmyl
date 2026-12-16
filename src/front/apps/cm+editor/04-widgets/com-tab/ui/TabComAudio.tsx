import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateEditorBase } from '#basis/locale';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { useCmExtractHrefsFromHTML } from '$cm+editor/shared/lib/useCmExtractHrefsFromHTML';
import { ObserveUrlResource } from '$cm+editor/shared/ui/ObserveUrlResource';
import { CmEditorComAudioControlledList } from '$cm+editor/widgets/com-audio';
import { useState } from 'react';
import { makeRegExp } from 'regexpert';
import { CmAudioSrc, CmMp3Rule, HttpNumLeadLink } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmComBlockKindKey } from 'shared/values/cm/block-kinds/BlockKind.model';

export const CmEditorComTabAudio = ({ ccom }: { ccom: EditableCom }) => {
  const [innerHTML, setInnerHTML] = useState('');
  const [mp3Rule, setMp3Rule] = useState<CmMp3Rule | und>(undefined);
  const [hrefs, setHrefs] = useState<HttpNumLeadLink[]>([]);
  const [removedHrefs, setRemovedHrefs] = useState<CmAudioSrc[]>([]);
  const [openAddBlock, setOpenAddBlock] = useState(false);
  const checkAccess = useCheckUserAccessRights();

  useCmExtractHrefsFromHTML(innerHTML, mp3Rule, setHrefs, ccom?.audio);

  if (!ccom) return null;

  const toggleLinkExistance = (link: CmAudioSrc) =>
    cmEditComClientTsjrpcMethods.toggleAudioLink({ comw: ccom.wid, link });

  return (
    <>
      <h2>{translateEditorBase(EditorLocaleKey.CmEditorNewBoundAudio)}</h2>
      {ccom.audio?.length ? (
        <CmEditorComAudioControlledList
          srcs={ccom.audio}
          icon="CancelCircle"
          isCanDelete={ccom.isDayFromCreate() || checkAccess(AccessRightRule.CmComAudio, CRUDOperation.D)}
          onToggle={async src => {
            await toggleLinkExistance(src);
            setRemovedHrefs(removedHrefs.concat(src));
          }}
        />
      ) : (
        <div>{translateEditorBase(EditorLocaleKey.CmEditorNewNoTracks)}</div>
      )}
      {!removedHrefs.length || (
        <>
          <h2>{translateEditorBase(EditorLocaleKey.CmEditRemovedAudios)}</h2>
          <CmEditorComAudioControlledList
            srcs={removedHrefs}
            icon="PlusSignCircle"
            onToggle={async src => {
              await toggleLinkExistance(src);
              setRemovedHrefs(removedHrefs.filter(href => href !== src));
            }}
          />
        </>
      )}
      {checkAccess(AccessRightRule.CmComAudio, CRUDOperation.C) &&
        (openAddBlock ? (
          <>
            <h2>{translateEditorBase(EditorLocaleKey.CmEditAddAudio)}</h2>
            {
              <ObserveUrlResource
                onSuccess={({ html, rule }) => {
                  setInnerHTML(html);
                  setMp3Rule(rule);
                }}
                onGoogleSearch={[
                  () => {
                    const ord = ccom.orders?.find(ord => ord.kind === CmComBlockKindKey.Two);
                    return `"${ccom.name}" ${ord?.text.replace(makeRegExp('/\\n+/g'), ' ') ?? ''}`;
                  },
                  () => {
                    const ord = ccom.orders?.find(ord => ord.kind === CmComBlockKindKey.One);
                    return `"${ccom.name}" ${ord?.text.replace(makeRegExp('/\\n+/g'), ' ') ?? ''}`;
                  },
                  () => `"${ccom.name}"`,
                ]}
              />
            }
            <CmEditorComAudioControlledList
              srcs={hrefs}
              icon="PlusSignCircle"
              onToggle={async src => {
                await toggleLinkExistance(src);
                setHrefs(hrefs.filter(href => href !== src));
              }}
            />
          </>
        ) : (
          <LazyIcon
            icon="PlusSignCircle"
            className="text-xOK m-5"
            onClick={() => setOpenAddBlock(true)}
          />
        ))}
    </>
  );
};
