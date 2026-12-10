import React, { useEffect, useRef } from 'react';
import {
  FINGER_NAMES,
  FingerNumber,
  TabStep,
  TuningPreset,
  midiToNoteName,
} from '../utils/guitarTabEngine';

interface FretboardViewProps {
  tuning: TuningPreset;
  steps: TabStep[];
  activeStepIndex: number;
  onSelectStep: (index: number) => void;
  onPlayNote: (midi: number) => void;
  onAppendNoteFromFret?: (midi: number) => void;
  fretClickMode: 'audition' | 'append';
  onChangeFretClickMode: (mode: 'audition' | 'append') => void;
}

const FINGER_COLORS: Record<FingerNumber, { bg: string; ring: string }> = {
  0: { bg: '#475569', ring: '#cbd5e1' },
  1: { bg: '#0284c7', ring: '#bae6fd' },
  2: { bg: '#059669', ring: '#a7f3d0' },
  3: { bg: '#d97706', ring: '#fde68a' },
  4: { bg: '#e11d48', ring: '#fecdd3' },
};

const INLAY_FRETS = new Set([3, 5, 7, 9, 12, 15, 17]);

export const FretboardView: React.FC<FretboardViewProps> = ({
  tuning,
  steps,
  activeStepIndex,
  onSelectStep,
  onPlayNote,
  onAppendNoteFromFret,
  fretClickMode,
  onChangeFretClickMode,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const maxStepFret = steps.reduce((acc, s) => Math.max(acc, s.fret), 0);
  const visibleFrets = Math.max(15, Math.min(20, maxStepFret + 2));

  const activeStep = steps[activeStepIndex] ?? null;
  const anchorFret = activeStep ? activeStep.anchorFret : 1;

  // SVG coordinate geometry
  const width = 960;
  const height = 256;
  const nutX = 64;
  const rightPad = 24;
  const boardWidth = width - nutX - rightPad;
  const fretWidth = boardWidth / visibleFrets;
  const topY = 40;
  const stringGap = 32;
  const boardHeight = stringGap * 5;

  const getFretCenterX = (fret: number): number => {
    if (fret === 0) return nutX - 20;
    return nutX + (fret - 0.5) * fretWidth;
  };

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || !activeStep) return;
    if (el.scrollWidth <= el.clientWidth) return;
    const svgX = getFretCenterX(activeStep.fret);
    const ratio = svgX / width;
    const targetScrollLeft = Math.max(
      0,
      ratio * el.scrollWidth - el.clientWidth / 2
    );
    el.scrollTo({ left: targetScrollLeft, behavior: 'smooth' });
  }, [activeStepIndex, activeStep?.fret, visibleFrets]);

  // Highlighted 4-fret hand box
  const boxStartFret = Math.max(1, Math.min(visibleFrets - 3, anchorFret));
  const boxX = nutX + (boxStartFret - 1) * fretWidth;
  const boxW = Math.min(4, visibleFrets - boxStartFret + 1) * fretWidth;

  return (
    <section
      id="fretboard-section"
      className="bg-white border border-slate-200 rounded-xl p-5"
      aria-label="ギター指板と左手のポジション"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            指板ポジション &amp; 左手ボックス
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {activeStep
              ? `現在 ${activeStepIndex + 1}音目: ${activeStep.note.noteName} (${activeStep.note.solfege}) · ${activeStep.stringIndex + 1}弦 ${activeStep.fret}フレット · ${FINGER_NAMES[activeStep.finger]} · 第${activeStep.anchorFret}ポジション基準`
              : '音階を入力すると左手の押弦位置と移動範囲が表示されます'}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => onChangeFretClickMode('audition')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              fretClickMode === 'audition'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            クリックで試聴
          </button>
          <button
            type="button"
            onClick={() => onChangeFretClickMode('append')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              fretClickMode === 'append'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            クリックで音追加
          </button>
        </div>
      </div>

      <div ref={scrollContainerRef} className="overflow-x-auto pb-1">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[700px] h-auto select-none"
          role="img"
          aria-label="ギターのフレットボード図"
          data-testid="guitar-fretboard-svg"
        >
          {/* Fretboard wood surface */}
          <rect
            x={nutX}
            y={topY - 12}
            width={boardWidth}
            height={boardHeight + 24}
            rx={6}
            fill="#faf8f5"
            stroke="#cbd5e1"
            strokeWidth={1}
          />

          {/* Active 4-fret hand position box */}
          {activeStep && (
            <g>
              <rect
                x={boxX + 2}
                y={topY - 10}
                width={boxW - 4}
                height={boardHeight + 20}
                rx={4}
                fill="#0284c7"
                fillOpacity={0.08}
                stroke="#0284c7"
                strokeOpacity={0.38}
                strokeWidth={1.5}
                strokeDasharray="4 3"
              />
              <text
                x={boxX + boxW / 2}
                y={topY - 21}
                textAnchor="middle"
                className="text-[11px] font-medium fill-sky-700"
              >
                左手ポジション ({boxStartFret}F〜{Math.min(visibleFrets, boxStartFret + 3)}F)
              </text>
            </g>
          )}

          {/* Nut */}
          <rect
            x={nutX - 4}
            y={topY - 12}
            width={6}
            height={boardHeight + 24}
            rx={1.5}
            fill="#334155"
          />

          {/* Fret wires & fret numbers */}
          {Array.from({ length: visibleFrets }, (_, i) => {
            const fretNum = i + 1;
            const x = nutX + fretNum * fretWidth;
            const centerX = getFretCenterX(fretNum);
            return (
              <g key={fretNum}>
                <line
                  x1={x}
                  y1={topY - 12}
                  x2={x}
                  y2={topY + boardHeight + 12}
                  stroke="#cbd5e1"
                  strokeWidth={fretNum === 12 ? 2.5 : 1.5}
                />
                {INLAY_FRETS.has(fretNum) && (
                  <>
                    {fretNum === 12 ? (
                      <>
                        <circle
                          cx={centerX}
                          cy={topY + stringGap * 1.5}
                          r={4.5}
                          fill="#cbd5e1"
                        />
                        <circle
                          cx={centerX}
                          cy={topY + stringGap * 3.5}
                          r={4.5}
                          fill="#cbd5e1"
                        />
                      </>
                    ) : (
                      <circle
                        cx={centerX}
                        cy={topY + stringGap * 2.5}
                        r={4.5}
                        fill="#cbd5e1"
                      />
                    )}
                  </>
                )}
                <text
                  x={centerX}
                  y={topY + boardHeight + 34}
                  textAnchor="middle"
                  className="text-[11px] font-mono fill-slate-500 tabular-nums"
                >
                  {fretNum}
                </text>
              </g>
            );
          })}

          <text
            x={nutX - 20}
            y={topY + boardHeight + 34}
            textAnchor="middle"
            className="text-[11px] font-mono fill-slate-400"
          >
            0
          </text>

          {/* Strings (0 = 1st string top, 5 = 6th string bottom) */}
          {tuning.stringLabels.map((label, sIdx) => {
            const y = topY + sIdx * stringGap;
            const strokeW = 1.1 + sIdx * 0.36;
            return (
              <g key={`${label}-${sIdx}`}>
                <text
                  x={18}
                  y={y + 4}
                  textAnchor="middle"
                  className="text-[12px] font-mono font-semibold fill-slate-700"
                >
                  {label}
                </text>
                <line
                  x1={nutX}
                  y1={y}
                  x2={nutX + boardWidth}
                  y2={y}
                  stroke="#64748b"
                  strokeWidth={strokeW}
                />
              </g>
            );
          })}

          {/* Interactive hit targets for every fret/string */}
          {Array.from({ length: 6 }, (_, sIdx) =>
            Array.from({ length: visibleFrets + 1 }, (_, fretNum) => {
              const cx = getFretCenterX(fretNum);
              const cy = topY + sIdx * stringGap;
              const midi = tuning.openMidi[sIdx] + fretNum;
              return (
                <circle
                  key={`hit-${sIdx}-${fretNum}`}
                  cx={cx}
                  cy={cy}
                  r={12}
                  fill="transparent"
                  className="cursor-pointer hover:fill-sky-500/15 transition-colors"
                  onClick={() => {
                    onPlayNote(midi);
                    if (fretClickMode === 'append' && onAppendNoteFromFret) {
                      onAppendNoteFromFret(midi);
                    }
                  }}
                >
                  <title>{`${sIdx + 1}弦 ${fretNum}F (${midiToNoteName(midi)})`}</title>
                </circle>
              );
            })
          )}

          {/* Planned phrase positions (subtle ghost dots) */}
          {steps.map((step, idx) => {
            if (idx === activeStepIndex || step.fret > visibleFrets) return null;
            const cx = getFretCenterX(step.fret);
            const cy = topY + step.stringIndex * stringGap;
            const colors = FINGER_COLORS[step.finger];
            return (
              <g
                key={`step-ghost-${idx}`}
                className="cursor-pointer"
                onClick={() => {
                  onSelectStep(idx);
                  onPlayNote(step.note.midi);
                }}
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={9}
                  fill="#ffffff"
                  stroke={colors.bg}
                  strokeWidth={1.6}
                  opacity={0.85}
                />
                <text
                  x={cx}
                  y={cy + 3.5}
                  textAnchor="middle"
                  className="text-[10px] font-mono font-semibold"
                  fill={colors.bg}
                >
                  {step.finger === 0 ? 'O' : step.finger}
                </text>
              </g>
            );
          })}

          {/* Active step highlight marker */}
          {activeStep && activeStep.fret <= visibleFrets && (
            <g
              className="cursor-pointer"
              onClick={() => onPlayNote(activeStep.note.midi)}
            >
              <circle
                cx={getFretCenterX(activeStep.fret)}
                cy={topY + activeStep.stringIndex * stringGap}
                r={15}
                fill={FINGER_COLORS[activeStep.finger].ring}
              />
              <circle
                cx={getFretCenterX(activeStep.fret)}
                cy={topY + activeStep.stringIndex * stringGap}
                r={11.5}
                fill={FINGER_COLORS[activeStep.finger].bg}
              />
              <text
                x={getFretCenterX(activeStep.fret)}
                y={topY + activeStep.stringIndex * stringGap + 4}
                textAnchor="middle"
                className="text-[12px] font-mono font-semibold fill-white"
              >
                {activeStep.finger === 0 ? 'O' : activeStep.finger}
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Finger legend using clean inline unboxed text */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 mt-2 border-t border-slate-100 text-xs text-slate-600">
        <span className="font-medium text-slate-700">指番号ガイド:</span>
        {([0, 1, 2, 3, 4] as FingerNumber[]).map((fg) => (
          <span key={fg} className="inline-flex items-center gap-1.5">
            <span
              className="inline-flex items-center justify-center w-5 h-5 rounded-full text-[11px] font-mono font-semibold text-white"
              style={{ backgroundColor: FINGER_COLORS[fg].bg }}
            >
              {fg === 0 ? 'O' : fg}
            </span>
            <span>{FINGER_NAMES[fg]}</span>
          </span>
        ))}
      </div>
    </section>
  );
};
