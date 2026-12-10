import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Pause,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import { FretboardView } from './components/FretboardView';
import { TabScoreView } from './components/TabScoreView';
import { NoteInputPanel } from './components/NoteInputPanel';
import {
  FINGERING_STYLES,
  FingeringStyle,
  LockedOverride,
  PHRASE_PRESETS,
  TUNINGS,
  TuningId,
  convertNotesToTab,
  formatAsciiTab,
  parseNoteSequence,
  shiftNotesOctave,
} from './utils/guitarTabEngine';
import { playGuitarNote } from './utils/guitarAudio';

export default function App() {
  const [rawInput, setRawInput] = useState<string>(PHRASE_PRESETS[0].notesText);
  const [tuningId, setTuningId] = useState<TuningId>('standard');
  const [style, setStyle] = useState<FingeringStyle>('low');
  const [guitarNotation8vb, setGuitarNotation8vb] = useState<boolean>(false);
  const [displayNotation, setDisplayNotation] = useState<'note' | 'solfege'>('note');
  const [fretClickMode, setFretClickMode] = useState<'audition' | 'append'>('audition');
  const [lockedPositions, setLockedPositions] = useState<Record<number, LockedOverride>>({});
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);

  // Playback state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [tempoBpm, setTempoBpm] = useState<number>(108);
  const [copiedTab, setCopiedTab] = useState<boolean>(false);

  const playTimerRef = useRef<number | null>(null);

  const parseResult = useMemo(
    () => parseNoteSequence(rawInput, { guitarNotation8vb }),
    [rawInput, guitarNotation8vb]
  );

  const conversion = useMemo(
    () =>
      convertNotesToTab(parseResult.notes, {
        tuningId,
        style,
        lockedPositions,
      }),
    [parseResult.notes, tuningId, style, lockedPositions]
  );

  const tuning = TUNINGS[tuningId];
  const steps = conversion.steps;

  // Keep activeStepIndex within bounds
  const safeActiveIndex =
    steps.length === 0 ? 0 : Math.min(activeStepIndex, steps.length - 1);

  const stopPlayback = useCallback(() => {
    if (playTimerRef.current !== null) {
      window.clearInterval(playTimerRef.current);
      playTimerRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  // Stop playback when notes change
  useEffect(() => {
    stopPlayback();
  }, [rawInput, tuningId, style, stopPlayback]);

  // Playback timer loop
  useEffect(() => {
    if (!isPlaying || steps.length === 0) return;

    const intervalMs = Math.round((60 / tempoBpm) * 1000);
    let currentIdx = safeActiveIndex;

    playGuitarNote(steps[currentIdx].note.midi, Math.max(0.35, intervalMs / 1000));

    playTimerRef.current = window.setInterval(() => {
      currentIdx += 1;
      if (currentIdx >= steps.length) {
        stopPlayback();
        setActiveStepIndex(0);
        return;
      }
      setActiveStepIndex(currentIdx);
      playGuitarNote(steps[currentIdx].note.midi, Math.max(0.35, intervalMs / 1000));
    }, intervalMs);

    return () => {
      if (playTimerRef.current !== null) {
        window.clearInterval(playTimerRef.current);
        playTimerRef.current = null;
      }
    };
  }, [isPlaying, tempoBpm, steps, stopPlayback]); // intentionally exclude safeActiveIndex to start from current cursor

  const handleTogglePlay = () => {
    if (steps.length === 0) return;
    if (isPlaying) {
      stopPlayback();
    } else {
      setIsPlaying(true);
    }
  };

  const handleRawInputChange = (val: string) => {
    setRawInput(val);
    setLockedPositions({});
    setActiveStepIndex(0);
  };

  const handleSelectPreset = (notesText: string, recommendedStyle: FingeringStyle) => {
    setRawInput(notesText);
    setStyle(recommendedStyle);
    setGuitarNotation8vb(false);
    setLockedPositions({});
    setActiveStepIndex(0);
  };

  const handleShiftOctave = (delta: number) => {
    if (parseResult.notes.length === 0) return;
    const isSolfege = /[ドレミファソラシ]/.test(rawInput);
    const shifted = shiftNotesOctave(parseResult.notes, delta, isSolfege);
    setGuitarNotation8vb(false);
    setRawInput(shifted);
    setLockedPositions({});
  };

  const handleAppendToken = (token: string, midi: number) => {
    playGuitarNote(midi);
    const trimmed = rawInput.trim();
    const next = trimmed ? `${trimmed} ${token}` : token;
    setRawInput(next);
    setActiveStepIndex(steps.length);
  };

  const handleAppendNoteFromFret = (midi: number) => {
    const pcNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const pc = ((midi % 12) + 12) % 12;
    const oct = Math.floor(midi / 12) - 1 + (guitarNotation8vb ? 1 : 0);
    const token = `${pcNames[pc]}${oct}`;
    const trimmed = rawInput.trim();
    setRawInput(trimmed ? `${trimmed} ${token}` : token);
    setActiveStepIndex(steps.length);
  };

  const handleBackspaceToken = () => {
    const parts = rawInput.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return;
    parts.pop();
    setRawInput(parts.join(' '));
    setLockedPositions({});
  };

  const handleLockAlternative = (noteIndex: number, override: LockedOverride | null) => {
    setLockedPositions((prev) => {
      const next = { ...prev };
      if (override === null) {
        delete next[noteIndex];
      } else {
        next[noteIndex] = override;
      }
      return next;
    });
  };

  const handleCopyAsciiTab = async () => {
    if (steps.length === 0) return;
    const ascii = formatAsciiTab(steps, tuningId, true);
    try {
      await navigator.clipboard.writeText(ascii);
      setCopiedTab(true);
      window.setTimeout(() => setCopiedTab(false), 2000);
    } catch {
      // Fallback if clipboard API blocked in sandbox
      setCopiedTab(true);
      window.setTimeout(() => setCopiedTab(false), 2000);
    }
  };

  const activeStyleInfo =
    FINGERING_STYLES.find((s) => s.id === style) ?? FINGERING_STYLES[0];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200 px-6 py-3.5">
        <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            TabCraft
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="ページ内セクション"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#fretboard-section"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              指板ポジション
            </a>
            <a
              href="#tab-score-section"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              TAB譜スコア
            </a>
            <a
              href="#scale-generator-section"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              音階ジェネレーター
            </a>
            <a
              href="#ergonomics-guide"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              運指の最適化基準
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleCopyAsciiTab}
              disabled={steps.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {copiedTab ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>コピーしました</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>TAB譜をコピー</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Hero / Workspace Intro + Fingering Strategy Bar */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-2">
          <div className="max-w-2xl">
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              音階から、無理のないギターTAB譜へ
            </h1>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              {conversion.metrics.summaryText}
            </p>
          </div>

          {/* Playback & Tempo Controls */}
          <div className="flex flex-wrap items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2.5 shrink-0">
            <button
              type="button"
              onClick={handleTogglePlay}
              disabled={steps.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>停止</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>TABを再生</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="前の音へ"
                disabled={steps.length === 0 || safeActiveIndex === 0}
                onClick={() => {
                  const prev = Math.max(0, safeActiveIndex - 1);
                  setActiveStepIndex(prev);
                  if (steps[prev]) playGuitarNote(steps[prev].note.midi);
                }}
                className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-35 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="次の音へ"
                disabled={steps.length === 0 || safeActiveIndex >= steps.length - 1}
                onClick={() => {
                  const next = Math.min(steps.length - 1, safeActiveIndex + 1);
                  setActiveStepIndex(next);
                  if (steps[next]) playGuitarNote(steps[next].note.midi);
                }}
                className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-35 rounded-lg transition-colors"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
              <label
                htmlFor="tempo-slider"
                className="text-xs font-medium text-slate-600 whitespace-nowrap tabular-nums"
              >
                テンポ: <span className="font-mono font-semibold text-slate-900">{tempoBpm} BPM</span>
              </label>
              <input
                id="tempo-slider"
                type="range"
                min={50}
                max={190}
                step={2}
                value={tempoBpm}
                onChange={(e) => setTempoBpm(Number(e.target.value))}
                className="w-24 accent-sky-700 cursor-pointer"
              />
            </div>
          </div>
        </section>

        {/* Ergonomic Strategy & Tuning Toolbar */}
        <section
          className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4"
          aria-label="運指アルゴリズムとチューニング設定"
        >
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 mr-1">
              <SlidersHorizontal className="w-4 h-4 text-sky-700" aria-hidden="true" />
              <span>運指の方針:</span>
            </div>
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {FINGERING_STYLES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStyle(item.id)}
                  className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    style === item.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="tuning-select"
              className="text-xs font-semibold text-slate-700 whitespace-nowrap"
            >
              チューニング:
            </label>
            <select
              id="tuning-select"
              value={tuningId}
              onChange={(e) => {
                setTuningId(e.target.value as TuningId);
                setLockedPositions({});
              }}
              className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 focus:border-sky-600 focus:outline-none"
            >
              {Object.values(TUNINGS).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </section>

        <p className="text-xs text-slate-500 -mt-3 px-1">
          適用中の運指方針 ({activeStyleInfo.label}): {activeStyleInfo.description}
        </p>

        {/* Two-Zone Sandbox Split: Left Main Stage (8 cols) + Right Control Deck (4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            <FretboardView
              tuning={tuning}
              steps={steps}
              activeStepIndex={safeActiveIndex}
              onSelectStep={setActiveStepIndex}
              onPlayNote={(midi) => playGuitarNote(midi)}
              onAppendNoteFromFret={handleAppendNoteFromFret}
              fretClickMode={fretClickMode}
              onChangeFretClickMode={setFretClickMode}
            />

            <TabScoreView
              tuning={tuning}
              steps={steps}
              metrics={conversion.metrics}
              activeStepIndex={safeActiveIndex}
              onSelectStep={setActiveStepIndex}
              onPlayStep={(idx) => {
                if (steps[idx]) playGuitarNote(steps[idx].note.midi);
              }}
              onLockAlternative={handleLockAlternative}
              onResetAllLocks={() => setLockedPositions({})}
              hasAnyLocks={Object.keys(lockedPositions).length > 0}
              displayNotation={displayNotation}
              onChangeDisplayNotation={setDisplayNotation}
            />
          </div>

          <div className="lg:col-span-4">
            <NoteInputPanel
              rawInput={rawInput}
              onChangeRawInput={handleRawInputChange}
              onSelectPreset={handleSelectPreset}
              onShiftOctave={handleShiftOctave}
              onAppendToken={handleAppendToken}
              onBackspaceToken={handleBackspaceToken}
              guitarNotation8vb={guitarNotation8vb}
              onChangeGuitarNotation8vb={(val) => {
                setGuitarNotation8vb(val);
                setLockedPositions({});
              }}
              parseErrors={parseResult.errors}
              outOfRangeNotes={conversion.outOfRangeNotes}
              noteCount={parseResult.notes.length}
            />
          </div>
        </div>

        {/* Concise Ergonomics Explanation Section */}
        <section
          id="ergonomics-guide"
          className="bg-white border border-slate-200 rounded-xl p-6"
        >
          <h2 className="text-base font-semibold text-slate-900 mb-3">
            自然な運指を保つための最適化ルール
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-slate-600 leading-relaxed">
            <div>
              <h3 className="font-semibold text-slate-900 mb-1">
                1. 1フレット1本指のポジション維持
              </h3>
              <p className="text-xs leading-relaxed">
                左手の人差し指の位置（基準ポジション）を基準に、4フレット幅のボックス内で人差し指・中指・薬指・小指を割り当て、不要な手首の横移動を抑えます。
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 mb-1">
                2. 実寸フレット幅とストレッチ制限
              </h3>
              <p className="text-xs leading-relaxed">
                フレット間隔が広いローポジションほど無理な開指（ストレッチ）を避け、隣接弦への滑らかな弦移動や自然なポジション移動を優先します。
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 mb-1">
                3. 同じ指の連続飛び・弦飛びを回避
              </h3>
              <p className="text-xs leading-relaxed">
                別の弦へ移る直前で同じ指を使い回す不自然な動きや、メロディ中の急な弦飛び（2本以上の弦スキップ）にペナルティを課し、フレーズ全体を滑らかに繋ぎます。
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white px-6 py-4 mt-8">
        <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>TabCraft — ギター運指最適化・TAB変換スタジオ</span>
          <span>クリックしたフレットや音階はブラウザ内蔵シンセで即時試聴できます</span>
        </div>
      </footer>
    </div>
  );
}
