export type TuningId = 'standard' | 'drop_d' | 'half_down' | 'open_g' | 'dadgad';

export interface TuningPreset {
  id: TuningId;
  name: string;
  shortLabel: string;
  /** MIDI note numbers from 1st string (index 0, highest) to 6th string (index 5, lowest) */
  openMidi: [number, number, number, number, number, number];
  /** Display labels from 1st string (index 0) to 6th string (index 5) */
  stringLabels: [string, string, string, string, string, string];
}

export const TUNINGS: Record<TuningId, TuningPreset> = {
  standard: {
    id: 'standard',
    name: 'スタンダード (E A D G B E)',
    shortLabel: 'Standard',
    openMidi: [64, 59, 55, 50, 45, 40],
    stringLabels: ['e', 'B', 'G', 'D', 'A', 'E'],
  },
  drop_d: {
    id: 'drop_d',
    name: 'ドロップD (D A D G B E)',
    shortLabel: 'Drop D',
    openMidi: [64, 59, 55, 50, 45, 38],
    stringLabels: ['e', 'B', 'G', 'D', 'A', 'D'],
  },
  half_down: {
    id: 'half_down',
    name: '半音下げ (Eb Ab Db Gb Bb Eb)',
    shortLabel: 'Eb Standard',
    openMidi: [63, 58, 54, 49, 44, 39],
    stringLabels: ['eb', 'Bb', 'Gb', 'Db', 'Ab', 'Eb'],
  },
  open_g: {
    id: 'open_g',
    name: 'オープンG (D G D G B D)',
    shortLabel: 'Open G',
    openMidi: [62, 59, 55, 50, 43, 38],
    stringLabels: ['D', 'B', 'G', 'D', 'G', 'D'],
  },
  dadgad: {
    id: 'dadgad',
    name: 'DADGAD (D A D G A D)',
    shortLabel: 'DADGAD',
    openMidi: [62, 57, 55, 50, 45, 38],
    stringLabels: ['D', 'A', 'G', 'D', 'A', 'D'],
  },
};

export type FingeringStyle = 'balanced' | 'low' | 'mid' | 'box' | 'no_stretch';

export interface FingeringStyleInfo {
  id: FingeringStyle;
  label: string;
  description: string;
}

export const FINGERING_STYLES: FingeringStyleInfo[] = [
  {
    id: 'balanced',
    label: '最適バランス',
    description: 'ポジション移動とストレッチをバランス良く抑えた自然な運指',
  },
  {
    id: 'low',
    label: 'ローポジション優先',
    description: '開放弦と1〜5フレットを中心に、初心者でも押さえやすい運指',
  },
  {
    id: 'mid',
    label: 'ミドルポジション',
    description: '5〜12フレット帯を中心に、太く安定した音色で弾ける運指',
  },
  {
    id: 'box',
    label: '1ポジション固定',
    description: '手首の横移動を極力なくし、4フレット範囲内に収める運指',
  },
  {
    id: 'no_stretch',
    label: 'ストレッチ抑制',
    description: '小指の無理な開指を避け、必要に応じて滑らかにシフトする運指',
  },
];

export type FingerNumber = 0 | 1 | 2 | 3 | 4;

export const FINGER_NAMES: Record<FingerNumber, string> = {
  0: '開放弦',
  1: '人差し指',
  2: '中指',
  3: '薬指',
  4: '小指',
};

export interface ParsedNote {
  index: number;
  rawToken: string;
  midi: number;
  noteName: string;
  solfege: string;
  pitchClass: number;
  octave: number;
}

export interface ParseError {
  index: number;
  token: string;
  reason: string;
}

export interface ParseResult {
  notes: ParsedNote[];
  errors: ParseError[];
}

export interface AlternativePosition {
  stringIndex: number;
  fret: number;
  finger: FingerNumber;
  anchorFret: number;
  noteLabel: string;
}

export interface TabStep {
  note: ParsedNote;
  stringIndex: number; // 0 = 1st string (high), 5 = 6th string (low)
  fret: number;
  finger: FingerNumber;
  anchorFret: number;
  isPositionShift: boolean;
  shiftDelta: number;
  stretchFrets: number;
  reason: string;
  alternatives: AlternativePosition[];
  isLocked: boolean;
}

export interface TabMetrics {
  minFret: number;
  maxFret: number;
  positionShifts: number;
  maxSpan: number;
  openStringCount: number;
  avgStringJump: number;
  comfortLabel: '非常に弾きやすい' | '自然で標準的' | 'ポジション移動あり' | 'ハイフレット・難所あり';
  summaryText: string;
}

export interface OutOfRangeNote {
  index: number;
  token: string;
  midi: number;
  reason: string;
}

export interface TabConversionResult {
  steps: TabStep[];
  outOfRangeNotes: OutOfRangeNote[];
  metrics: TabMetrics;
}

export type ScaleTypeId =
  | 'major'
  | 'natural_minor'
  | 'minor_pentatonic'
  | 'major_pentatonic'
  | 'blues'
  | 'harmonic_minor'
  | 'dorian'
  | 'mixolydian'
  | 'lydian'
  | 'phrygian';

export interface ScaleDefinition {
  id: ScaleTypeId;
  name: string;
  intervals: number[];
}

export const SCALE_DEFINITIONS: ScaleDefinition[] = [
  { id: 'major', name: 'メジャースケール', intervals: [0, 2, 4, 5, 7, 9, 11] },
  { id: 'natural_minor', name: 'ナチュラルマイナー', intervals: [0, 2, 3, 5, 7, 8, 10] },
  { id: 'minor_pentatonic', name: 'マイナーペンタトニック', intervals: [0, 3, 5, 7, 10] },
  { id: 'major_pentatonic', name: 'メジャーペンタトニック', intervals: [0, 2, 4, 7, 9] },
  { id: 'blues', name: 'ブルーススケール', intervals: [0, 3, 5, 6, 7, 10] },
  { id: 'harmonic_minor', name: 'ハーモニックマイナー', intervals: [0, 2, 3, 5, 7, 8, 11] },
  { id: 'dorian', name: 'ドリアン', intervals: [0, 2, 3, 5, 7, 9, 10] },
  { id: 'mixolydian', name: 'ミクソリディアン', intervals: [0, 2, 4, 5, 7, 9, 10] },
  { id: 'lydian', name: 'リディアン', intervals: [0, 2, 4, 6, 7, 9, 11] },
  { id: 'phrygian', name: 'フリジアン', intervals: [0, 1, 3, 5, 7, 8, 10] },
];

export type ScalePattern = 'ascending' | 'descending' | 'up_down' | 'thirds';

export interface PhrasePreset {
  id: string;
  label: string;
  notesText: string;
  recommendedStyle: FingeringStyle;
  description: string;
}

export const PHRASE_PRESETS: PhrasePreset[] = [
  {
    id: 'c_major',
    label: 'Cメジャー (1オクターブ)',
    notesText: 'C3 D3 E3 F3 G3 A3 B3 C4',
    recommendedStyle: 'low',
    description: '基本のドレミファソラシド。ローポジションなら開放弦を活かして手首を動かさずに弾けます。',
  },
  {
    id: 'am_pentatonic',
    label: 'Aマイナーペンタ (2オクターブ)',
    notesText: 'A2 C3 D3 E3 G3 A3 C4 D4 E4 G4 A4',
    recommendedStyle: 'box',
    description: 'ギター定番の5フレット・ボックス運指が自然に選ばれるパターンです。',
  },
  {
    id: 'g_major_2oct',
    label: 'Gメジャー (2オクターブ)',
    notesText: 'G2 A2 B2 C3 D3 E3 F#3 G3 A3 B3 C4 D4 E4 F#4 G4',
    recommendedStyle: 'balanced',
    description: '6弦3フレットから1弦3フレットへ、無理のない運指で駆け上がる2オクターブスケール。',
  },
  {
    id: 'solfege_melody',
    label: 'きらきら星 (ドレミ入力)',
    notesText: 'ド ド ソ ソ ラ ラ ソ ファ ファ ミ ミ レ レ ド',
    recommendedStyle: 'low',
    description: 'カタカナのドレミ表記にも対応。オクターブ省略時は弾きやすい中音域を自動補完します。',
  },
  {
    id: 'e_blues',
    label: 'Eブルース・フレーズ',
    notesText: 'E2 G2 A2 Bb2 B2 D3 E3 G3 A3 Bb3 B3 D4 E4',
    recommendedStyle: 'balanced',
    description: '6弦開放から始まるブルーノートを含む定番のブルースライン。',
  },
];

const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SOLFEGE_SHARP = ['ド', 'ド#', 'レ', 'レ#', 'ミ', 'ファ', 'ファ#', 'ソ', 'ソ#', 'ラ', 'ラ#', 'シ'];

const ENGLISH_PITCH_MAP: Record<string, number> = {
  C: 0,
  'C#': 1,
  DB: 1,
  D: 2,
  'D#': 3,
  EB: 3,
  E: 4,
  FB: 4,
  'E#': 5,
  F: 5,
  'F#': 6,
  GB: 6,
  G: 7,
  'G#': 8,
  AB: 8,
  A: 9,
  'A#': 10,
  BB: 10,
  B: 11,
  CB: 11,
  'B#': 0,
};

const SOLFEGE_BASE_MAP: Array<[string, number]> = [
  ['ファ', 5],
  ['ふぁ', 5],
  ['ド', 0],
  ['ど', 0],
  ['レ', 2],
  ['れ', 2],
  ['ミ', 4],
  ['み', 4],
  ['ソ', 7],
  ['そ', 7],
  ['ラ', 9],
  ['ら', 9],
  ['シ', 11],
  ['し', 11],
];

export function midiToNoteName(midi: number): string {
  const pc = ((midi % 12) + 12) % 12;
  const oct = Math.floor(midi / 12) - 1;
  return `${SHARP_NAMES[pc]}${oct}`;
}

export function midiToSolfege(midi: number): string {
  const pc = ((midi % 12) + 12) % 12;
  const oct = Math.floor(midi / 12) - 1;
  return `${SOLFEGE_SHARP[pc]}${oct}`;
}

function normalizeFullWidth(input: string): string {
  return input
    .replace(/[Ａ-Ｚａ-ｚ０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/＃/g, '#')
    .replace(/♯/g, '#')
    .replace(/♭/g, 'b')
    .replace(/　/g, ' ')
    .replace(/、/g, ' ')
    .replace(/,/g, ' ')
    .replace(/\|/g, ' ');
}

/**
 * Splits both whitespace-delimited tokens and continuous Katakana/Hiragana solfege strings
 * like "ドレミファソラシド" or "ド4レ4ミ#4".
 */
function tokenizeInput(raw: string): string[] {
  const normalized = normalizeFullWidth(raw).trim();
  if (!normalized) return [];

  const roughTokens = normalized.split(/\s+/).filter(Boolean);
  const out: string[] = [];
  const solfegeRegex = /(ファ|ふぁ|[ドどレれミみソそラらシし])[#b]?[+-]?\d*/g;

  for (const tok of roughTokens) {
    // Check if token contains Japanese solfege characters
    if (/[ドどレれミみファふぁソそラらシし]/.test(tok)) {
      const matches = [...tok.matchAll(solfegeRegex)];
      if (matches.length > 0 && matches.map((m) => m[0]).join('') === tok) {
        for (const m of matches) out.push(m[0]);
        continue;
      }
    }
    out.push(tok);
  }
  return out;
}

function parseSingleToken(
  token: string,
  prevMidi: number | null
): { midi: number; pitchClass: number; octave: number } | { error: string } {
  let remaining = token.trim();
  let octaveShift = 0;

  if (remaining.startsWith('↑')) {
    octaveShift += 1;
    remaining = remaining.slice(1);
  } else if (remaining.startsWith('↓')) {
    octaveShift -= 1;
    remaining = remaining.slice(1);
  }

  // Try Japanese solfege first
  let pitchClass: number | null = null;
  let rest = '';
  for (const [prefix, pc] of SOLFEGE_BASE_MAP) {
    if (remaining.startsWith(prefix)) {
      pitchClass = pc;
      rest = remaining.slice(prefix.length);
      break;
    }
  }

  if (pitchClass !== null) {
    const match = rest.match(/^([#b])?([+-])?(-?\d+)?$/);
    if (!match) {
      return { error: `「${token}」を音階として認識できません` };
    }
    const accidental = match[1];
    const dir = match[2];
    const octStr = match[3];
    if (accidental === '#') pitchClass = (pitchClass + 1) % 12;
    if (accidental === 'b') pitchClass = (pitchClass + 11) % 12;
    if (dir === '+') octaveShift += 1;
    if (dir === '-') octaveShift -= 1;

    let octave: number;
    if (octStr !== undefined) {
      octave = parseInt(octStr, 10) + octaveShift;
    } else {
      octave = inferNaturalOctave(pitchClass, prevMidi) + octaveShift;
    }
    if (octave < 0 || octave > 8) {
      return { error: `「${token}」のオクターブが範囲外です` };
    }
    const midi = (octave + 1) * 12 + pitchClass;
    return { midi, pitchClass, octave };
  }

  // Try English scientific pitch notation (e.g. C4, F#3, Bb, Eb4)
  const engMatch = remaining.match(/^([A-Ga-g])([#b])?([+-])?(-?\d+)?$/);
  if (!engMatch) {
    return { error: `「${token}」を音名として認識できません（例: C4, F#3, ド, レ#）` };
  }

  const key = (engMatch[1].toUpperCase() + (engMatch[2] ? engMatch[2].toUpperCase() : '')) as string;
  const pc = ENGLISH_PITCH_MAP[key];
  if (pc === undefined) {
    return { error: `「${token}」は無効な音名です` };
  }

  if (engMatch[3] === '+') octaveShift += 1;
  if (engMatch[3] === '-') octaveShift -= 1;

  let octave: number;
  if (engMatch[4] !== undefined) {
    octave = parseInt(engMatch[4], 10) + octaveShift;
  } else {
    octave = inferNaturalOctave(pc, prevMidi) + octaveShift;
  }

  if (octave < 0 || octave > 8) {
    return { error: `「${token}」のオクターブが範囲外です` };
  }

  const midi = (octave + 1) * 12 + pc;
  return { midi, pitchClass: pc, octave };
}

function inferNaturalOctave(pitchClass: number, prevMidi: number | null): number {
  const reference = prevMidi ?? 52; // Center of standard guitar open-position range (E3)
  let bestOctave = 3;
  let bestDiff = Infinity;
  for (let oct = 1; oct <= 7; oct++) {
    const candidateMidi = (oct + 1) * 12 + pitchClass;
    const diff = Math.abs(candidateMidi - reference);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestOctave = oct;
    }
  }
  return bestOctave;
}

export function parseNoteSequence(
  input: string,
  options: { guitarNotation8vb?: boolean } = {}
): ParseResult {
  const tokens = tokenizeInput(input);
  const notes: ParsedNote[] = [];
  const errors: ParseError[] = [];
  let prevMidi: number | null = null;
  const octaveOffset = options.guitarNotation8vb ? -12 : 0;

  tokens.forEach((token, idx) => {
    const parsed = parseSingleToken(token, prevMidi);
    if ('error' in parsed) {
      errors.push({ index: idx, token, reason: parsed.error });
    } else {
      // Only apply 8vb offset when user explicitly wrote an octave number or on the whole sequence consistently
      const hasExplicitOctave = /-?\d+/.test(token);
      const finalMidi =
        hasExplicitOctave && octaveOffset !== 0 ? parsed.midi + octaveOffset : parsed.midi;
      notes.push({
        index: notes.length,
        rawToken: token,
        midi: finalMidi,
        noteName: midiToNoteName(finalMidi),
        solfege: midiToSolfege(finalMidi),
        pitchClass: parsed.pitchClass,
        octave: Math.floor(finalMidi / 12) - 1,
      });
      prevMidi = hasExplicitOctave ? parsed.midi : finalMidi;
    }
  });

  return { notes, errors };
}

export function generateScaleNotes(params: {
  rootPitchClass: number;
  startOctave: number;
  octaves: 1 | 2;
  scaleId: ScaleTypeId;
  pattern: ScalePattern;
}): string {
  const def = SCALE_DEFINITIONS.find((s) => s.id === params.scaleId) ?? SCALE_DEFINITIONS[0];
  const rootMidi = (params.startOctave + 1) * 12 + params.rootPitchClass;
  const ascending: number[] = [];

  for (let o = 0; o < params.octaves; o++) {
    for (const iv of def.intervals) {
      ascending.push(rootMidi + o * 12 + iv);
    }
  }
  ascending.push(rootMidi + params.octaves * 12);

  let sequence: number[] = [];
  if (params.pattern === 'ascending') {
    sequence = ascending;
  } else if (params.pattern === 'descending') {
    sequence = [...ascending].reverse();
  } else if (params.pattern === 'up_down') {
    sequence = [...ascending, ...ascending.slice(0, -1).reverse()];
  } else if (params.pattern === 'thirds') {
    for (let i = 0; i < ascending.length - 2; i++) {
      sequence.push(ascending[i], ascending[i + 2]);
    }
    sequence.push(ascending[ascending.length - 1]);
  }

  return sequence.map(midiToNoteName).join(' ');
}

/**
 * Physical distance from the nut normalized to scale length = 1.0.
 * Frets get progressively narrower up the neck, so stretching 4 frets at fret 1
 * is physically much wider than stretching 4 frets at fret 10.
 */
function fretPhysicalPos(fret: number): number {
  if (fret <= 0) return 0;
  return 1 - Math.pow(2, -fret / 12);
}

export interface PlayablePosition {
  stringIndex: number;
  fret: number;
  midi: number;
}

export function getPlayablePositions(
  midi: number,
  tuning: TuningPreset,
  maxFret = 20
): PlayablePosition[] {
  const positions: PlayablePosition[] = [];
  for (let s = 0; s < 6; s++) {
    const fret = midi - tuning.openMidi[s];
    if (fret >= 0 && fret <= maxFret) {
      positions.push({ stringIndex: s, fret, midi });
    }
  }
  return positions;
}

interface CandidateState {
  stringIndex: number;
  fret: number;
  finger: FingerNumber;
  anchorFret: number;
  stretchFrets: number;
  staticCost: number;
}

export interface LockedOverride {
  stringIndex: number;
  fret: number;
  finger?: FingerNumber;
}

/**
 * Converts a sequence of parsed notes into biomechanically natural guitar TAB steps
 * using Viterbi dynamic programming over (string, fret, finger, hand-anchor) states.
 */
export function convertNotesToTab(
  notes: ParsedNote[],
  options: {
    tuningId?: TuningId;
    style?: FingeringStyle;
    maxFret?: number;
    capoFret?: number;
    lockedPositions?: Record<number, LockedOverride>;
  } = {}
): TabConversionResult {
  const baseTuning = TUNINGS[options.tuningId ?? 'standard'];
  const capo = Math.max(0, Math.min(11, Math.round(options.capoFret ?? 0)));
  const tuning: TuningPreset = {
    ...baseTuning,
    openMidi: baseTuning.openMidi.map((m) => m + capo) as TuningPreset['openMidi'],
  };
  const style: FingeringStyle = options.style ?? 'balanced';
  const maxFret = options.maxFret ?? Math.max(11, 21 - capo);
  const locked = options.lockedPositions ?? {};

  const outOfRangeNotes: OutOfRangeNote[] = [];
  const validNotes: ParsedNote[] = [];

  for (const n of notes) {
    const positions = getPlayablePositions(n.midi, tuning, maxFret);
    if (positions.length === 0) {
      const minMidi = Math.min(...tuning.openMidi);
      const maxMidi = Math.max(...tuning.openMidi) + maxFret;
      outOfRangeNotes.push({
        index: n.index,
        token: n.rawToken,
        midi: n.midi,
        reason:
          n.midi < minMidi
            ? `最低音 (${midiToNoteName(minMidi)}) より低いため演奏不可`
            : `最高音 (${midiToNoteName(maxMidi)}) より高いため演奏不可`,
      });
    } else {
      validNotes.push(n);
    }
  }

  if (validNotes.length === 0) {
    return {
      steps: [],
      outOfRangeNotes,
      metrics: {
        minFret: 0,
        maxFret: 0,
        positionShifts: 0,
        maxSpan: 0,
        openStringCount: 0,
        avgStringJump: 0,
        comfortLabel: '非常に弾きやすい',
        summaryText: '音階を入力すると、ここに運指分析が表示されます。',
      },
    };
  }

  // Build candidate states for each valid note
  const layers: CandidateState[][] = validNotes.map((note) => {
    let positions = getPlayablePositions(note.midi, tuning, maxFret);
    const lock = locked[note.index];
    if (lock) {
      const matched = positions.filter(
        (p) => p.stringIndex === lock.stringIndex && p.fret === lock.fret
      );
      if (matched.length > 0) {
        positions = matched;
      }
    }

    const candidates: CandidateState[] = [];

    for (const pos of positions) {
      if (pos.fret === 0) {
        // Open string can coexist with low anchors (1..3) or mid anchors (5,7,9,12) with penalty
        const anchorChoices = [1, 2, 3, 5, 7, 9, 12];
        for (const anchor of anchorChoices) {
          if (lock?.finger !== undefined && lock.finger !== 0) continue;
          let cost = 0;
          if (style === 'low') cost -= 1.6;
          else if (style === 'balanced') cost -= anchor <= 3 ? 0.4 : 0;
          else if (style === 'box') cost += 1.2; // Box style slightly prefers fretted notes for uniform tone
          else if (style === 'mid') cost += 2.2;

          // Open string while hand is anchored up the neck creates timbre/position awkwardness
          if (anchor > 4) {
            cost += (anchor - 3) * 1.4;
          }

          candidates.push({
            stringIndex: pos.stringIndex,
            fret: 0,
            finger: 0,
            anchorFret: anchor,
            stretchFrets: 0,
            staticCost: cost,
          });
        }
        continue;
      }

      // Fretted note: generate natural (finger, anchorFret) combinations
      const fingerChoices: FingerNumber[] =
        lock?.finger !== undefined && lock.finger > 0 ? [lock.finger] : [1, 2, 3, 4];

      for (const finger of fingerChoices) {
        const idealAnchor = pos.fret - (finger - 1);
        // Allow -1 (index reach back or pinky reach forward) and 0 (standard box)
        // Also allow +1 (slightly compressed hand) for transition flexibility
        const offsets = finger === 1 ? [0, 1] : finger === 4 ? [-1, 0, 1] : [0];

        for (const offset of offsets) {
          const anchorFret = Math.max(1, Math.min(maxFret - 3, idealAnchor + offset));
          const actualOffsetFromIdeal = pos.fret - (anchorFret + (finger - 1));

          // Reject impossible reverse-order stretches
          if (finger === 1 && actualOffsetFromIdeal < -1) continue;
          if (finger === 1 && actualOffsetFromIdeal > 0) continue;
          if (finger === 4 && actualOffsetFromIdeal > 1) continue;
          if (finger === 4 && actualOffsetFromIdeal < -1) continue;
          if ((finger === 2 || finger === 3) && actualOffsetFromIdeal !== 0) continue;

          // Physical span cost (stretches near nut are much harder than high up)
          const stretchFrets = Math.abs(actualOffsetFromIdeal);
          const physicalSpanWeight =
            fretPhysicalPos(pos.fret) - fretPhysicalPos(Math.max(0, anchorFret - 1));

          let cost = 0;

          if (stretchFrets > 0) {
            const baseStretch = actualOffsetFromIdeal > 0 ? 4.5 : 3.2;
            const lowFretMultiplier = pos.fret <= 5 ? 1.8 : pos.fret <= 9 ? 1.15 : 0.75;
            const styleMult = style === 'no_stretch' ? 4.5 : style === 'box' ? 0.85 : 1.0;
            cost += baseStretch * lowFretMultiplier * styleMult;
          }

          // Subtle physical comfort of finger choice
          if (finger === 4) {
            cost += style === 'no_stretch' ? 1.1 : 0.25;
          } else if (finger === 3) {
            cost += 0.05;
          }

          // Position preference by style
          if (style === 'low') {
            cost += Math.max(0, anchorFret - 1) * 0.95;
          } else if (style === 'mid') {
            const distFromMid = Math.abs(anchorFret - 7);
            cost += distFromMid * 0.55;
            if (anchorFret < 4) cost += 2.5;
          } else if (style === 'balanced') {
            // Mild preference for comfortable frets 1..12, gentle penalty above 12
            if (anchorFret > 11) cost += (anchorFret - 11) * 0.85;
            else cost += anchorFret * 0.12;
            // Slightly reward smaller physical stretch in mid-neck when shifting isn't needed
            cost += physicalSpanWeight * 0.4;
          } else if (style === 'box') {
            if (anchorFret > 12) cost += (anchorFret - 12) * 0.8;
            else cost += anchorFret * 0.08;
          } else if (style === 'no_stretch') {
            if (anchorFret > 12) cost += (anchorFret - 12) * 0.7;
            else if (anchorFret < 3) cost += (3 - anchorFret) * 0.35; // slightly wider low frets
          }

          candidates.push({
            stringIndex: pos.stringIndex,
            fret: pos.fret,
            finger,
            anchorFret,
            stretchFrets,
            staticCost: cost,
          });
        }
      }
    }

    return candidates;
  });

  // Dynamic Programming (Viterbi)
  const n = layers.length;
  const dp: number[][] = layers.map((layer) => layer.map(() => Infinity));
  const back: number[][] = layers.map((layer) => layer.map(() => -1));

  for (let j = 0; j < layers[0].length; j++) {
    dp[0][j] = layers[0][j].staticCost;
  }

  for (let i = 1; i < n; i++) {
    const prevLayer = layers[i - 1];
    const currLayer = layers[i];
    const prevMidi = validNotes[i - 1].midi;
    const currMidi = validNotes[i].midi;
    const midiDelta = currMidi - prevMidi;

    for (let j = 0; j < currLayer.length; j++) {
      const curr = currLayer[j];
      let bestCost = Infinity;
      let bestPrev = -1;

      for (let k = 0; k < prevLayer.length; k++) {
        const prev = prevLayer[k];
        const prevCost = dp[i - 1][k];
        if (!Number.isFinite(prevCost)) continue;

        const tCost = transitionCost(prev, curr, midiDelta, style);
        const total = prevCost + tCost + curr.staticCost;
        if (total < bestCost) {
          bestCost = total;
          bestPrev = k;
        }
      }

      dp[i][j] = bestCost;
      back[i][j] = bestPrev;
    }
  }

  // Backtrack optimal path
  let bestLastIdx = 0;
  let bestLastCost = Infinity;
  for (let j = 0; j < layers[n - 1].length; j++) {
    if (dp[n - 1][j] < bestLastCost) {
      bestLastCost = dp[n - 1][j];
      bestLastIdx = j;
    }
  }

  const chosenStates: CandidateState[] = new Array(n);
  let curIdx = bestLastIdx;
  for (let i = n - 1; i >= 0; i--) {
    chosenStates[i] = layers[i][curIdx];
    curIdx = back[i][curIdx];
    if (curIdx === -1 && i > 0) curIdx = 0;
  }

  // Construct TabSteps with explanations & alternatives
  const steps: TabStep[] = chosenStates.map((st, idx) => {
    const note = validNotes[idx];
    const prev = idx > 0 ? chosenStates[idx - 1] : null;
    const shiftDelta = prev ? st.anchorFret - prev.anchorFret : 0;
    const isPositionShift = prev !== null && shiftDelta !== 0 && st.fret > 0;

    // Gather alternative playable positions on other strings/frets
    const allPos = getPlayablePositions(note.midi, tuning, maxFret);
    const alternatives: AlternativePosition[] = allPos
      .filter((p) => !(p.stringIndex === st.stringIndex && p.fret === st.fret))
      .map((p) => {
        const finger: FingerNumber =
          p.fret === 0
            ? 0
            : (Math.max(1, Math.min(4, p.fret - st.anchorFret + 1)) as FingerNumber);
        const altAnchor = p.fret === 0 ? st.anchorFret : Math.max(1, p.fret - (finger - 1));
        return {
          stringIndex: p.stringIndex,
          fret: p.fret,
          finger,
          anchorFret: altAnchor,
          noteLabel: `${p.stringIndex + 1}弦 ${p.fret}F (${finger === 0 ? '開放' : `${finger}番指`})`,
        };
      });

    const reason = buildReasonText(st, prev, isPositionShift, shiftDelta);

    return {
      note,
      stringIndex: st.stringIndex,
      fret: st.fret,
      finger: st.finger,
      anchorFret: st.anchorFret,
      isPositionShift,
      shiftDelta,
      stretchFrets: st.stretchFrets,
      reason,
      alternatives,
      isLocked: Boolean(locked[note.index]),
    };
  });

  const metrics = computeMetrics(steps);

  return {
    steps,
    outOfRangeNotes,
    metrics,
  };
}

function transitionCost(
  prev: CandidateState,
  curr: CandidateState,
  midiDelta: number,
  style: FingeringStyle
): number {
  let cost = 0;

  // 1. Identical repeated note should strongly stay on the exact same string & fret & finger
  if (midiDelta === 0) {
    if (prev.stringIndex === curr.stringIndex && prev.fret === curr.fret) {
      return prev.finger === curr.finger ? -1.5 : 3.5;
    }
    return 9.0;
  }

  // 2. Hand position (anchor) shift cost
  const anchorShift = Math.abs(curr.anchorFret - prev.anchorFret);
  if (anchorShift > 0) {
    const shiftWeight =
      style === 'box' ? 6.5 : style === 'no_stretch' ? 1.8 : 3.2;
    // Larger jumps cost disproportionately more
    cost += shiftWeight * (1 + anchorShift * 0.48);
  }

  // 3. String crossing / skipping penalty
  const stringDiff = Math.abs(curr.stringIndex - prev.stringIndex);
  if (stringDiff === 2) {
    cost += 2.2;
  } else if (stringDiff >= 3) {
    cost += 5.5 + (stringDiff - 3) * 3.5;
  }

  // 4. Melodic direction vs string/fret consistency
  // Ascending pitch (midiDelta > 0) should generally go to higher fret (on same string)
  // or thinner string (lower stringIndex), not jump to a thicker string at a huge fret unless shifting.
  if (midiDelta > 0 && curr.stringIndex > prev.stringIndex) {
    // Going from thinner string to thicker string while pitch goes UP requires big fret jump
    cost += 4.0;
  }
  if (midiDelta < 0 && curr.stringIndex < prev.stringIndex) {
    // Going from thicker string to thinner string while pitch goes DOWN
    cost += 4.0;
  }

  // 5. Same-finger awkwardness across different strings
  // Playing two consecutive different notes on DIFFERENT strings with the exact same fretting finger
  // forces a clumsy finger-hop (unless it's a deliberate bar/roll on the exact same fret)
  if (curr.finger !== 0 && prev.finger !== 0 && curr.finger === prev.finger) {
    if (curr.stringIndex !== prev.stringIndex) {
      if (curr.fret === prev.fret && stringDiff === 1) {
        // Finger roll (e.g. 5F -> 5F adjacent string) is playable, small cost
        cost += 1.8;
      } else {
        // Hopping diagonally with the same finger is awkward
        cost += 6.2;
      }
    } else {
      // Sliding along the same string with the same finger
      const fretDist = Math.abs(curr.fret - prev.fret);
      cost += fretDist <= 2 ? 1.4 : 3.5;
    }
  }

  // 6. Cross-finger order inversion within the same hand box
  // e.g., on the same string going up in pitch from finger 3 to finger 1 without shifting up
  if (anchorShift === 0 && curr.finger !== 0 && prev.finger !== 0) {
    if (curr.stringIndex === prev.stringIndex) {
      if (midiDelta > 0 && curr.finger < prev.finger) cost += 8.0;
      if (midiDelta < 0 && curr.finger > prev.finger) cost += 8.0;
    }
    // Check ergonomic reach between adjacent notes on adjacent strings
    const fretGap = Math.abs(curr.fret - prev.fret);
    if (curr.fret > 0 && prev.fret > 0 && fretGap > 4) {
      cost += (fretGap - 4) * 5.0;
    }
  }

  // 7. Physical hand centroid continuity (prevents wild fret-to-fret jumps even when open strings are involved)
  if (prev.fret > 0 && curr.fret > 0) {
    const rawFretJump = Math.abs(curr.fret - prev.fret);
    if (rawFretJump > 4) {
      cost += (rawFretJump - 4) * 1.4;
    }
  }

  // 8. Smooth step-wise preference on same/adjacent string
  if (curr.stringIndex === prev.stringIndex && Math.abs(midiDelta) <= 4) {
    cost -= 0.25;
  }

  return cost;
}

function buildReasonText(
  curr: CandidateState,
  prev: CandidateState | null,
  isPositionShift: boolean,
  shiftDelta: number
): string {
  if (curr.fret === 0) {
    return `${curr.stringIndex + 1}弦の開放弦を使い、余計な指の移動を抑えています。`;
  }
  const fingerLabel = FINGER_NAMES[curr.finger];
  if (!prev) {
    return `第${curr.anchorFret}ポジションを基準に、${fingerLabel}でスタートします。`;
  }
  if (prev.stringIndex === curr.stringIndex && prev.fret === curr.fret) {
    return `直前と同じ音のため、${fingerLabel}を動かさず同弦・同フレットを維持します。`;
  }
  if (isPositionShift) {
    const dir = shiftDelta > 0 ? 'ハイ側へ' : 'ロー側へ';
    return `${dir}${Math.abs(shiftDelta)}フレット分スライドし、第${curr.anchorFret}ポジションへ自然に移行します。`;
  }
  if (curr.stretchFrets > 0) {
    return `第${curr.anchorFret}ポジションを保ったまま、${fingerLabel}を1フレット分だけ伸ばして押さえます。`;
  }
  if (prev.stringIndex !== curr.stringIndex) {
    return `ポジションを第${curr.anchorFret}フレットに固定したまま、${fingerLabel}で無理なく弦移動します。`;
  }
  return `第${curr.anchorFret}ポジション内で${fingerLabel}へ自然に指を繋ぎます。`;
}

function computeMetrics(steps: TabStep[]): TabMetrics {
  const fretted = steps.filter((s) => s.fret > 0);
  const minFret = fretted.length > 0 ? Math.min(...fretted.map((s) => s.fret)) : 0;
  const maxFret = fretted.length > 0 ? Math.max(...fretted.map((s) => s.fret)) : 0;
  const openStringCount = steps.filter((s) => s.fret === 0).length;

  let positionShifts = 0;
  let totalStringJump = 0;
  let maxSpan = 0;

  for (let i = 0; i < steps.length; i++) {
    if (steps[i].isPositionShift) positionShifts++;
    if (steps[i].fret > 0) {
      const span = Math.abs(steps[i].fret - steps[i].anchorFret) + 1;
      if (span > maxSpan) maxSpan = span;
    }
    if (i > 0) {
      totalStringJump += Math.abs(steps[i].stringIndex - steps[i - 1].stringIndex);
    }
  }

  const avgStringJump =
    steps.length > 1 ? Number((totalStringJump / (steps.length - 1)).toFixed(2)) : 0;

  let comfortLabel: TabMetrics['comfortLabel'] = '非常に弾きやすい';
  if (maxFret > 15 || positionShifts >= 4) {
    comfortLabel = 'ハイフレット・難所あり';
  } else if (positionShifts >= 2) {
    comfortLabel = 'ポジション移動あり';
  } else if (maxSpan >= 5 || positionShifts === 1) {
    comfortLabel = '自然で標準的';
  }

  const fretRangeText = fretted.length > 0 ? `${minFret}F〜${maxFret}F` : '開放弦のみ';
  const summaryText =
    positionShifts === 0
      ? `ポジション移動なし（${fretRangeText}）で、左手を安定させたまま演奏できます。`
      : `ポジション移動 ${positionShifts}回（${fretRangeText}）・最大指幅 ${maxSpan}フレットで無理なく繋がります。`;

  return {
    minFret,
    maxFret,
    positionShifts,
    maxSpan,
    openStringCount,
    avgStringJump,
    comfortLabel,
    summaryText,
  };
}

export function shiftNotesOctave(notes: ParsedNote[], deltaOctaves: number, useSolfege = false): string {
  return notes
    .map((n) => {
      const shifted = Math.max(12, Math.min(108, n.midi + deltaOctaves * 12));
      return useSolfege ? midiToSolfege(shifted) : midiToNoteName(shifted);
    })
    .join(' ');
}

export function formatAsciiTab(
  steps: TabStep[],
  tuningId: TuningId = 'standard',
  includeFingers = true,
  capoFret = 0
): string {
  if (steps.length === 0) return '';
  const tuning = TUNINGS[tuningId];
  const lines: string[] = tuning.stringLabels.map((lbl) => `${lbl.padEnd(2, ' ')}|`);
  const fingerLine: string[] = ['  |'];

  for (const step of steps) {
    const fretStr = String(step.fret);
    const colWidth = Math.max(3, fretStr.length + 2);
    for (let s = 0; s < 6; s++) {
      if (s === step.stringIndex) {
        lines[s] += `-${fretStr}${'-'.repeat(colWidth - fretStr.length - 1)}`;
      } else {
        lines[s] += '-'.repeat(colWidth);
      }
    }
    const fg = step.finger === 0 ? 'O' : String(step.finger);
    fingerLine[0] += ` ${fg}${' '.repeat(colWidth - fg.length - 1)}`;
  }

  for (let s = 0; s < 6; s++) {
    lines[s] += '|';
  }
  if (includeFingers) {
    lines.push(`指|${fingerLine[0].slice(3)}|`);
  }
  const body = lines.join('\n');
  return capoFret > 0 ? `# Capo: ${capoFret}F\n${body}` : body;
}

