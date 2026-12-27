const group0Names =
  `A A# A6 A7sus4 A9 Am7 Amaj C# C#6 C#7 C#9 C#dim7 C#m6 C#m7 C#m9 C4 C7 C7/6 C7sus4 C9 Cdim7 Cm6 Cm7 Cm9 D#dim7 D#m9 Ddim7 Dm7 Dm9 E7/6 E9 Em Em6 Esus4 F F# F#6 F#7sus4 F#9 F#dim7 F#m F#maj F#sus4 F2 F9 Fdim7 Fm6 Fsus4 G# G#+ G#7sus4 G#9 G#dim7 G#m G#m6 G4 G6 G9 Gdim7 Gm9 Gmaj H H7/6 H9 A#+ A#6 A#9 A#dim7 A#m6 A#m9 A#maj Hm7 Hm9 Hmaj C#/F A/C# F#/A# Amaj7 Esus A#/C Em/G E2/G# E2 E/11 E11 E/G# Dm/H D7sus2 Dmaj7 H2 F#sus A7/C# Am/F F/G F/C Em/C H/G D/A A/G Am/E Esus7 C/A A/D A/F# C2/A Em/C# A#/D# D#2 D#sus2 Fadd4 G#dim Fdim Em4 Gdim Fm/D Em/D# Em7/D Em/H F#m/C# F/D Fmaj7 G#m7sus4 F#/C# G/D Am7sus4 E/A# A#maj7 C7/A# A#/G A#11 A#/A A#6/D A#7/D A#7b9 A#7b9/H A#7sus A#add2 A#add4 D6 Fsus2 Hsus2 Eadd9 Aadd9`.split(
    ' ',
  );
const group2Names =
  `A+ A2 A4 Am/G Asus4 C#+ C6 Cm D# D#6 D#7 D#m D#maj E E7 E7sus4 Edim7 Em7 Emaj F#+ F+ F7 F7/6 Fm7 Fm9 G#6 G#7 H+ H7sus4 Hdim7 Hm6 C/E D2 A2/C# G/H Cadd9 Dsus D#maj7 F/A E/H G2 A/E A#maj6/9 Gmaj7 H/D# Gsus2 Gsus Asus A5 D9 Cm6/A F#m/E D4 G/A# D/H C/G H7/F# A#4 F/D# Dm/C Dm/A Dm/F F#dim D7/C G7/F H7/A Gm/A# Fsus A#m7sus4 Hmaj7 A#6 A#7/F Adim D/C A#7b9/D# A#7sus4 A#9 A#9/D Asus2 Dadd9 Gadd9`.split(
    ' ',
  );

export const chordTrackRoadmap: Record<0 | 2, ReadonlySet<string>> = {
  0: new Set(group0Names),
  2: new Set(group2Names),
};
