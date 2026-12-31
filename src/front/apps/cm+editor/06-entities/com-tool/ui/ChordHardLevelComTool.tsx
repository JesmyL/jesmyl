import { translateBase } from '#basis/locale';
import { cmComIsChordHardLevelAtom } from '$cm/entities/index';
import { CmComTool } from '$cm/entities/com-tool';
import { useAtomValue } from 'atomaric';
import { MenuComToolName } from 'shared/api';
import { Bool } from 'shared/enums';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { CmEditorComToolName } from 'shared/model/cm/cm-editor-com-tool.enum';
import { toast } from 'sonner';
import { cmEditorComToolTitles } from '../lib/toolTitles';

export const CmEditorComToolChordHardLevel = () => {
  const isHardChords = useAtomValue(cmComIsChordHardLevelAtom);
  const next = isHardChords ? Bool.False : Bool.True;

  return (
    <CmComTool
      title={cmEditorComToolTitles[CmEditorComToolName.ChordHardLevel]()}
      icon={isHardChords ? 'BatteryFull' : 'BatteryLow'}
      onClick={() => {
        cmComIsChordHardLevelAtom.set(next);
        toast(translateBase(it => it[BaseLocaleKey.CmMarkComTool][MenuComToolName.ChordHardLevel], { v: `${next}` }));
      }}
    />
  );
};
