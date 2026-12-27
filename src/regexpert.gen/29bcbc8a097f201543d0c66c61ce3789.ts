/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-namespace */
import('../shared/utils/cm/com/const');

namespace N29bcbc8a097f201543d0c66c61ce3789_1 {
  type $0 = string; // U1;
  type $simpleChord = `${U2}${U4 | ''}${number | ``}`;
  type $lightModificators =
    | `+`
    | `aug`
    | U7
    | `${number | ``}maj${U8}sus4`
    | U9
    | `${U11}no5`
    | `${number | ``}${U12}${U13 | ''}`
    | `${number | ``}dim${`7` | ''}`
    | `${number | ``}add${U14}`
    | `${number | ``}sus${U15 | ''}`
    | `${U16}${U17 | ''}`;
  type $hardModificators = U18;
  type $bassChord = `/${U24}`;
  type $repeats = U25 | '';
  type $simpleChord_lastRepeat = `${U27}${U29 | ''}${number | ``}`;
  type $lightModificators_lastRepeat =
    | `+`
    | `aug`
    | U32
    | `${number | ``}maj${U33}sus4`
    | U34
    | `${U36}no5`
    | `${number | ``}${U37}${U38 | ''}`
    | `${number | ``}dim${`7` | ''}`
    | `${number | ``}add${U39}`
    | `${number | ``}sus${U40 | ''}`
    | `${U41}${U42 | ''}`;
  type $hardModificators_lastRepeat = U43;

  type U1 = string; // `${`|` | ''}${OptRepeatingString<`.`>}${`-` | ''}${$simpleChord}${$lightModificators | ''}${$hardModificators | ''}${$bassChord | ''}${$repeats}${`|` | ''}` | `.`;
  type U2 = U3;
  type U3 = `${string}${`#` | ''}` | `${string}`;
  type U4 = `m${U5}`;
  type U5 = LookaheadAssertion<`${U6}no5`>;
  type U6 = `${number}` | `1${number}`;
  type U7 = `alt7` | `7alt`;
  type U8 = `7` | `9`;
  type U9 = `mb6` | `${number | ``}m${U10 | ''}b6`;
  type U10 = U8;
  type U11 = `${number}` | `1${number}`;
  type U12 = `min` | `maj`;
  type U13 = `${number}` | `1${number}`;
  type U14 = `${number}` | `1${number}`;
  type U15 = `24` | `4add9` | `4/6` | `2` | `4`;
  type U16 = `${number}` | `1${number}`;
  type U17 = `/${number}`;
  type U18 = `${U19 | ''}${U20 | ''}${U21 | ''}${U22 | ''}${U23 | ''}`;
  type U19 = `${string}5`;
  type U20 = `${string}7`;
  type U21 = `${string}9`;
  type U22 = `${string}11`;
  type U23 = `${string}13`;
  type U24 = `${string}${`#` | ''}` | `${string}`;
  type U25 =
    | `${U26}${$simpleChord_lastRepeat}${$lightModificators_lastRepeat | ''}${$hardModificators_lastRepeat | ''}${U49 | ''}`
    | `${`.` | ''}-.`;
  type U26 = `${RepeatingString<`.`>}${`-` | ''}` | `-`;
  type U27 = U28;
  type U28 = `${string}${`#` | ''}` | `${string}`;
  type U29 = `m${U30}`;
  type U30 = LookaheadAssertion<`${U31}no5`>;
  type U31 = `${number}` | `1${number}`;
  type U32 = U7;
  type U33 = U8;
  type U34 = `mb6` | `${number | ``}m${U35 | ''}b6`;
  type U35 = U8;
  type U36 = `${number}` | `1${number}`;
  type U37 = U12;
  type U38 = `${number}` | `1${number}`;
  type U39 = `${number}` | `1${number}`;
  type U40 = U15;
  type U41 = `${number}` | `1${number}`;
  type U42 = `/${number}`;
  type U43 = `${U44 | ''}${U45 | ''}${U46 | ''}${U47 | ''}${U48 | ''}`;
  type U44 = `${string}5`;
  type U45 = `${string}7`;
  type U46 = `${string}9`;
  type U47 = `${string}11`;
  type U48 = `${string}13`;
  type U49 = `/${U50}`;
  type U50 = `${string}${`#` | ''}` | `${string}`;

  export interface I
    extends Record<
      `/^(?:\\|?\\.*-?(?<simpleChord>(?:(?:[ACDFG]#?|[EH]))(?:m(?!(?:[279]|1[13])no5))?[247]?)(?<lightModificators>\\+|aug|(?:alt7|7alt)|\\d{0,2}maj(?:7|9)sus4|(?:mb6|\\d{0,2}m(?:7|9)?b6)|(?:[279]|1[13])no5|\\d{0,2}(?:min|maj)(?:[79]|1[13])?|\\d{0,2}dim7?|\\d{0,2}add(?:[2469]|1[13])|\\d{0,2}sus(?:24|4add9|4/6|2|4)?|(?:[2-79]|1[13])(?:/\\d{1,2})?)?(?<hardModificators>(?:(?:[#b]5)?(?:[#b]7)?(?:[#b]9)?(?:[#b]11)?(?:[#b]13)?))?(?<bassChord>/(?:[ACDFG]#?|[EH]))?(?<repeats>(?:(?:\\.+-?|-)(?<simpleChord>(?:(?:[ACDFG]#?|[EH]))(?:m(?!(?:[279]|1[13])no5))?[247]?)(?<lightModificators>\\+|aug|(?:alt7|7alt)|\\d{0,2}maj(?:7|9)sus4|(?:mb6|\\d{0,2}m(?:7|9)?b6)|(?:[279]|1[13])no5|\\d{0,2}(?:min|maj)(?:[79]|1[13])?|\\d{0,2}dim7?|\\d{0,2}add(?:[2469]|1[13])|\\d{0,2}sus(?:24|4add9|4/6|2|4)?|(?:[2-79]|1[13])(?:/\\d{1,2})?)?(?<hardModificators>(?:(?:[#b]5)?(?:[#b]7)?(?:[#b]9)?(?:[#b]11)?(?:[#b]13)?))?(?:/(?:[ACDFG]#?|[EH]))?|\\.?-\\.)*)\\|?|\\.)$/`,
      {
        $0: $0;
        simpleChord?: $simpleChord;
        lightModificators?: $lightModificators;
        hardModificators?: $hardModificators;
        bassChord?: $bassChord;
        repeats?: $repeats;
        simpleChord_lastRepeat?: $simpleChord_lastRepeat;
        lightModificators_lastRepeat?: $lightModificators_lastRepeat;
        hardModificators_lastRepeat?: $hardModificators_lastRepeat;
      }
    > {
    '': '';
  }
}

namespace N29bcbc8a097f201543d0c66c61ce3789_2 {
  type $0 = string; // `${$simpleChord}${$lightModificators | ''}${$hardModificators | ''}${U23 | ''}`;
  type $simpleChord = `${U1}${U3 | ''}${number | ``}`;
  type $lightModificators =
    | `+`
    | `aug`
    | U6
    | `${number | ``}maj${U7}sus4`
    | U8
    | `${U10}no5`
    | `${number | ``}${U11}${U12 | ''}`
    | `${number | ``}dim${`7` | ''}`
    | `${number | ``}add${U13}`
    | `${number | ``}sus${U14 | ''}`
    | `${U15}${U16 | ''}`;
  type $hardModificators = U17;
  type $simpleChord_bass = `${U24}${U26 | ''}${number | ``}`;
  type $lightModificators_bass =
    | `+`
    | `aug`
    | U29
    | `${number | ``}maj${U30}sus4`
    | U31
    | `${U33}no5`
    | `${number | ``}${U34}${U35 | ''}`
    | `${number | ``}dim${`7` | ''}`
    | `${number | ``}add${U36}`
    | `${number | ``}sus${U37 | ''}`
    | `${U38}${U39 | ''}`;
  type $hardModificators_bass = U40;

  type U1 = U2;
  type U2 = `${string}${`#` | ''}` | `${string}`;
  type U3 = `m${U4}`;
  type U4 = LookaheadAssertion<`${U5}no5`>;
  type U5 = `${number}` | `1${number}`;
  type U6 = `alt7` | `7alt`;
  type U7 = `7` | `9`;
  type U8 = `mb6` | `${number | ``}m${U9 | ''}b6`;
  type U9 = U7;
  type U10 = `${number}` | `1${number}`;
  type U11 = `min` | `maj`;
  type U12 = `${number}` | `1${number}`;
  type U13 = `${number}` | `1${number}`;
  type U14 = `24` | `4add9` | `4/6` | `2` | `4`;
  type U15 = `${number}` | `1${number}`;
  type U16 = `/${number}`;
  type U17 = `${U18 | ''}${U19 | ''}${U20 | ''}${U21 | ''}${U22 | ''}`;
  type U18 = `${string}5`;
  type U19 = `${string}7`;
  type U20 = `${string}9`;
  type U21 = `${string}11`;
  type U22 = `${string}13`;
  type U23 = `/${$simpleChord_bass}${$lightModificators_bass | ''}${$hardModificators_bass | ''}`;
  type U24 = U25;
  type U25 = `${string}${`#` | ''}` | `${string}`;
  type U26 = `m${U27}`;
  type U27 = LookaheadAssertion<`${U28}no5`>;
  type U28 = `${number}` | `1${number}`;
  type U29 = U6;
  type U30 = U7;
  type U31 = `mb6` | `${number | ``}m${U32 | ''}b6`;
  type U32 = U7;
  type U33 = `${number}` | `1${number}`;
  type U34 = U11;
  type U35 = `${number}` | `1${number}`;
  type U36 = `${number}` | `1${number}`;
  type U37 = U14;
  type U38 = `${number}` | `1${number}`;
  type U39 = `/${number}`;
  type U40 = `${U41 | ''}${U42 | ''}${U43 | ''}${U44 | ''}${U45 | ''}`;
  type U41 = `${string}5`;
  type U42 = `${string}7`;
  type U43 = `${string}9`;
  type U44 = `${string}11`;
  type U45 = `${string}13`;

  export interface I
    extends Record<
      `/^(?<simpleChord>(?:(?:[ACDFG]#?|[EH]))(?:m(?!(?:[279]|1[13])no5))?[247]?)(?<lightModificators>\\+|aug|(?:alt7|7alt)|\\d{0,2}maj(?:7|9)sus4|(?:mb6|\\d{0,2}m(?:7|9)?b6)|(?:[279]|1[13])no5|\\d{0,2}(?:min|maj)(?:[79]|1[13])?|\\d{0,2}dim7?|\\d{0,2}add(?:[2469]|1[13])|\\d{0,2}sus(?:24|4add9|4/6|2|4)?|(?:[2-79]|1[13])(?:/\\d{1,2})?)?(?<hardModificators>(?:(?:[#b]5)?(?:[#b]7)?(?:[#b]9)?(?:[#b]11)?(?:[#b]13)?))?(?:/(?<simpleChord>(?:(?:[ACDFG]#?|[EH]))(?:m(?!(?:[279]|1[13])no5))?[247]?)(?<lightModificators>\\+|aug|(?:alt7|7alt)|\\d{0,2}maj(?:7|9)sus4|(?:mb6|\\d{0,2}m(?:7|9)?b6)|(?:[279]|1[13])no5|\\d{0,2}(?:min|maj)(?:[79]|1[13])?|\\d{0,2}dim7?|\\d{0,2}add(?:[2469]|1[13])|\\d{0,2}sus(?:24|4add9|4/6|2|4)?|(?:[2-79]|1[13])(?:/\\d{1,2})?)?(?<hardModificators>(?:(?:[#b]5)?(?:[#b]7)?(?:[#b]9)?(?:[#b]11)?(?:[#b]13)?))?)?$/`,
      {
        $0: $0;
        simpleChord: $simpleChord;
        lightModificators?: $lightModificators;
        hardModificators?: $hardModificators;
        simpleChord_bass: $simpleChord_bass;
        lightModificators_bass?: $lightModificators_bass;
        hardModificators_bass?: $hardModificators_bass;
      }
    > {
    '': '';
  }
}

namespace N29bcbc8a097f201543d0c66c61ce3789_3 {
  type $0 = string; // `${$simpleChord}${$lightModificators | ''}${$hardModificators | ''}${U22 | ''}`;
  type $simpleChord = `${U1}${U2 | ''}${number | ``}`;
  type $lightModificators =
    | `+`
    | `aug`
    | U5
    | `${number | ``}maj${U6}sus4`
    | U7
    | `${U9}no5`
    | `${number | ``}${U10}${U11 | ''}`
    | `${number | ``}dim${`7` | ''}`
    | `${number | ``}add${U12}`
    | `${number | ``}sus${U13 | ''}`
    | `${U14}${U15 | ''}`;
  type $hardModificators = U16;
  type $simpleChord_bass = `${U23}${U24 | ''}${number | ``}`;
  type $lightModificators_bass =
    | `+`
    | `aug`
    | U27
    | `${number | ``}maj${U28}sus4`
    | U29
    | `${U31}no5`
    | `${number | ``}${U32}${U33 | ''}`
    | `${number | ``}dim${`7` | ''}`
    | `${number | ``}add${U34}`
    | `${number | ``}sus${U35 | ''}`
    | `${U36}${U37 | ''}`;
  type $hardModificators_bass = U38;

  type U1 = `${string}${string}${`${string}` | ''}`;
  type U2 = `m${U3}`;
  type U3 = LookaheadAssertion<`${U4}no5`>;
  type U4 = `${number}` | `1${number}`;
  type U5 = `alt7` | `7alt`;
  type U6 = `7` | `9`;
  type U7 = `mb6` | `${number | ``}m${U8 | ''}b6`;
  type U8 = U6;
  type U9 = `${number}` | `1${number}`;
  type U10 = `min` | `maj`;
  type U11 = `${number}` | `1${number}`;
  type U12 = `${number}` | `1${number}`;
  type U13 = `24` | `4add9` | `4/6` | `2` | `4`;
  type U14 = `${number}` | `1${number}`;
  type U15 = `/${number}`;
  type U16 = `${U17 | ''}${U18 | ''}${U19 | ''}${U20 | ''}${U21 | ''}`;
  type U17 = `${string}5`;
  type U18 = `${string}7`;
  type U19 = `${string}9`;
  type U20 = `${string}11`;
  type U21 = `${string}13`;
  type U22 = `/${$simpleChord_bass}${$lightModificators_bass | ''}${$hardModificators_bass | ''}`;
  type U23 = `${string}${string}${`${string}` | ''}`;
  type U24 = `m${U25}`;
  type U25 = LookaheadAssertion<`${U26}no5`>;
  type U26 = `${number}` | `1${number}`;
  type U27 = U5;
  type U28 = U6;
  type U29 = `mb6` | `${number | ``}m${U30 | ''}b6`;
  type U30 = U6;
  type U31 = `${number}` | `1${number}`;
  type U32 = U10;
  type U33 = `${number}` | `1${number}`;
  type U34 = `${number}` | `1${number}`;
  type U35 = U13;
  type U36 = `${number}` | `1${number}`;
  type U37 = `/${number}`;
  type U38 = `${U39 | ''}${U40 | ''}${U41 | ''}${U42 | ''}${U43 | ''}`;
  type U39 = `${string}5`;
  type U40 = `${string}7`;
  type U41 = `${string}9`;
  type U42 = `${string}11`;
  type U43 = `${string}13`;

  export interface I
    extends Record<
      `/^(?<simpleChord>(?:[A-H][#b]?)(?:m(?!(?:[279]|1[13])no5))?[247]?)(?<lightModificators>\\+|aug|(?:alt7|7alt)|\\d{0,2}maj(?:7|9)sus4|(?:mb6|\\d{0,2}m(?:7|9)?b6)|(?:[279]|1[13])no5|\\d{0,2}(?:min|maj)(?:[79]|1[13])?|\\d{0,2}dim7?|\\d{0,2}add(?:[2469]|1[13])|\\d{0,2}sus(?:24|4add9|4/6|2|4)?|(?:[2-79]|1[13])(?:/\\d{1,2})?)?(?<hardModificators>(?:(?:[#b]5)?(?:[#b]7)?(?:[#b]9)?(?:[#b]11)?(?:[#b]13)?))?(?:/(?<simpleChord>(?:[A-H][#b]?)(?:m(?!(?:[279]|1[13])no5))?[247]?)(?<lightModificators>\\+|aug|(?:alt7|7alt)|\\d{0,2}maj(?:7|9)sus4|(?:mb6|\\d{0,2}m(?:7|9)?b6)|(?:[279]|1[13])no5|\\d{0,2}(?:min|maj)(?:[79]|1[13])?|\\d{0,2}dim7?|\\d{0,2}add(?:[2469]|1[13])|\\d{0,2}sus(?:24|4add9|4/6|2|4)?|(?:[2-79]|1[13])(?:/\\d{1,2})?)?(?<hardModificators>(?:(?:[#b]5)?(?:[#b]7)?(?:[#b]9)?(?:[#b]11)?(?:[#b]13)?))?)?$/`,
      {
        $0: $0;
        simpleChord: $simpleChord;
        lightModificators?: $lightModificators;
        hardModificators?: $hardModificators;
        simpleChord_bass: $simpleChord_bass;
        lightModificators_bass?: $lightModificators_bass;
        hardModificators_bass?: $hardModificators_bass;
      }
    > {
    '': '';
  }
}

namespace N29bcbc8a097f201543d0c66c61ce3789_4 {
  type $0 = string; // `${$simpleChord}${$lightModificators | ''}${$hardModificators | ''}${U23 | ''}`;
  type $simpleChord = `${U1}${U3 | ''}${number | ``}`;
  type $lightModificators =
    | `+`
    | `aug`
    | U6
    | `${number | ``}maj${U7}sus4`
    | U8
    | `${U10}no5`
    | `${number | ``}${U11}${U12 | ''}`
    | `${number | ``}dim${`7` | ''}`
    | `${number | ``}add${U13}`
    | `${number | ``}sus${U14 | ''}`
    | `${U15}${U16 | ''}`;
  type $hardModificators = U17;
  type $simpleChord_bass = `${U24}${U26 | ''}${number | ``}`;
  type $lightModificators_bass =
    | `+`
    | `aug`
    | U29
    | `${number | ``}maj${U30}sus4`
    | U31
    | `${U33}no5`
    | `${number | ``}${U34}${U35 | ''}`
    | `${number | ``}dim${`7` | ''}`
    | `${number | ``}add${U36}`
    | `${number | ``}sus${U37 | ''}`
    | `${U38}${U39 | ''}`;
  type $hardModificators_bass = U40;

  type U1 = U2 | `B`;
  type U2 = `${string}${`#` | ''}` | `${string}`;
  type U3 = `m${U4}`;
  type U4 = LookaheadAssertion<`${U5}no5`>;
  type U5 = `${number}` | `1${number}`;
  type U6 = `alt7` | `7alt`;
  type U7 = `7` | `9`;
  type U8 = `mb6` | `${number | ``}m${U9 | ''}b6`;
  type U9 = U7;
  type U10 = `${number}` | `1${number}`;
  type U11 = `min` | `maj`;
  type U12 = `${number}` | `1${number}`;
  type U13 = `${number}` | `1${number}`;
  type U14 = `24` | `4add9` | `4/6` | `2` | `4`;
  type U15 = `${number}` | `1${number}`;
  type U16 = `/${number}`;
  type U17 = `${U18 | ''}${U19 | ''}${U20 | ''}${U21 | ''}${U22 | ''}`;
  type U18 = `${string}5`;
  type U19 = `${string}7`;
  type U20 = `${string}9`;
  type U21 = `${string}11`;
  type U22 = `${string}13`;
  type U23 = `/${$simpleChord_bass}${$lightModificators_bass | ''}${$hardModificators_bass | ''}`;
  type U24 = U25 | `B`;
  type U25 = `${string}${`#` | ''}` | `${string}`;
  type U26 = `m${U27}`;
  type U27 = LookaheadAssertion<`${U28}no5`>;
  type U28 = `${number}` | `1${number}`;
  type U29 = U6;
  type U30 = U7;
  type U31 = `mb6` | `${number | ``}m${U32 | ''}b6`;
  type U32 = U7;
  type U33 = `${number}` | `1${number}`;
  type U34 = U11;
  type U35 = `${number}` | `1${number}`;
  type U36 = `${number}` | `1${number}`;
  type U37 = U14;
  type U38 = `${number}` | `1${number}`;
  type U39 = `/${number}`;
  type U40 = `${U41 | ''}${U42 | ''}${U43 | ''}${U44 | ''}${U45 | ''}`;
  type U41 = `${string}5`;
  type U42 = `${string}7`;
  type U43 = `${string}9`;
  type U44 = `${string}11`;
  type U45 = `${string}13`;

  export interface I
    extends Record<
      `/^(?<simpleChord>(?:(?:[ACDFG]#?|[EH])|B)(?:m(?!(?:[279]|1[13])no5))?[247]?)(?<lightModificators>\\+|aug|(?:alt7|7alt)|\\d{0,2}maj(?:7|9)sus4|(?:mb6|\\d{0,2}m(?:7|9)?b6)|(?:[279]|1[13])no5|\\d{0,2}(?:min|maj)(?:[79]|1[13])?|\\d{0,2}dim7?|\\d{0,2}add(?:[2469]|1[13])|\\d{0,2}sus(?:24|4add9|4/6|2|4)?|(?:[2-79]|1[13])(?:/\\d{1,2})?)?(?<hardModificators>(?:(?:[#b]5)?(?:[#b]7)?(?:[#b]9)?(?:[#b]11)?(?:[#b]13)?))?(?:/(?<simpleChord>(?:(?:[ACDFG]#?|[EH])|B)(?:m(?!(?:[279]|1[13])no5))?[247]?)(?<lightModificators>\\+|aug|(?:alt7|7alt)|\\d{0,2}maj(?:7|9)sus4|(?:mb6|\\d{0,2}m(?:7|9)?b6)|(?:[279]|1[13])no5|\\d{0,2}(?:min|maj)(?:[79]|1[13])?|\\d{0,2}dim7?|\\d{0,2}add(?:[2469]|1[13])|\\d{0,2}sus(?:24|4add9|4/6|2|4)?|(?:[2-79]|1[13])(?:/\\d{1,2})?)?(?<hardModificators>(?:(?:[#b]5)?(?:[#b]7)?(?:[#b]9)?(?:[#b]11)?(?:[#b]13)?))?)?$/`,
      {
        $0: $0;
        simpleChord: $simpleChord;
        lightModificators?: $lightModificators;
        hardModificators?: $hardModificators;
        simpleChord_bass: $simpleChord_bass;
        lightModificators_bass?: $lightModificators_bass;
        hardModificators_bass?: $hardModificators_bass;
      }
    > {
    '': '';
  }
}

interface _GlobalScopedNamedRegExpMakerGeneratedTypes
  extends N29bcbc8a097f201543d0c66c61ce3789_1.I,
    N29bcbc8a097f201543d0c66c61ce3789_2.I,
    N29bcbc8a097f201543d0c66c61ce3789_3.I,
    N29bcbc8a097f201543d0c66c61ce3789_4.I {
  '': '';
}
