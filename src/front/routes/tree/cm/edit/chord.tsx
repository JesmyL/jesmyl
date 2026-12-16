import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { createFileRoute } from '@tanstack/react-router';
import { Suspense, lazy } from 'react';
import { checkIsString } from 'shared/utils/checkIs';

const LazyChordPage = lazy(() =>
  import('$cm+editor/pages/ChordPage').then(module => ({ default: module.CmEditorChordPage })),
);

export const Route = createFileRoute('/cm/edit/chord')({
  component: RouteComponent,
  validateSearch: search => {
    return {
      newChordName: checkIsString(search.newChordName) ? search.newChordName : undefined,
    };
  },
});

function RouteComponent() {
  const checkAccess = useCheckUserAccessRights();
  if (checkAccess(AccessRightRule.CmChords, CRUDOperation.R))
    return (
      <Suspense fallback={null}>
        <LazyChordPage />
      </Suspense>
    );
}
