import { DropdownMenu } from '#shared/components/ui/dropdown-menu';
import { StrRegExpFlag } from 'regexpert';
import { useState } from 'react';
import { cmComTextReplacementRegExpFlags } from 'shared/utils/cm/com/textReplacement';
import { CmEditorComTabRpRegExpFlagItem } from './RpRegExpFlagsItem';
import { CmEditorComTabRpRegExpFlagsTrigger } from './RpRegExpFlagsTrigger';

export const CmEditorComTabRpRegExpFlagsDropdown = ({
  flags,
  onToggle,
}: {
  flags: string;
  onToggle: (flag: StrRegExpFlag) => void;
}) => {
  const [isOpen, setOpen] = useState(false);

  return (
    <DropdownMenu.Root
      modal={false}
      open={isOpen}
      onOpenChange={setOpen}
    >
      <DropdownMenu.Trigger className="flex min-w-0 gap-2 self-end">
        <CmEditorComTabRpRegExpFlagsTrigger
          flags={flags}
          isOpen={isOpen}
        />
      </DropdownMenu.Trigger>
      {isOpen && (
        <DropdownMenu.Content>
          {cmComTextReplacementRegExpFlags.map(flag => (
            <CmEditorComTabRpRegExpFlagItem
              key={flag}
              flag={flag}
              isSelected={flags.includes(flag)}
              onToggle={onToggle}
            />
          ))}
        </DropdownMenu.Content>
      )}
    </DropdownMenu.Root>
  );
};
