import { Button } from '#shared/components/ui/button';
import { makeToastOKMoodConfig } from '#shared/ui/modal';
import { toast } from 'sonner';

export const CmEditorComTabRpRegExpFlagHelpButton = ({
  description,
  className,
}: {
  description: string;
  className?: string;
}) => (
  <Button
    type="button"
    size="sx"
    className={className}
    onKeyDown={e => e.stopPropagation()}
    onClick={event => {
      event.stopPropagation();
      event.preventDefault();
      toast(description, makeToastOKMoodConfig());
    }}
  >
    ?
  </Button>
);
