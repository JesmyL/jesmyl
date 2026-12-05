import { makeCmEditorComTabRpLineChords } from './makeLineChords';

const chords = (vowels: number[], labels: string[], positions: number[] | nil, textLength: number) =>
  makeCmEditorComTabRpLineChords(vowels, labels, positions, textLength).map(
    ({ offset, label }) => `${offset}:${label}`,
  );

describe('rp line chords', () => {
  it('maps labels onto the chorded vowel ordinals only', () => {
    expect(chords([0, 2, 5, 8], ['A', 'B'], [1, 3], 9)).toEqual(['2:A', '8:B']);
  });

  it('renders no chords without saved positions', () => {
    expect(chords([0, 2], ['A', 'B'], null, 3)).toEqual([]);
  });

  it('renders the pre-chord before the first character', () => {
    expect(chords([2, 5], ['P', 'A'], [-1, 1], 6)).toEqual(['0:P', '5:A']);
  });

  it('renders the post-chord after the last character with the last label', () => {
    expect(chords([2, 5], ['A', 'M', 'Z'], [0, -2], 6)).toEqual(['2:A', '6:Z']);
  });

  it('shifts vowel labels by one when the pre-chord is present', () => {
    expect(chords([0, 2], ['P', 'A', 'B'], [-1, 0, 1], 3)).toEqual(['0:P', '0:A', '2:B']);
    expect(chords([0, 2], ['A', 'B'], [0, 1], 3)).toEqual(['0:A', '2:B']);
  });
});
