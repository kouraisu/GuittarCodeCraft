import React from 'react';
import { Lock, RotateCcw } from 'lucide-react';
import {
  FINGER_NAMES,
  FingerNumber,
  LockedOverride,
  TabMetrics,
  TabStep,
  TuningPreset,
} from '../utils/guitarTabEngine';

interface TabScoreViewProps {
  tuning: TuningPreset;
  steps: TabStep[];
  metrics: TabMetrics;
  activeStepIndex: number;
  onSelectStep: (index: number) => void;
  onPlayStep: (index: number) => void;
  onLockAlternative: (
    noteIndex: number,
    override: LockedOverride | null
  ) => void;
  onResetAllLocks: () => void;
  hasAnyLocks: boolean;
  displayNotation: 'note' | 'solfege';
  onChangeDisplayNotation: (mode: 'note' | 'solfege') => void;
}

const FINGER_TEXT_COLOR: Record<FingerNumber, string> = {
  0: 'text-slate-600',
  1: 'text-sky-700',
  2: 'text-emerald-700',
  3: 'text-amber-700',
  4: 'text-rose-700',
};

const MEASURE_SIZE = 8;

export const TabScoreView: React.FC<TabScoreViewProps> = ({
  tuning,
  steps,
  metrics,
  activeStepIndex,
  onSelectStep,
  onPlayStep,
  onLockAlternative,
  onResetAllLocks,
  hasAnyLocks,
  displayNotation,
  onChangeDisplayNotation,
}) => {
  const activeStep = steps[activeStepIndex] ?? null;

  // Split steps into 8-note measures for clean wrapping without horizontal overflow
  const measures: Array<{ startIdx: number; items: TabStep[] }> = [];
  for (let i = 0; i < steps.length; i += MEASURE_SIZE) {
    measures.push({
      startIdx: i,
      items: steps.slice(i, i + MEASURE_SIZE),
    });
  }

  return (
    <section
      id="tab-score-section"
      className="bg-white border border-slate-200 rounded-xl p-5"
      aria-label="変換されたギターTAB譜と運指分析"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            ギターTAB譜 &amp; 推奨運指
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            各音をクリックすると、その音の発音と代替ポジションの確認・固定ができます
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasAnyLocks && (
            <button
              type="button"
              onClick={onResetAllLocks}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>固定をすべて解除</span>
            </button>
          )}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => onChangeDisplayNotation('note')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                displayNotation === 'note'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              英語表記 (C D E)
            </button>
            <button
              type="button"
              onClick={() => onChangeDisplayNotation('solfege')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                displayNotation === 'solfege'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ドレミ表記
            </button>
          </div>
        </div>
      </div>

      {steps.length === 0 ? (
        <div className="py-12 text-center border border-dashed border-slate-200 rounded-lg bg-slate-50/50">
          <p className="text-sm font-medium text-slate-700">
            表示できる音階がまだありません
          </p>
          <p className="text-xs text-slate-500 mt-1">
            右側の入力欄に「C3 D3 E3 F3 G3」や「ドレミファソラシド」を入力してください
          </p>
        </div>
      ) : (
        <div className="space-y-6" data-testid="tab-measures-container">
          {measures.map((measure, mIdx) => (
            <div
              key={mIdx}
              className="overflow-x-auto pb-1"
            >
              <div className="inline-flex min-w-full items-stretch">
                {/* String labels column */}
                <div className="flex flex-col justify-between pr-2.5 border-r-2 border-slate-400 select-none shrink-0 w-9">
                  <div className="h-7 flex items-center justify-end text-[11px] font-medium text-slate-400">
                    音名
                  </div>
                  {tuning.stringLabels.map((lbl, sIdx) => (
                    <div
                      key={`${lbl}-${sIdx}`}
                      className="h-7 flex items-center justify-end text-xs font-mono font-semibold text-slate-700"
                    >
                      {lbl}
                    </div>
                  ))}
                  <div className="h-7 flex items-center justify-end text-[11px] font-medium text-slate-500">
                    指
                  </div>
                </div>

                {/* Measure notes */}
                <div className="flex flex-1 border-r-2 border-slate-300">
                  {measure.items.map((step, offset) => {
                    const globalIdx = measure.startIdx + offset;
                    const isActive = globalIdx === activeStepIndex;
                    return (
                      <button
                        key={`${globalIdx}-${step.note.midi}`}
                        type="button"
                        onClick={() => {
                          onSelectStep(globalIdx);
                          onPlayStep(globalIdx);
                        }}
                        aria-label={`${globalIdx + 1}音目 ${step.note.noteName} ${step.stringIndex + 1}弦${step.fret}フレット ${FINGER_NAMES[step.finger]}`}
                        aria-pressed={isActive}
                        className={`group relative flex flex-col justify-between flex-1 min-w-[54px] max-w-[82px] py-0 px-0.5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 rounded-md ${
                          isActive
                            ? 'bg-sky-50/90 ring-1 ring-sky-500/40'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        {/* Note name + shift cue */}
                        <div className="h-7 flex items-center justify-center gap-0.5 text-[11px] font-medium text-slate-600 tabular-nums">
                          {step.isPositionShift && (
                            <span
                              className="text-amber-600 font-semibold"
                              title={`ポジション移動 (${step.shiftDelta > 0 ? `+${step.shiftDelta}` : step.shiftDelta}F)`}
                            >
                              {step.shiftDelta > 0 ? '↗' : '↙'}
                            </span>
                          )}
                          <span className={isActive ? 'text-sky-800 font-semibold' : ''}>
                            {displayNotation === 'note'
                              ? step.note.noteName
                              : step.note.solfege}
                          </span>
                        </div>

                        {/* 6 guitar strings */}
                        {Array.from({ length: 6 }, (_, sIdx) => {
                          const isNoteHere = sIdx === step.stringIndex;
                          return (
                            <div
                              key={sIdx}
                              className="relative h-7 flex items-center justify-center"
                            >
                              {/* String horizontal line */}
                              <div
                                className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-slate-300"
                                style={{ height: sIdx >= 3 ? '1.5px' : '1px' }}
                                aria-hidden="true"
                              />
                              {isNoteHere && (
                                <span
                                  className={`relative z-10 inline-flex items-center justify-center min-w-[24px] px-1.5 h-5 text-sm font-mono font-semibold tabular-nums rounded ${
                                    isActive
                                      ? 'bg-sky-700 text-white'
                                      : 'bg-white text-slate-900 group-hover:bg-sky-50'
                                  }`}
                                >
                                  {step.fret}
                                  {step.isLocked && (
                                    <Lock
                                      className="w-2.5 h-2.5 ml-0.5 opacity-80"
                                      aria-hidden="true"
                                    />
                                  )}
                                </span>
                              )}
                            </div>
                          );
                        })}

                        {/* Finger assignment row */}
                        <div
                          className={`h-7 flex items-center justify-center text-xs font-mono font-semibold tabular-nums ${
                            FINGER_TEXT_COLOR[step.finger]
                          }`}
                        >
                          {step.finger === 0 ? 'O' : step.finger}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Selected Step Inspector & Alternative Positions */}
      {activeStep && (
        <div className="mt-5 pt-4 border-t border-slate-200">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1 max-w-xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-slate-900 text-sm">
                  {activeStepIndex + 1}音目の運指詳細
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-slate-700">
                  {activeStep.note.noteName} ({activeStep.note.solfege})
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {activeStep.stringIndex + 1}弦 {activeStep.fret}F /{' '}
                  {FINGER_NAMES[activeStep.finger]}
                </span>
                {activeStep.isPositionShift && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-700 font-medium">
                      ポジション移動あり
                    </span>
                  </>
                )}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {activeStep.reason}
              </p>
            </div>

            {activeStep.isLocked && (
              <button
                type="button"
                onClick={() => onLockAlternative(activeStep.note.index, null)}
                className="px-3 py-1.5 min-h-[36px] text-xs font-medium text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                この音の固定を解除
              </button>
            )}
          </div>

          {activeStep.alternatives.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-medium text-slate-600 mb-2">
                別の弦・フレットで弾く（クリックするとその位置に固定して前後を再最適化します）:
              </p>
              <div className="flex flex-wrap gap-2">
                {activeStep.alternatives.map((alt) => (
                  <button
                    key={`${alt.stringIndex}-${alt.fret}`}
                    type="button"
                    onClick={() =>
                      onLockAlternative(activeStep.note.index, {
                        stringIndex: alt.stringIndex,
                        fret: alt.fret,
                      })
                    }
                    className="px-3 py-1.5 min-h-[36px] text-xs font-mono font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {alt.noteLabel}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4-column ergonomic metrics strip (unboxed hairline layout, tabular numerals) */}
      {steps.length > 0 && (
        <div className="mt-5 pt-4 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <div className="text-xs text-slate-500">使用フレット範囲</div>
            <div className="text-lg font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
              {metrics.maxFret === 0 && metrics.openStringCount > 0
                ? '0F (開放)'
                : `${metrics.minFret}F – ${metrics.maxFret}F`}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">ポジション移動</div>
            <div className="text-lg font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
              {metrics.positionShifts} 回
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">最大指幅 (スパン)</div>
            <div className="text-lg font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
              {metrics.maxSpan === 0 ? '開放のみ' : `${metrics.maxSpan} フレット`}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">運指の自然さ</div>
            <div className="text-sm font-semibold text-emerald-700 mt-1">
              {metrics.comfortLabel}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
