import { describe, expect, it } from 'vitest';
import { takeCmComTextReplacementBareNumericBackrefs } from './takeBareNumericBackrefs';
import { takeCmComTextReplacementBareNumericRefs } from './takeBareNumericRefs';

const namedGroups = new Map([
  ['кот', 1],
  ['пёс', 2],
]);

describe('bare numeric references to named groups', () => {
  it('finds bare replace references bound in ng ordered by number', () => {
    expect(takeCmComTextReplacementBareNumericRefs('$2 $1 $1', namedGroups)).toEqual([
      { ref: '$1', name: 'кот' },
      { ref: '$2', name: 'пёс' },
    ]);
  });

  it('ignores unmapped numbers, named references and escaped dollar', () => {
    expect(takeCmComTextReplacementBareNumericRefs('$3 $<кот> $$1 $$', namedGroups)).toEqual([]);
    expect(takeCmComTextReplacementBareNumericRefs('$2 $<пёс> $1 $3', namedGroups)).toEqual([
      { ref: '$1', name: 'кот' },
      { ref: '$2', name: 'пёс' },
    ]);
    expect(takeCmComTextReplacementBareNumericRefs('$$$1', namedGroups)).toEqual([{ ref: '$1', name: 'кот' }]);
  });

  it('finds bare regexp backreferences bound in ng ordered by number', () => {
    expect(takeCmComTextReplacementBareNumericBackrefs('\\2\\1\\1', namedGroups)).toEqual([
      { ref: '\\1', name: 'кот' },
      { ref: '\\2', name: 'пёс' },
    ]);
  });

  it('ignores unmapped numbers, named backreferences, classes and escapes', () => {
    expect(takeCmComTextReplacementBareNumericBackrefs('\\3 \\k<кот> \\\\1 [\\1]', namedGroups)).toEqual([]);
    expect(takeCmComTextReplacementBareNumericBackrefs('\\2 \\k<пёс> \\1 \\3', namedGroups)).toEqual([
      { ref: '\\1', name: 'кот' },
      { ref: '\\2', name: 'пёс' },
    ]);
  });
});
