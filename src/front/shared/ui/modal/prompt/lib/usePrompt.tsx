import { translateBase } from '#basis/locale';
import { Button } from '#shared/components/ui/button';
import { TextInput } from '#shared/ui/TextInput';
import { useSetRootAnchoredContent } from '#shared/ui/useSetRootAnchoredContent';
import { Atom, atom } from 'atomaric';
import { ReactNode, useCallback } from 'react';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { KeyboardListeners } from '../../../KeyboardListeners';
import { Modal } from '../../modal/ui/Modal';
import { ModalBody } from '../../modal/ui/ModalBody';
import { ModalFooter } from '../../modal/ui/ModalFooter';
import { ModalHeader } from '../../modal/ui/ModalHeader';

let isOpenAtom: Atom<boolean>;

export const usePrompt = () => {
  isOpenAtom ??= atom(false);

  const setContent = useSetRootAnchoredContent(isOpenAtom);

  return useCallback(
    (
      content: ReactNode,
      header?: ReactNode,
      defaultValue = '',
      { multiline, placeholder }: { multiline?: boolean; placeholder?: string } = {},
    ) => {
      const resolvers = Promise.withResolvers<string | null>();
      isOpenAtom.set(true);

      const onAction = (value: string | null) => {
        resolvers.resolve(value);
        isOpenAtom.set(false);
      };

      setContent(
        <Modal
          isRenderHere
          openAtom={isOpenAtom}
          onClose={() => {
            resolvers.resolve(null);
            isOpenAtom.reset();
          }}
        >
          <KeyboardListeners
            onEnter={() => onAction(defaultValue)}
            onEscape={() => onAction(null)}
          />
          <ModalHeader>{header ?? translateBase(BaseLocaleKey.ConfigPromptHeader)}</ModalHeader>
          <ModalBody>
            {content}
            <TextInput
              defaultValue={defaultValue}
              placeholder={placeholder}
              selectOnFocus={!multiline}
              multiline={multiline}
              onInput={eventValue => (defaultValue = eventValue)}
            />
          </ModalBody>
          <ModalFooter>
            <span className="flex gap-5">
              <Button
                id="confirm-button-YES"
                className="pointer"
                onClick={() => {
                  isOpenAtom.set(false);
                  resolvers.resolve(defaultValue);
                }}
              >
                {translateBase(BaseLocaleKey.ConfigAccept)}
              </Button>
              <Button
                id="confirm-button-NO"
                className="pointer"
                variant="destructive"
                onClick={() => {
                  resolvers.resolve(null);
                  isOpenAtom.set(false);
                }}
              >
                {translateBase(BaseLocaleKey.ScheduleCancel)}
              </Button>
            </span>
          </ModalFooter>
        </Modal>,
      );

      return resolvers.promise;
    },
    [setContent],
  );
};
