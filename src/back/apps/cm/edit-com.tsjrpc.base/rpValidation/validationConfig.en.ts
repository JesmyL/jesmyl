export const enReplaceToHelpLines = [
  'Allowed replacement symbols: Russian and Ukrainian letters, spaces and line breaks, characters {{- _ . ! ( ) : ; " \' ?}}, quotes {{« » „ “ ” ’ ‘ ’}}, ellipsis {{…}}.',
  'If any other characters are needed (for example Latin letters, digits or emoji), enable flag S "Allow symbols in text" — then any characters are allowed in the replacement text.',
  '{{$1}}, {{$2}}, {{$3}} … — the text of the corresponding capture group; the group number is the order of the opening parenthesis in the pattern. Example: pattern {{(кот)}}, replacement {{$1}} → «кот». There is no {{$0}} — that is an error.',
  '{{$$}} — one dollar sign {{$}}; available only when flag S "Allow symbols in text" is enabled. Example: replacement {{$$1}} → «$1».',
  '{{$&}} — the whole match. Example: pattern {{мир}}, replacement [{{$&}}] → «[мир]».',
  '{{$`}} — the text before the match. Example: pattern {{мир}} in text «привет, мир», replacement {{$`}} → «привет, ».',
  "{{$'}} — the text after the match. Example: pattern {{мир}} in text «мир, пока», replacement {{$'}} → «, пока».",
  '{{$<имя>}} — the text of the named group {{(?<имя>...)}}. Example: pattern {{(?<слово>кот)}}, replacement {{$<слово>}} → «кот».',
];

export const enRegExpHelpLines = [
  'JavaScript regular expression syntax reference.',
  'Flags are chosen in the "Flags" dropdown and are NOT part of the pattern: the input takes only the pattern inner part without surrounding /slashes/ {{/pattern/}}.',
  'Named groups {{(?<имя>...)}} are typed right in the pattern; in the "Replace with" input you can reference them as {{$<имя>}}.',
  'Literals — ordinary characters match literally: {{кот}}, {{123}}. The dot {{.}} matches any character except a line break (flag {{s}} allows line breaks too).',
  'Escapes: a backslash before a special character makes it literal: {{\\.}} — dot, {{\\\\}} — backslash, {{\\$}} — dollar, {{\\?}} — question mark; escape parentheses, square brackets, star, plus, caret and vertical bar too. Control and other escapes: {{\\n}}, {{\\r}}, {{\\t}}, {{\\f}}, {{\\v}}, {{\\0}}, {{\\xXX}}, {{\\cX}}.',
  'Character classes: {{\\d}} — digit, {{\\D}} — not a digit; {{\\w}} — letter, digit or underscore, {{\\W}} — not {{\\w}}; {{\\s}} — whitespace, {{\\S}} — not {{\\s}}; custom class {{[...]}} (for example {{[abc]}}), ranges {{[a-z0-9]}}, negation {{[^0-9]}}. With flag {{v}}, set operations inside a class are available: intersection {{[a&&b]}}, subtraction {{[a--b]}}, nested classes and string literals {{\\q{...}}}.',
  'Quantifiers: {{*}} — 0 or more, {{+}} — 1 or more, {{?}} — 0 or 1, {{{n}}} — exactly n, {{{n,}}} — at least n, {{{n,m}}} — from n to m; a greedy quantifier takes the maximum, and {{?}} after it (for example {{.*?}}) enables lazy mode — the minimum.',
  'Anchors and boundaries: {{^}} — start of text (or line with flag {{m}}), {{$}} — end of text (or line with flag {{m}}), {{\\b}} — word boundary, {{\\B}} — not a word boundary.',
  'Groups: {{(...)}} — capturing group (numbered by opening parentheses order), {{(?:...)}} — non-capturing group, {{(?<имя>...)}} — named capturing group; newer engines also support flag-modifier groups like {{(?i:...)}} and {{(?-i:...)}}.',
  'Alternation: {{|}} — alternative (for example {{кот|пёс}}).',
  'Lookahead and lookbehind: {{(?=...)}} — positive lookahead (followed by ...), {{(?!...)}} — negative lookahead, {{(?<=...)}} — positive lookbehind (preceded by ...), {{(?<!...)}} — negative lookbehind.',
  'Backreferences: {{\\1}}…{{\\9}} (and multi-digit numbers) reference an earlier opened group by number, {{\\k<имя>}} references a named group; examples: {{(\\w)\\1}} matches a doubled letter, {{(?<слово>\\w+) \\k<слово>}} matches a repeated word. A reference to a not-yet-opened group behaves differently depending on flags: in {{u}}/{{v}} mode it is an error.',
  'Unicode: {{\\uXXXX}} — character by hexadecimal code (for example {{\\u0410}} — «А»), {{\\u{1F600}}} and {{\\p{Letter}}}/{{\\P{Letter}}} — Unicode properties; for {{\\u{...}}} and {{\\p{...}}} enable flag {{u}} in the dropdown (Unicode mode; flag {{v}} also enables Unicode sets).',
];
