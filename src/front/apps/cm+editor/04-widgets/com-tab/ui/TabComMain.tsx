import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateBase, translateEditorBase } from '#basis/locale';
import { InputWithLoadingIcon } from '#basis/ui/InputWithLoadingIcon';
import { Button } from '#shared/components';
import { ChordVisibleVariant } from '#shared/model/cm/Cm.model';
import { Dropdown } from '#shared/ui/dropdown/Dropdown';
import { FullContent } from '#shared/ui/fullscreen-content/FullContent';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { WithAtom } from '#shared/ui/WithAtom';
import { CmEditorTextCorrectMessages } from '$cm+editor/entities/text';
import { CmEditorComEditBemoled } from '$cm+editor/features/ComEditBemoled';
import { CmEditorComEditBpm } from '$cm+editor/features/ComEditBpm';
import { CmEditorComEditHidden } from '$cm+editor/features/ComEditHidden';
import { CmEditorComEditTransposition } from '$cm+editor/features/ComEditTransposition';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { useTextEeIncorrects } from '$cm+editor/shared/lib/useTextEeIncorrects';
import { removedCompositionsAtom } from '$cm+editor/shared/state/com';
import { TheCmCom } from '$cm/ext';
import { useState } from 'react';
import { makeRegExp } from 'regexpert';
import { CmComIntensityLevel } from 'shared/api';
import { cmComMetricNumTitles } from 'shared/const/cm/com-metric-nums';
import { Bool } from 'shared/enums';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmComMetricNum } from 'shared/model/cm/com-metric-nums';
import { emptyFunc } from 'shared/utils';
import { cmComLanguages, comNameExtraSymbolsStr } from 'shared/utils/cm/com/const';
import { takeTextBlockLocalIncorrects } from 'shared/utils/cm/com/takeTextBlockLocalIncorrects';
import { mapObjectEntries } from 'shared/utils/object.utils';

export const CmEditorComTabMain = ({ ccom }: { ccom: EditableCom }) => {
  const [name, setName] = useState('');
  const checkAccess = useCheckUserAccessRights();
  const nameEeCorrects = useTextEeIncorrects(name);
  // Валидация имени кома: дополнительно разрешаем « — », запрещённое в текстовых блоках
  const nameCorrects = takeTextBlockLocalIncorrects(name, comNameExtraSymbolsStr) ?? nameEeCorrects;

  const comNode = (
    <TheCmCom
      comw={ccom.wid}
      chordVisibleVariant={ChordVisibleVariant.Maximal}
      isMiniAnchor={false}
    />
  );

  if (!checkAccess(AccessRightRule.CmComMain, CRUDOperation.U)) return comNode;
  const canFixIntp = checkAccess(AccessRightRule.CmComInterpretation, CRUDOperation.C, ccom.wid);

  return (
    <>
      <InputWithLoadingIcon
        icon="SchoolReportCard"
        label={translateBase(BaseLocaleKey.Name)}
        defaultValue={ccom.name}
        isError={!!nameCorrects.errors?.length}
        onChanged={value => cmEditComClientTsjrpcMethods.rename({ comw: ccom.wid, value })}
        onInput={setName}
      />
      <CmEditorTextCorrectMessages corrects={nameCorrects} />

      {(ccom.bpm == null || canFixIntp) && (
        <CmEditorComEditBpm
          def={ccom.beatsPerMinute}
          onChange={value => cmEditComClientTsjrpcMethods.setBpM({ comw: ccom.wid, value })}
          onRemove={() => cmEditComClientTsjrpcMethods.setBpM({ comw: ccom.wid, value: null })}
          isRemovable={ccom.bpm != null}
        />
      )}
      <Dropdown
        label={
          <>
            <LazyIcon icon="Ruler" />
            {translateEditorBase(EditorLocaleKey.CmSize)}
          </>
        }
        id={ccom.meterSize ?? CmComMetricNum.Four}
        items={mapObjectEntries(cmComMetricNumTitles, (id, title) => ({ id: +id, title }))}
        onSelectId={value => cmEditComClientTsjrpcMethods.setMeterSize({ comw: ccom.wid, value })}
      />
      <Dropdown
        label={
          <>
            <LazyIcon icon="SpeedTrain01" />
            {translateEditorBase(EditorLocaleKey.CmIntensity)}
          </>
        }
        id={ccom.top.d ?? CmComIntensityLevel.Medium}
        items={[
          CmComIntensityLevel.TooSlow,
          CmComIntensityLevel.Slow,
          CmComIntensityLevel.Medium,
          CmComIntensityLevel.Fast,
          CmComIntensityLevel.TooFast,
        ].map(level => ({
          id: level,
          title: translateBase(it => it[BaseLocaleKey.CmIntensityTitle]?.[level]),
        }))}
        onSelectId={value => cmEditComClientTsjrpcMethods.changeDrive({ comw: ccom.wid, value })}
      />
      <Dropdown
        label={
          <>
            <LazyIcon icon="Flag03" />
            {translateEditorBase(EditorLocaleKey.Language)}
          </>
        }
        id={ccom.langi}
        items={cmComLanguages.map((lang, langi) => ({ id: langi, title: lang }))}
        onSelectId={value => cmEditComClientTsjrpcMethods.changeLanguage({ comw: ccom.wid, value })}
      />
      {canFixIntp && (
        <>
          <CmEditorComEditTransposition
            icom={ccom.top}
            onChange={position => cmEditComClientTsjrpcMethods.changeTon({ comw: ccom.wid, value: position })}
          />
          <CmEditorComEditBemoled
            value={ccom.isBemoled}
            onChange={value => cmEditComClientTsjrpcMethods.makeBemoled({ comw: ccom.wid, value })}
          />
        </>
      )}
      {checkAccess(AccessRightRule.CmHiddenComs, CRUDOperation.C) && (
        <CmEditorComEditHidden
          checked={ccom.isHidden}
          name={ccom.name}
          onChange={isHidden =>
            cmEditComClientTsjrpcMethods.changeHidden({
              comw: ccom.wid,
              value: isHidden ? Bool.True : Bool.False,
            })
          }
        />
      )}
      {checkAccess(AccessRightRule.CmCom, CRUDOperation.D) && (
        <>
          <TheIconButton
            icon="Delete01"
            className="text-xKO"
            confirm={<>{translateEditorBase(EditorLocaleKey.DeleteX, { x: ccom.name })}</>}
            postfix={translateBase(BaseLocaleKey.Delete)}
            onClick={() => {
              removedCompositionsAtom.set(prev => ({ ...prev, [ccom.wid]: ccom.name }));
              return cmEditComClientTsjrpcMethods.remove({ comw: ccom.wid });
            }}
          />
          <WithAtom init={false}>
            {openAtom => (
              <>
                <Button
                  icon="Code"
                  onClick={openAtom.do.toggle}
                >
                  {translateEditorBase(EditorLocaleKey.LookJSON)}
                </Button>
                <FullContent openAtom={openAtom}>
                  {isOpen =>
                    isOpen && (
                      <>
                        <div className="my-3">
                          {translateBase(BaseLocaleKey.NumberSymbols, { n: JSON.stringify(ccom.top).length })}
                        </div>
                        <textarea
                          className="size-full bg-x2!"
                          onChange={emptyFunc}
                          value={JSON
                            //
                            .stringify(
                              ccom.top,
                              (key, value) => (isNaN(+key) || !Array.isArray(value) ? value : JSON.stringify(value)),
                              2,
                            )
                            .replace(
                              makeRegExp('/\\[\\s*((?:[-"\\d,.[\\]]*|null|,|\\s)*)\\s*\\]/g'),
                              //
                              all => all.replace(makeRegExp('/"/g'), ''),
                            )}
                        />
                      </>
                    )
                  }
                </FullContent>
              </>
            )}
          </WithAtom>
        </>
      )}

      {comNode}
    </>
  );
};
