import { translateEditorBase } from '#basis/locale';
import { FullContent } from '#shared/ui/fullscreen-content/FullContent';
import { BottomPopupItem } from '#shared/ui/popup/bottom-popup/BottomPopupItem';
import { Atom, atom } from 'atomaric';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComOrderToolsProps } from '../model';
import { CmEditorComOrderToolsMakeAnchorList } from './MakeAnchorList';

let makeAnchorOpenAtom: Atom<boolean>;

export const CmEditorComOrderToolsMakeAnchor = (props: CmEditorComOrderToolsProps) => {
  makeAnchorOpenAtom ??= atom(false);

  return (
    <>
      <BottomPopupItem
        icon="Link02"
        title={translateEditorBase(EditorLocaleKey.CmEditorMakeAnchor)}
        onClick={makeAnchorOpenAtom.do.toggle}
      />

      <FullContent openAtom={makeAnchorOpenAtom}>
        <CmEditorComOrderToolsMakeAnchorList
          com={props.com}
          ord={props.ord}
          onDone={makeAnchorOpenAtom.reset}
        />
      </FullContent>
    </>
  );
};
