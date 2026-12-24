import { Button } from '#shared/components/ui/button';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { CmOrigin } from 'shared/model/cm/mp3.model';
import { itInvokeIt, itIt } from 'shared/utils';

const takeSearchQuery = (onGoogleSearch?: (() => string)[]) => {
  if (!onGoogleSearch?.length) return '';

  const words = onGoogleSearch.map(itInvokeIt).filter(itIt).join(' ').split(/\s+/).filter(itIt);

  return Array.from(new Set(words)).join(' ');
};

export const GoogleSearchShortcuts = ({
  origins,
  onGoogleSearch,
}: {
  origins?: readonly CmOrigin[];
  onGoogleSearch?: (() => string)[];
}) => {
  const query = takeSearchQuery(onGoogleSearch);
  if (!query || !origins?.length) return null;

  return (
    <div className="flex flex-wrap gap-1 my-2">
      {origins.map(origin => (
        <Button
          key={origin}
          size="sx"
          variant="outline"
          onClick={() => {
            const url = new URL('https://google.com/search');
            url.searchParams.set('q', `site:${origin} ${query}`);
            window.open(url.toString());
          }}
        >
          <LazyIcon icon="Google" />
          {new URL(origin).host}
        </Button>
      ))}
    </div>
  );
};
