import test from 'node:test';
import assert from 'node:assert/strict';
import {
  convertNotesToTab,
  formatAsciiTab,
  generateScaleNotes,
  parseNoteSequence,
} from './guitarTabEngine';

test('parses English notes, inferred octaves, and Japanese Katakana solfege', () => {
  const eng = parseNoteSequence('C D E F G A B C');
  assert.equal(eng.errors.length, 0);
  assert.deepEqual(
    eng.notes.map((n) => n.noteName),
    ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4']
  );

  const jp = parseNoteSequence('ドレミファソラシド');
  assert.equal(jp.errors.length, 0);
  assert.deepEqual(
    jp.notes.map((n) => n.noteName),
    ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4']
  );

  const accidentals = parseNoteSequence('F#3 Bb4 ソ#3 レ♭4');
  assert.equal(accidentals.errors.length, 0);
  assert.deepEqual(
    accidentals.notes.map((n) => n.noteName),
    ['F#3', 'A#4', 'G#3', 'C#4']
  );
});

test('supports 8vb guitar written notation mode where written C4 maps to 5th string 3rd fret', () => {
  const { notes } = parseNoteSequence('C4 D4 E4 F4 G4 A4 B4 C5', {
    guitarNotation8vb: true,
  });
  const res = convertNotesToTab(notes, { tuningId: 'standard', style: 'low' });

  assert.equal(res.metrics.positionShifts, 0);
  assert.equal(res.steps[0].stringIndex, 4);
  assert.equal(res.steps[0].fret, 3);
});

test('C major low position uses open strings and stays in 0-3F with zero shifts', () => {
  const { notes } = parseNoteSequence('C3 D3 E3 F3 G3 A3 B3 C4');
  const res = convertNotesToTab(notes, { tuningId: 'standard', style: 'low' });

  assert.equal(res.outOfRangeNotes.length, 0);
  assert.equal(res.steps.length, 8);
  assert.equal(res.metrics.positionShifts, 0);
  assert.ok(res.metrics.maxFret <= 3, `Expected maxFret <= 3, got ${res.metrics.maxFret}`);
  // First note C3 should be 5th string 3rd fret with ring finger (3)
  assert.equal(res.steps[0].stringIndex, 4);
  assert.equal(res.steps[0].fret, 3);
  assert.equal(res.steps[0].finger, 3);
});

test('A minor pentatonic 2 octaves stays inside a compact 4-fret box with zero shifts in box mode', () => {
  const { notes } = parseNoteSequence('A2 C3 D3 E3 G3 A3 C4 D4 E4 G4 A4');
  const res = convertNotesToTab(notes, { tuningId: 'standard', style: 'box' });

  assert.equal(res.steps.length, 11);
  assert.equal(res.metrics.positionShifts, 0);
  assert.ok(
    res.metrics.maxFret - res.metrics.minFret <= 3,
    `Expected <= 4-fret box span, got ${res.metrics.minFret}..${res.metrics.maxFret}F`
  );
  for (const s of res.steps) {
    assert.ok(s.finger >= 1 && s.finger <= 4);
  }
});

test('repeated identical notes stay on the exact same string and fret', () => {
  const { notes } = parseNoteSequence('G3 G3 G3 A3 A3');
  const res = convertNotesToTab(notes, { tuningId: 'standard', style: 'balanced' });

  assert.equal(res.steps[0].stringIndex, res.steps[1].stringIndex);
  assert.equal(res.steps[0].fret, res.steps[1].fret);
  assert.equal(res.steps[1].stringIndex, res.steps[2].stringIndex);
  assert.equal(res.steps[1].fret, res.steps[2].fret);
  assert.equal(res.steps[3].stringIndex, res.steps[4].stringIndex);
  assert.equal(res.steps[3].fret, res.steps[4].fret);
});

test('never performs unnatural string skips in 2-octave scale runs', () => {
  const scaleText = generateScaleNotes({
    rootPitchClass: 7, // G
    startOctave: 2,
    octaves: 2,
    scaleId: 'major',
    pattern: 'ascending',
  });
  const { notes } = parseNoteSequence(scaleText);
  const res = convertNotesToTab(notes, { tuningId: 'standard', style: 'balanced' });

  assert.equal(res.steps.length, 15);
  for (let i = 1; i < res.steps.length; i++) {
    const prev = res.steps[i - 1];
    const curr = res.steps[i];
    const stringJump = Math.abs(curr.stringIndex - prev.stringIndex);
    assert.ok(stringJump <= 1, `Expected adjacent string flow, jumped ${stringJump} at step ${i}`);
  }
});

test('flags out-of-range notes cleanly while still converting playable notes', () => {
  const { notes } = parseNoteSequence('C1 E2 G2 C7');
  const res = convertNotesToTab(notes, { tuningId: 'standard', maxFret: 20 });

  assert.equal(res.outOfRangeNotes.length, 2);
  assert.equal(res.steps.length, 2);
  assert.equal(res.steps[0].note.noteName, 'E2');
  assert.equal(res.steps[1].note.noteName, 'G2');
});

test('respects locked position overrides and adapts neighbors around them', () => {
  const { notes } = parseNoteSequence('C3 D3 E3 F3 G3');
  // Lock E3 (index 2) to 5th string 7th fret (45 + 7 = 52 = E3)
  const res = convertNotesToTab(notes, {
    tuningId: 'standard',
    style: 'balanced',
    lockedPositions: {
      2: { stringIndex: 4, fret: 7 },
    },
  });

  assert.equal(res.steps[2].stringIndex, 4);
  assert.equal(res.steps[2].fret, 7);
  assert.equal(res.steps[2].isLocked, true);
  // Neighboring F3 should adapt smoothly near fret 7-8 rather than jumping down to fret 3
  assert.ok(res.steps[3].fret >= 5, `Expected neighbor to stay near 7F, got ${res.steps[3].fret}F`);
});

test('capo shifts open-string MIDI pitches and outputs capo-relative frets', () => {
  // With Capo 2 on standard tuning, 5th string open = B2 (47), 4th string open = E3 (52)
  const { notes } = parseNoteSequence('B2 C#3 D#3 E3');
  const res = convertNotesToTab(notes, { tuningId: 'standard', style: 'low', capoFret: 2 });

  assert.equal(res.steps.length, 4);
  assert.equal(res.steps[0].stringIndex, 4);
  assert.equal(res.steps[0].fret, 0);
  assert.equal(res.steps[0].finger, 0);
  assert.equal(res.steps[3].stringIndex, 3);
  assert.equal(res.steps[3].fret, 0);
  assert.equal(res.steps[3].finger, 0);

  const ascii = formatAsciiTab(res.steps, 'standard', true, 2);
  assert.ok(ascii.startsWith('# Capo: 2F\n'), `Expected Capo header in ASCII TAB, got:\n${ascii}`);
});

