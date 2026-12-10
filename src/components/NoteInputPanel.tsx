import React, { useState } from 'react';
import { Delete, Trash2, ArrowDown, ArrowUp } from 'lucide-react';
import {
  OutOfRangeNote,
  PHRASE_PRESETS,
  ParseError,
  SCALE_DEFINITIONS,
  ScalePattern,
  ScaleTypeId,
  generateScaleNotes,
} from '../utils/guitarTabEngine';

interface NoteInputPanelProps {
  rawInput: string;
  onChangeRawInput: (value: string) => void;
  onSelectPreset: (notesText: string, style: 'balanced' | 'low' | 'mid' | 'box' | 'no_stretch') => void;
  onShiftOctave: (delta: number) => void;
  onAppendToken: (token: string, midi: number) => void;
  onBackspaceToken: () => void;
  guitarNotation8vb: boolean;
  onChangeGuitarNotation8vb: (val: boolean) => void;
  parseErrors: ParseError[];
  outOfRangeNotes: OutOfRangeNote[];
  noteCount: number;
}

const CHROMATIC_BUTTONS = [
  { pc: 0, en: 'C', jp: 'ド', isSharp: false },
  { pc: 1, en: 'C#', jp: 'ド#', isSharp: true },
  { pc: 2, en: 'D', jp: 'レ', isSharp: false },
  { pc: 3, en: 'D#', jp: 'レ#', isSharp: true },
  { pc: 4, en: 'E', jp: 'ミ', isSharp: false },
  { pc: 5, en: 'F', jp: 'ファ', isSharp: false },
  { pc: 6, en: 'F#', jp: 'ファ#', isSharp: true },
  { pc: 7, en: 'G', jp: 'ソ', isSharp: false },
  { pc: 8, en: 'G#', jp: 'ソ#', isSharp: true },
  { pc: 9, en: 'A', jp: 'ラ', isSharp: false },
  { pc: 10, en: 'A#', jp: 'ラ#', isSharp: true },
  { pc: 11, en: 'B', jp: 'シ', isSharp: false },
];

const ROOT_OPTIONS = [
  { pc: 0, label: 'C (ド)' },
  { pc: 1, label: 'C# / Db' },
  { pc: 2, label: 'D (レ)' },
  { pc: 3, label: 'Eb / D#' },
  { pc: 4, label: 'E (ミ)' },
  { pc: 5, label: 'F (ファ)' },
  { pc: 6, label: 'F# / Gb' },
  { pc: 7, label: 'G (ソ)' },
  { pc: 8, label: 'Ab / G#' },
  { pc: 9, label: 'A (ラ)' },
  { pc: 10, label: 'Bb / A#' },
  { pc: 11, label: 'B (シ)' },
];

export const NoteInputPanel: React.FC<NoteInputPanelProps> = ({
  rawInput,
  onChangeRawInput,
  onSelectPreset,
  onShiftOctave,
  onAppendToken,
  onBackspaceToken,
  guitarNotation8vb,
  onChangeGuitarNotation8vb,
  parseErrors,
  outOfRangeNotes,
  noteCount,
}) => {
  const [keypadOctave, setKeypadOctave] = useState<number>(3);
  const [scaleRoot, setScaleRoot] = useState<number>(0);
  const [scaleStartOctave, setScaleStartOctave] = useState<number>(3);
  const [scaleId, setScaleId] = useState<ScaleTypeId>('major');
  const [scaleOctaves, setScaleOctaves] = useState<1 | 2>(1);
  const [scalePattern, setScalePattern] = useState<ScalePattern>('ascending');

  const handleGenerateScale = () => {
    const generated = generateScaleNotes({
      rootPitchClass: scaleRoot,
      startOctave: scaleStartOctave,
      octaves: scaleOctaves,
      scaleId,
      pattern: scalePattern,
    });
    onChangeRawInput(generated);
  };

  return (
    <div className="space-y-5">
      {/* Note text input & interactive keypad */}
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <label
            htmlFor="note-sequence-input"
            className="text-base font-semibold text-slate-900"
          >
            音階・メロディを入力
          </label>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {noteCount} 音
          </span>
        </div>

        <p className="text-xs text-slate-500 mb-3">
          英語音名（C3 D3 E3）やカタカナ（ドレミファソラシド）に対応。スペース区切りまたは連続入力ができます。
        </p>

        <textarea
          id="note-sequence-input"
          rows={3}
          value={rawInput}
          onChange={(e) => onChangeRawInput(e.target.value)}
          placeholder="例: C3 D3 E3 F3 G3 A3 B3 C4 または ドレミファソラシド"
          className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3 py-2.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
        />

        {/* Quick utilities under input */}
        <div className="flex flex-wrap items-center justify-between gap-2 mt-2.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onShiftOctave(-1)}
              disabled={noteCount === 0}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap"
              title="入力中の音階を1オクターブ下げます"
            >
              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>-1 Oct</span>
            </button>
            <button
              type="button"
              onClick={() => onShiftOctave(1)}
              disabled={noteCount === 0}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap"
              title="入力中の音階を1オクターブ上げます"
            >
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>+1 Oct</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onBackspaceToken}
              disabled={!rawInput.trim()}
              aria-label="最後の音を削除"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap"
            >
              <Delete className="w-3.5 h-3.5" aria-hidden="true" />
              <span>1音消す</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeRawInput('')}
              disabled={!rawInput.trim()}
              aria-label="入力をすべてクリア"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-50 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>クリア</span>
            </button>
          </div>
        </div>

        {/* Guitar 8vb toggle */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-slate-700">オクターブ解釈</div>
            <div className="text-[11px] text-slate-500">
              ピアノのC4入力をギターの5弦3F (C3実音) として扱う場合は8vbを選択
            </div>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => onChangeGuitarNotation8vb(false)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                !guitarNotation8vb
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              実音
            </button>
            <button
              type="button"
              onClick={() => onChangeGuitarNotation8vb(true)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                guitarNotation8vb
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              記譜 8vb
            </button>
          </div>
        </div>

        {/* Validation errors & out-of-range warnings */}
        {parseErrors.length > 0 && (
          <div
            role="alert"
            className="mt-3 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-1"
          >
            <div className="font-semibold">入力エラー:</div>
            {parseErrors.slice(0, 3).map((err) => (
              <div key={`${err.index}-${err.token}`}>{err.reason}</div>
            ))}
          </div>
        )}

        {outOfRangeNotes.length > 0 && (
          <div
            role="status"
            className="mt-3 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1"
          >
            <div className="font-semibold">
              ギター音域外の音がスキップされました ({outOfRangeNotes.length}音):
            </div>
            {outOfRangeNotes.slice(0, 3).map((o) => (
              <div key={`${o.index}-${o.token}`}>
                {o.token}: {o.reason}
              </div>
            ))}
          </div>
        )}

        {/* Clickable chromatic note pad */}
        <div className="mt-4 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-semibold text-slate-800">
              クリックで音を追加
            </span>
            <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
              {[2, 3, 4, 5].map((oct) => (
                <button
                  key={oct}
                  type="button"
                  onClick={() => setKeypadOctave(oct)}
                  className={`px-2 py-1 text-xs font-mono font-medium rounded-md transition-colors ${
                    keypadOctave === oct
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Oct {oct}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-6 gap-1.5">
            {CHROMATIC_BUTTONS.map((btn) => {
              const token = `${btn.en}${keypadOctave}`;
              const rawMidi = (keypadOctave + 1) * 12 + btn.pc;
              const soundingMidi = guitarNotation8vb ? rawMidi - 12 : rawMidi;
              return (
                <button
                  key={btn.en}
                  type="button"
                  onClick={() => onAppendToken(token, soundingMidi)}
                  className={`flex flex-col items-center justify-center min-h-[44px] py-1.5 px-1 rounded-lg border text-center transition-colors ${
                    btn.isSharp
                      ? 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
                      : 'bg-white border-slate-200 text-slate-900 hover:bg-sky-50 hover:border-sky-300'
                  }`}
                >
                  <span className="text-xs font-mono font-semibold leading-tight">
                    {btn.en}
                  </span>
                  <span
                    className={`text-[10px] leading-tight mt-0.5 ${
                      btn.isSharp ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {btn.jp}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Scale Generator & Presets */}
      <section
        id="scale-generator-section"
        className="bg-white border border-slate-200 rounded-xl p-5"
      >
        <h2 className="text-base font-semibold text-slate-900">
          スケール生成 &amp; 定番フレーズ
        </h2>
        <p className="text-xs text-slate-500 mt-0.5 mb-3">
          よく使うスケールや練習フレーズをワンクリックで読み込めます
        </p>

        {/* Presets */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {PHRASE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                onSelectPreset(preset.notesText, preset.recommendedStyle)
              }
              className="px-3 py-1.5 min-h-[36px] text-xs font-medium text-slate-700 bg-slate-100 hover:bg-sky-50 hover:text-sky-800 rounded-lg transition-colors whitespace-nowrap"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Custom Scale Builder */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="scale-root-select"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                ルート音 (主音)
              </label>
              <select
                id="scale-root-select"
                value={scaleRoot}
                onChange={(e) => setScaleRoot(Number(e.target.value))}
                className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              >
                {ROOT_OPTIONS.map((opt) => (
                  <option key={opt.pc} value={opt.pc}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="scale-type-select"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                スケール種類
              </label>
              <select
                id="scale-type-select"
                value={scaleId}
                onChange={(e) => setScaleId(e.target.value as ScaleTypeId)}
                className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              >
                {SCALE_DEFINITIONS.map((sc) => (
                  <option key={sc.id} value={sc.id}>
                    {sc.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label
                htmlFor="scale-oct-start"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                開始オクターブ
              </label>
              <select
                id="scale-oct-start"
                value={scaleStartOctave}
                onChange={(e) => setScaleStartOctave(Number(e.target.value))}
                className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              >
                <option value={2}>2 (低音弦)</option>
                <option value={3}>3 (中音域)</option>
                <option value={4}>4 (高音域)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="scale-octaves"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                オクターブ数
              </label>
              <select
                id="scale-octaves"
                value={scaleOctaves}
                onChange={(e) => setScaleOctaves(Number(e.target.value) as 1 | 2)}
                className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              >
                <option value={1}>1 オクターブ</option>
                <option value={2}>2 オクターブ</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="scale-pattern"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                並びパターン
              </label>
              <select
                id="scale-pattern"
                value={scalePattern}
                onChange={(e) => setScalePattern(e.target.value as ScalePattern)}
                className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              >
                <option value="ascending">上行</option>
                <option value="descending">下降</option>
                <option value="up_down">往復</option>
                <option value="thirds">3度飛ばし</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerateScale}
            className="w-full min-h-[42px] px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
          >
            この音階を生成してTAB変換
          </button>
        </div>
      </section>
    </div>
  );
};
