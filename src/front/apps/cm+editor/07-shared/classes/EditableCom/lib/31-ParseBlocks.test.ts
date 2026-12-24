import { Langi } from 'shared/api';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { LocaleDynamic } from 'shared/model/+locale/dynamic';
import { setAllDynamicLocalesProvider } from 'shared/utils/locale/dynamic';
import { CmComBlockKindKey } from 'shared/values/cm/block-kinds/BlockKind.model';
import { describe, expect, it, vi } from 'vitest';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';

vi.hoisted(() => {
  window.matchMedia = () =>
    ({
      matches: false,
      media: '',
      onchange: null,
      addListener() {},
      removeListener() {},
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
});

vi.mock('$cm+editor/shared/lib/cm-editor.tsjrpc.methods', () => ({
  cmEditComClientTsjrpcMethods: {
    changeChordBlock: () => {},
    changeTextBlock: () => {},
    removeNL_v1: () => {},
    switchNLBr_v1: () => {},
    switchNLWord_v1: () => {},
  },
}));

const localeStub = {
  [DynLocaleKey.CmComKindTags]: {
    [CmComBlockKindKey.One]: ['куплет'],
    [CmComBlockKindKey.Two]: ['припев'],
  },
} as LocaleDynamic<Langi>;

setAllDynamicLocalesProvider(() => [localeStub]);

describe('EditableCom.parseBlocks', () => {
  it('keeps chordless block texts and puts a single A chord', () => {
    const value = `Куплет 1: 
Вот волхвы с востока идут
Взяв дары, не глядя на труд.
Чрез пустыню к Божью Сыну
Долгий свершают путь.

Припев:     
О, чудная волхвов звезда
Ты светила им тогда
Просвещая, ободряя
Нас веди к ногам Христа

Куплет 2: 
В Вифлееме Царь нам рожден! 
Золотом почту Его трон.`;

    const { com, errors } = EditableCom.parseBlocks(value);

    expect(errors.length).toBe(0);
    expect(com.c).toEqual(['A']);
    expect(com.t.length).toBe(3);
    expect(com.o.length).toBe(3);
    com.o.forEach(ord => {
      if (ord.t !== undefined) expect(ord.c).toBe(0);
    });
  });

  it('keeps the whole chorded block text in one entry', () => {
    const value = `Куплет 1:
Am            Dm
Вот строка текста первая
Вот строка текста вторая

Припев:
G            C
Вот припев текст первый
Вот припев текст второй`;

    const { com, errors } = EditableCom.parseBlocks(value);

    expect(errors.length).toBe(0);
    expect(com.c).toEqual(['Am Dm', 'G C']);
    expect(com.t).toEqual([
      'Вот строка текста первая\nВот строка текста вторая',
      'Вот припев текст первый\nВот припев текст второй',
    ]);
    expect(com.o.length).toBe(2);
  });

  it('keeps chordless chorus with a chorded verse', () => {
    const value = `Куплет 1:
Am            Dm
Первая строка куплета
Вторая строка куплета

Припев:
Текст припева без аккордов`;

    const { com } = EditableCom.parseBlocks(value);

    expect(com.c).toEqual(['Am Dm']);
    expect(com.t).toEqual(['Первая строка куплета\nВторая строка куплета', 'Текст припева без аккордов']);
    expect(com.o.length).toBe(2);
  });

  it('keeps a standalone chords block', () => {
    const value = `Am Dm
G C

Вот текст блока`;

    const { com } = EditableCom.parseBlocks(value);

    expect(com.c).toEqual(['Am Dm\nG C']);
    expect(com.t.length).toBe(1);
    expect(com.o.length).toBe(2);
  });

  it('keeps a chordless block without a donor when another chord block exists', () => {
    const value = `Куплет 1:
Em H7 Em
Первая строка текста
Вторая строка текста

Текст без заголовка
Ещё строка текста`;

    const { com, errors } = EditableCom.parseBlocks(value);

    expect(errors.length).toBe(0);
    expect(com.c).toEqual(['Em H7 Em']);
    expect(com.t).toEqual(['Первая строка текста\nВторая строка текста', 'Текст без заголовка\nЕщё строка текста']);
    expect(com.o.length).toBe(2);
    expect(com.o[0].c).toBe(0);
    expect(com.o[1].c).toBeUndefined();
  });

  it('keeps a chordless block before a chorded block without an A chord', () => {
    const value = `Текст без заголовка
Ещё строка текста

Куплет 1:
Em H7 Em
Первая строка
Вторая строка`;

    const { com, errors } = EditableCom.parseBlocks(value);

    expect(errors.length).toBe(0);
    expect(com.c).toEqual(['Em H7 Em']);
    expect(com.t.length).toBe(2);
    expect(com.o.length).toBe(2);
    expect(com.o[0].c).toBeUndefined();
    expect(com.o[1].c).toBe(0);
  });

  it('keeps same-style inheritance for a chordless verse after a chorded verse', () => {
    const value = `Куплет 1:
Em H7 Em
Первая строка

Куплет 2:
Вторая строка без аккордов`;

    const { com } = EditableCom.parseBlocks(value);

    expect(com.c).toEqual(['Em H7 Em']);
    expect(com.t.length).toBe(2);
    expect(com.o.length).toBe(2);
    expect(com.o[0].c).toBe(0);
    expect(com.o[1].c).toBe(0);
  });

  it('keeps an earlier chordless verse without inheritance from a later chorded verse', () => {
    const value = `Куплет 2:
Первая строка без аккордов

Куплет 1:
Em H7 Em
Вторая строка`;

    const { com } = EditableCom.parseBlocks(value);

    expect(com.c).toEqual(['Em H7 Em']);
    expect(com.t.length).toBe(2);
    expect(com.o.length).toBe(2);
    expect(com.o[0].c).toBeUndefined();
    expect(com.o[1].c).toBe(0);
  });

  it('puts a single A chord when there are no chord blocks at all', () => {
    const { com } = EditableCom.parseBlocks(`Первый текстовый блок

Второй текстовый блок`);

    expect(com.c).toEqual(['A']);
    expect(com.t.length).toBe(2);
    expect(com.o.length).toBe(2);
  });

  it('keeps a chords block with a title', () => {
    const value = `Припев:
Am Dm
G C`;

    const { com } = EditableCom.parseBlocks(value);

    expect(com.c).toEqual(['Am Dm\nG C']);
    expect(com.t).toEqual(['']);
    expect(com.o.length).toBe(1);
  });

  it('detects a chord line with a bracket-wrapped chord and keeps it as typed', () => {
    const { com } = EditableCom.parseBlocks('G            C       G  (H7)');

    expect(com.c).toEqual(['G C G (H7)']);
    expect(com.t).toEqual(['']);
    expect(com.o.length).toBe(1);
  });

  it.each(['(H7)', '[Am]', '{H7}'])('detects a standalone bracket-wrapped chord %s', chord => {
    const { com } = EditableCom.parseBlocks(chord);

    expect(com.c).toEqual([chord]);
    expect(com.t).toEqual(['']);
    expect(com.o.length).toBe(1);
  });

  it('keeps a slavic line with a bracket word as text', () => {
    const { com } = EditableCom.parseBlocks(`G C
Припев (2 раза)`);

    expect(com.c).toEqual(['G C']);
    expect(com.t).toEqual(['Припев (2 раза)']);
  });

  it('keeps a lowercase english lyric line as text', () => {
    const { com } = EditableCom.parseBlocks(`G C
praise the lord`);

    expect(com.c).toEqual(['G C']);
    expect(com.t).toHaveLength(1);
  });
});
