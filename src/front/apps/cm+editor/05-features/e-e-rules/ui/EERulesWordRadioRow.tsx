import { IconCheckbox } from '#shared/ui/the-icon/IconCheckbox';
import { makeRegExp } from 'regexpert';
import { EeStorePack } from 'shared/api';
import { checkIsArray } from 'shared/utils/checkIs';
import { checkIsEq } from 'shared/utils/checkIsEq';

const radioTitles = ['е/ё', 'е!!', 'ё!!'].map((typeName, type) => <div key={type}>{typeName}</div>);

const textAlignStyle = { textAlign: 'right' } as const;

type Props = {
  word: string;
  parts: string[];
  typesLine: (number | undefined)[];
  trackState: number | number[] | undefined;
  isIgnored: boolean;
  eeStoreRef: { current: EeStorePack };
  setEditedWords: (setter: (words: EeStorePack) => EeStorePack) => void;
  forceUpdate: () => void;
};

export const CmEditorEERulesWordRadioRow = ({
  word,
  parts,
  typesLine,
  trackState,
  isIgnored,
  eeStoreRef,
  setEditedWords,
  forceUpdate,
}: Props) => (
  <tr className={isIgnored ? 'disabled' : ''}>
    {parts.map((part, parti) => (
      <td
        key={parti}
        style={textAlignStyle}
      >
        <div className="flex custom-align-items flex-col items-end justify-between [&>*]:my-[.2em]">
          {part.endsWith('е') &&
            radioTitles.map((type, typei) => (
              <IconCheckbox
                key={typei}
                className="text-[.5em]"
                checked={typesLine[parti] === typei}
                disabled={typesLine[parti] === typei}
                prefix={type}
                onChange={() => {
                  let track = Array.isArray(trackState) ? trackState.slice(0) : trackState;
                  const eLength = word.match(makeRegExp('/е/g'))?.length || 0;

                  if (trackState == null) {
                    if (eLength > 1) {
                      track = '.'
                        .repeat(eLength)
                        .split('')
                        .map(() => 1);

                      track[parti] = typei;
                    } else track = typei;
                  } else {
                    if (eLength > 1) (track as number[])[parti] = typei;
                    else track = typei;
                  }

                  if (typei === 2 && checkIsArray(track)) {
                    track = track.map(trace => (trace === 2 ? 1 : trace));
                    track[parti] = typei;
                  }

                  forceUpdate();

                  setEditedWords(prev => {
                    if (checkIsEq(eeStoreRef.current[word], track)) {
                      const news = { ...prev };
                      delete news[word];
                      return news;
                    } else {
                      return { ...prev, [word]: track };
                    }
                  });
                }}
              />
            ))}
        </div>
      </td>
    ))}
  </tr>
);
