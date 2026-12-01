import { useActualRef } from '#shared/lib/hooks/useActualRef';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { cmEditorIDB } from '$cm+editor/shared/state/cmEditorIDB';
import { memo, useReducer, useState } from 'react';
import { makeRegExp } from 'regexpert';
import { EeStorePack } from 'shared/api';
import { itIt, itNIt } from 'shared/utils';
import { checkIsArray } from 'shared/utils/checkIs';
import { twMerge } from 'tailwind-merge';
import { CmEditorEERulesWordRadioRow } from './EERulesWordRadioRow';

type Props = {
  word: string;
  eeStore: EeStorePack;
  editedWordsRef: { current: EeStorePack };
  ignoredWordsSetRef: { current: Set<string> };
  setEditedWords: (setter: (words: EeStorePack) => EeStorePack) => void;
};

const forceUpdater = (prev: number) => prev + 1;

export const CmEditorEERulesWord = memo(function CmEditorEERulesWord({
  word,
  eeStore,
  setEditedWords,
  editedWordsRef,
  ignoredWordsSetRef,
}: Props) {
  const eeStoreRef = useActualRef(eeStore);
  const forceUpdate = useReducer(forceUpdater, 0)[1];
  const trackState = editedWordsRef.current[word] ?? eeStore[word];
  const [isIgnored, setIsIgnored] = useState(ignoredWordsSetRef.current.has(word));
  const parts = word.split(makeRegExp('/([а-дж-я]*е)/')).filter(itIt);
  const typesLine = checkIsArray(trackState) ? trackState : [trackState];
  const isVariated = checkIsArray(trackState) ? trackState.includes(0) : !trackState;

  return (
    <table className="my-5 text-[1.5em]">
      <tbody>
        <tr className="h-[3em]">
          {parts.map((part, parti) => (
            <th
              key={parti}
              className={trackState == null ? '' : 'text-xOK'}
            >
              {isVariated && <div>{part}</div>}
              <div>
                {part.endsWith('е') &&
                (checkIsArray(trackState)
                  ? typesLine[parti] === 2 || !typesLine[parti]
                  : !trackState || trackState === 2)
                  ? part.slice(0, -1) + 'ё'
                  : part}
              </div>
            </th>
          ))}

          {eeStoreRef.current[word] === undefined && (
            <th>
              <TheIconButton
                icon={isIgnored ? 'PlusSignCircle' : 'Cancel02'}
                className={twMerge('m-2', isIgnored ? 'text-xOK' : 'text-xKO')}
                onClick={() => {
                  cmEditorIDB.set.ignoredEESet(prev => {
                    const news = new Set(prev);

                    if (isIgnored) news.delete(word);
                    else news.add(word);

                    return news;
                  });

                  setIsIgnored(itNIt);

                  setEditedWords(prev => {
                    const news = { ...prev };
                    delete news[word];
                    return news;
                  });

                  forceUpdate();
                }}
              />
            </th>
          )}
        </tr>
        <CmEditorEERulesWordRadioRow
          word={word}
          parts={parts}
          typesLine={typesLine}
          trackState={trackState}
          isIgnored={isIgnored}
          eeStoreRef={eeStoreRef}
          setEditedWords={setEditedWords}
          forceUpdate={forceUpdate}
        />
      </tbody>
    </table>
  );
});
