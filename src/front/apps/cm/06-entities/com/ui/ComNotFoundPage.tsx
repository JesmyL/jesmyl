import { translateBase } from '#basis/locale';
import { PageContainerConfigurer } from '#shared/ui/phase-container/PageContainerConfigurer';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { FileRoutesByPath } from '@tanstack/react-router';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';

export const CmComNotFoundPage = ({ backButtonPath }: { backButtonPath?: keyof FileRoutesByPath }) => {
  return (
    <PageContainerConfigurer
      className="com-container"
      contentClass="p-2 text-xKO flex full-size center"
      headTitle={translateBase(BaseLocaleKey.CmGoToComList)}
      backButtonPath={backButtonPath}
      content={
        <span className="flex gap-2">
          <LazyIcon icon="FileNotFound" />
          {translateBase(BaseLocaleKey.CmNotFound)}
        </span>
      }
    />
  );
};
