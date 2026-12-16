import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { useCurrentAppSetter } from '#basis/lib/useCurrentAppSetter';
import { translateBase } from '#basis/locale';
import { constantsConfigAtom } from '#basis/state/constantsAtom';
import { hookEffectPipe, setTimeoutPipe } from '#shared/lib/hookEffectPipe';
import { makeToastKOMoodConfig } from '#shared/ui/modal';
import { Metronome } from '#widgets/metronome';
import { cmComAudioPlayerPreloadLastSrc } from '$cm/entities/com-audio-player';
import { cmComSelectedComwsAtom } from '$cm/entities/index';
import { CmComSharedListActionInterpretator } from '$cm/features/com';
import { cmAppActions } from '$cm/shared/const';
import { cmInitialInvokes } from '$cm/shared/tsjrpc';
import { Global } from '@emotion/react';
import { Outlet } from '@tanstack/react-router';
import { Atom, atom, useAtomValue } from 'atomaric';
import React, { memo, Suspense, useEffect, useState } from 'react';
import { CmComWid } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { blockCmGlobalCss } from 'shared/values/cm/block-kinds/BlockKindsProvider';
import { toast } from 'sonner';

const CmEditorPage = React.lazy(() => import('$cm+editor/app/EditorPage').then(m => ({ default: m.CmEditorPage })));
let comListOnActionAtom: Atom<CmComWid[] | null>;

export const CmApp = () => {
  comListOnActionAtom ??= atom<CmComWid[] | null>(null);

  useCurrentAppSetter('cm');
  const { maxSelectedComsCount } = useAtomValue(constantsConfigAtom);
  const checkAccess = useCheckUserAccessRights();

  const selectedComws = useAtomValue(cmComSelectedComwsAtom);

  cmAppActions.useOnAction(({ props, navigateFromRoot }) => {
    if ('comws' in props && props.comws?.length) {
      comListOnActionAtom.set(props.comws);
      return true;
    }

    if ('comw' in props && props.comw != null) {
      navigateFromRoot({ to: '/cm/i', search: { comw: props.comw } });
      return true;
    }

    return false;
  });

  useEffect(() => {
    if (selectedComws.length > maxSelectedComsCount) {
      const copySelected = [...selectedComws];
      copySelected.length = maxSelectedComsCount;
      cmComSelectedComwsAtom.set(copySelected);
      toast(translateBase(BaseLocaleKey.CmCanSelectMaximumCount, { s: maxSelectedComsCount }), makeToastKOMoodConfig());
    }
  }, [maxSelectedComsCount, selectedComws]);

  return (
    <>
      <Outlet />

      <Global styles={blockCmGlobalCss} />

      {checkAccess(AccessRightRule.CmEditor) && <RenderEditorOnce />}

      <CmComSharedListActionInterpretator comListOnActionAtom={comListOnActionAtom} />

      <Metronome />
    </>
  );
};

export const RenderEditorOnce = memo(() => {
  const [isCantRender, setIsCantRender] = useState(false);

  useEffect(
    () =>
      hookEffectPipe()
        .pipe(setTimeoutPipe(setIsCantRender, 0, true))
        .effect(),
    [],
  );
  if (isCantRender) return;

  return (
    <div hidden>
      <Suspense>
        <CmEditorPage />
      </Suspense>
    </div>
  );
});

cmInitialInvokes();

// Последний текущий трек ставим в общий audio-элемент сразу на старте приложения:
// preload='auto' начинает буферизацию заранее, поэтому play на странице плеера стартует без задержки.
void cmComAudioPlayerPreloadLastSrc();
