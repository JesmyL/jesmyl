import React, { JSX, ReactNode } from 'react';
import { ChordTrack } from 'shared/api';
import { decodeChordTrack } from 'shared/utils/cm/com/chordTrack';
import { ChordInstrument, chordInstrumentOpenMidis } from 'shared/utils/cm/com/chordTrack.model';
import '../style/ChordCard.scss';
import { takeCmChordCardTrackWindow } from './takeChordTrackWindow.utils';

const leftMargin = 8;
// Базовая линия подписей ладов выше низа сетки на 3px, а цифры не имеют выносных элементов ниже неё,
// поэтому за сетку выступает только круглая точка маркера лада (радиус 2.5px): 2px оставляют ей лишь касание края —
// точка слегка срезается, но не висит в пустоте, и лад прижат к низу карточки.
const ladNumberBand = 2;

export const CmChordCardTracked = ({
  customContent,
  bottomPadding = 0,
  track,
  instrument = ChordInstrument.Guitar,
  fullGrid = false,
  additions,
}: {
  track?: ChordTrack | null;
  customContent?: (card: JSX.Element | null) => JSX.Element;
  bottomPadding?: number;
  instrument?: ChordInstrument;
  fullGrid?: boolean;
  additions?: (
    lads: number[],
    strings: number[],
    stringsCount: number,
    leftMargin: number,
    betweenStr: number,
    betweenLad: number,
    track: ChordTrack,
    mutes: number[],
    baseLad: number,
  ) => ReactNode;
}) => {
  if (!track) return customContent ? customContent(null) : null;

  const stringsCount = chordInstrumentOpenMidis[instrument].length;
  const strings: number[] = [];
  for (let stringPos = 1; stringPos <= stringsCount; stringPos++) strings.push(stringPos);

  const [baseLadStr, mutesStr] = ('' + track[0]).split('.');
  const baseLad = +baseLadStr;
  const betweenStr = 20 + baseLad * 0.3;
  const betweenLad = 80 - baseLad * 0.7;

  const mutes = !mutesStr ? [] : (mutesStr.split('').map(Number) ?? []);

  const { startCol, endCol } = fullGrid
    ? { startCol: 1, endCol: track.length > 4 ? track.length - 1 : 3 }
    : takeCmChordCardTrackWindow(track);

  const lads: number[] = [];
  for (let col = startCol; col <= endCol; col++) {
    if (fullGrid) {
      const trace = track[col];
      if (trace && trace > 0 && trace < 1) continue;
    }
    lads.push(col);
  }

  const stringLength = betweenLad * lads.length + 17;
  const showZeroLine = baseLad === 0 && (fullGrid || startCol === 1);
  const openStringFrets = fullGrid || showZeroLine ? [] : decodeChordTrack(track, instrument).frets;

  const card = (
    <svg
      className="chord-board"
      style={{
        width: stringLength,
        height: betweenStr * stringsCount + Math.max(bottomPadding, ladNumberBand),
      }}
    >
      {showZeroLine ? (
        <polyline
          // zero line
          points={`2,0 2,${betweenStr * stringsCount}`}
          className="chord-zero-line"
        />
      ) : (
        <polyline
          points={`${leftMargin},0 ${leftMargin},${betweenStr * stringsCount}`}
          className="chord-lad"
        />
      )}
      {lads.map((col, ladPosi) => {
        const x = leftMargin + (col - startCol + 1) * betweenLad;
        const ladNum = fullGrid ? ladPosi + baseLad + 1 : col + baseLad;
        const markDotX = x - betweenLad / 2;
        const markDotY = betweenStr * stringsCount;

        return (
          <React.Fragment key={col}>
            <polyline
              points={`${x},0 ${x},${betweenStr * stringsCount}`}
              className="chord-lad"
            />
            {(ladNum === 5 || ladNum === 7 || ladNum === 9 || ladNum === 15 || ladNum === 17) && (
              <polyline
                points={`${markDotX},${markDotY} ${markDotX},${markDotY}`}
                className="chord-lad-mark"
              />
            )}
            {ladNum === 12 && (
              <>
                <polyline
                  points={`${markDotX - 4},${markDotY} ${markDotX - 4},${markDotY}`}
                  className="chord-lad-mark"
                />
                <polyline
                  points={`${markDotX + 4},${markDotY} ${markDotX + 4},${markDotY}`}
                  className="chord-lad-mark"
                />
              </>
            )}
            <text
              className="chord-lad-number"
              x={x - (ladNum < 10 ? 20 : 38)}
              y={betweenStr * stringsCount - 3}
            >
              {ladNum}
            </text>
          </React.Fragment>
        );
      })}
      {additions?.(lads, strings, stringsCount, leftMargin, betweenStr, betweenLad, track, mutes, baseLad)}
      {strings.map(stringPos => {
        const y = betweenStr * stringPos - betweenStr / 2;

        return (
          <React.Fragment key={stringPos}>
            <polyline
              points={`0,${y} ${stringLength},${y}`}
              className="chord-string"
              strokeWidth={0.5 + stringPos / 5}
            />
            {mutes.includes(stringPos) && (
              <text
                className="mute-string-indicator"
                x={leftMargin - 5}
                y={y + 4}
              >
                &times;
              </text>
            )}
            {openStringFrets[stringPos - 1] === 0 && (
              <circle
                className="chord-open-marker"
                cx={leftMargin - 5}
                cy={y}
                r={3}
              />
            )}
          </React.Fragment>
        );
      })}

      {track.map((trace, tracei) => {
        if (tracei === 0 || !trace || (trace > 0 && trace < 1)) return null;
        const x = leftMargin + ((tracei - startCol) * betweenLad + betweenLad / 2);
        if (trace < 0) {
          const [startStr, finishStr] = ('' + -trace).split('');
          const start = finishStr ? +startStr : 1;
          const finish = trace === -1 ? stringsCount : finishStr ? +finishStr : +startStr;
          const runs: number[][] = [];

          for (let string = start; string <= finish; string++) {
            if (mutes.includes(string)) continue;

            const lastRun = runs[runs.length - 1];
            if (lastRun && lastRun[lastRun.length - 1] === string - 1) lastRun.push(string);
            else runs.push([string]);
          }

          return runs.map(run => {
            const first = run[0];
            const last = run[run.length - 1];

            return (
              <polyline
                key={`${tracei}-${first}`}
                className="chord-point"
                points={`${x},${betweenStr / 2 + betweenStr * (first - 1)} ${x},${betweenStr * last - betweenStr / 2}`}
              />
            );
          });
        }

        return [('' + trace).split('')].flat().map(pos => {
          const y = betweenStr * +pos - betweenStr / 2;
          return (
            <polyline
              key={pos}
              className="chord-point"
              points={`${x},${y} ${x},${y}`}
            />
          );
        });
      })}
    </svg>
  );

  return customContent ? customContent(card) : card;
};
