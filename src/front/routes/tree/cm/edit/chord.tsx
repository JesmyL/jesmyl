import { useCheckUserAccessRightsInScope } from '#basis/lib/useCheckUserAccessRightsInScope';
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
  const checkAccess = useCheckUserAccessRightsInScope();
  if (checkAccess('cm', 'CHORD', 'R'))
    return (
      <Suspense fallback={null}>
        <LazyChordPage />
      </Suspense>
    );
}
