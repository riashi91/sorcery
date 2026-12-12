import React, { useState } from 'react';
import { X, Upload, RotateCcw, Sparkles, Link2 } from 'lucide-react';
import {
  ALL_SPRITE_KEYS,
  SPRITE_CONFIG,
  SPRITE_KEY_LABELS,
  applyReferencePreset,
  clearAllCustomSprites,
  setSpriteConfigEntry,
} from '../game/sprites';
import { SpriteKey } from '../game/types';
import { SpritePreview } from './SpritePreview';

interface AssetModalProps {
  onClose: () => void;
  spriteVersion: number;
  onSpritesChanged: () => void;
}

export const AssetModal: React.FC<AssetModalProps> = ({
  onClose,
  spriteVersion,
  onSpritesChanged,
}) => {
  const [sliceMode, setSliceMode] = useState<'grid' | 'rect'>('grid');
  const [cols, setCols] = useState(1);
  const [rows, setRows] = useState(1);
  const [frame, setFrame] = useState(0);
  const [sx, setSx] = useState(0);
  const [sy, setSy] = useState(0);
  const [sw, setSw] = useState(64);
  const [sh, setSh] = useState(64);
  const [chromaKey, setChromaKey] = useState(true);
  const [dragKey, setDragKey] = useState<SpriteKey | null>(null);
  const [urlTargetKey, setUrlTargetKey] = useState<SpriteKey>('jack_idle');
  const [urlInput, setUrlInput] = useState('');

  const buildEntry = (src: string, key: SpriteKey) => {
    const isSceneOrTile =
      key === 'room_bg' ||
      key === 'asgard_bg' ||
      key.startsWith('bg_') ||
      key === 'platform_moss' ||
      key === 'platform_stone';
    if (sliceMode === 'rect') {
      return {
        src,
        sx,
        sy,
        sw,
        sh,
        chromaKey: isSceneOrTile ? false : chromaKey,
      };
    }
    return {
      src,
      cols: cols > 1 || rows > 1 ? cols : undefined,
      rows: cols > 1 || rows > 1 ? rows : undefined,
      frame: cols > 1 || rows > 1 ? frame : undefined,
      chromaKey: isSceneOrTile ? false : chromaKey,
    };
  };

  const handleFileForKey = (key: SpriteKey, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      setSpriteConfigEntry(key, buildEntry(dataUrl, key));
      onSpritesChanged();
    };
    reader.readAsDataURL(file);
  };

  const handleApplyUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    setSpriteConfigEntry(urlTargetKey, buildEntry(trimmed, urlTargetKey));
    onSpritesChanged();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col rounded-lg border border-[#4A5B65] bg-[#1F292E] text-[#ECE7DC] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#38464E] px-5 py-3.5">
          <div>
            <h2 className="font-display text-lg font-bold tracking-wide text-[#F4C44E]">
              Реєстр Ассетів (SPRITE_CONFIG)
            </h2>
            <p className="text-xs text-[#A9B7BF]">
              Перетягни зображення на картку, вибери файл або встав URL · Завантажені спрайти миттєво замінюють стандартні
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-md border border-[#4A5B65] p-1.5 text-[#C8D2D9] hover:bg-[#314047] hover:text-white"
            aria-label="Закрити панель асетів"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Sheet slicing & preset bar */}
        <div className="flex flex-col gap-2.5 border-b border-[#38464E] bg-[#253137] px-5 py-2.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex rounded border border-[#4A5B65] bg-[#182024] p-0.5">
                <button
                  type="button"
                  onClick={() => setSliceMode('grid')}
                  className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                    sliceMode === 'grid' ? 'bg-[#7B5294] text-white' : 'text-[#A9B7BF]'
                  }`}
                >
                  Сітка (cols/rows)
                </button>
                <button
                  type="button"
                  onClick={() => setSliceMode('rect')}
                  className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                    sliceMode === 'rect' ? 'bg-[#7B5294] text-white' : 'text-[#A9B7BF]'
                  }`}
                >
                  Прямокутник (sx/sy)
                </button>
              </div>

              {sliceMode === 'grid' ? (
                <>
                  <label className="flex items-center gap-1 text-[#C8D2D9]">
                    <span>Стовпці:</span>
                    <input
                      type="number"
                      min={1}
                      max={16}
                      value={cols}
                      onChange={(e) => setCols(Math.max(1, Number(e.target.value) || 1))}
                      className="w-11 rounded border border-[#4A5B65] bg-[#182024] px-1 py-0.5 text-center font-mono-num text-white"
                    />
                  </label>
                  <label className="flex items-center gap-1 text-[#C8D2D9]">
                    <span>Рядки:</span>
                    <input
                      type="number"
                      min={1}
                      max={16}
                      value={rows}
                      onChange={(e) => setRows(Math.max(1, Number(e.target.value) || 1))}
                      className="w-11 rounded border border-[#4A5B65] bg-[#182024] px-1 py-0.5 text-center font-mono-num text-white"
                    />
                  </label>
                  <label className="flex items-center gap-1 text-[#C8D2D9]">
                    <span>Кадр:</span>
                    <input
                      type="number"
                      min={0}
                      max={255}
                      value={frame}
                      onChange={(e) => setFrame(Math.max(0, Number(e.target.value) || 0))}
                      className="w-11 rounded border border-[#4A5B65] bg-[#182024] px-1 py-0.5 text-center font-mono-num text-white"
                    />
                  </label>
                </>
              ) : (
                <>
                  <label className="flex items-center gap-1 text-[#C8D2D9]">
                    <span>sx:</span>
                    <input
                      type="number"
                      min={0}
                      value={sx}
                      onChange={(e) => setSx(Math.max(0, Number(e.target.value) || 0))}
                      className="w-12 rounded border border-[#4A5B65] bg-[#182024] px-1 py-0.5 text-center font-mono-num text-white"
                    />
                  </label>
                  <label className="flex items-center gap-1 text-[#C8D2D9]">
                    <span>sy:</span>
                    <input
                      type="number"
                      min={0}
                      value={sy}
                      onChange={(e) => setSy(Math.max(0, Number(e.target.value) || 0))}
                      className="w-12 rounded border border-[#4A5B65] bg-[#182024] px-1 py-0.5 text-center font-mono-num text-white"
                    />
                  </label>
                  <label className="flex items-center gap-1 text-[#C8D2D9]">
                    <span>sw:</span>
                    <input
                      type="number"
                      min={4}
                      value={sw}
                      onChange={(e) => setSw(Math.max(4, Number(e.target.value) || 32))}
                      className="w-12 rounded border border-[#4A5B65] bg-[#182024] px-1 py-0.5 text-center font-mono-num text-white"
                    />
                  </label>
                  <label className="flex items-center gap-1 text-[#C8D2D9]">
                    <span>sh:</span>
                    <input
                      type="number"
                      min={4}
                      value={sh}
                      onChange={(e) => setSh(Math.max(4, Number(e.target.value) || 32))}
                      className="w-12 rounded border border-[#4A5B65] bg-[#182024] px-1 py-0.5 text-center font-mono-num text-white"
                    />
                  </label>
                </>
              )}

              <label className="flex cursor-pointer items-center gap-1.5 text-[#C8D2D9]">
                <input
                  type="checkbox"
                  checked={chromaKey}
                  onChange={(e) => setChromaKey(e.target.checked)}
                  className="accent-[#F4C44E]"
                />
                <span>Авто-вирізання фону</span>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  applyReferencePreset();
                  onSpritesChanged();
                }}
                className="flex items-center gap-1.5 rounded border border-[#7B5294] bg-[#7B5294]/30 px-3 py-1.5 font-medium text-[#EAD9F7] hover:bg-[#7B5294]/50 whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#F4C44E]" />
                <span>Готові референси</span>
              </button>
              <button
                onClick={() => {
                  clearAllCustomSprites();
                  onSpritesChanged();
                }}
                className="flex items-center gap-1.5 rounded border border-[#4A5B65] bg-[#2D3B42] px-3 py-1.5 font-medium text-[#D6DFE5] hover:bg-[#3A4B54] whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Процедурний фентезі-арт</span>
              </button>
            </div>
          </div>

          {/* Quick URL / Path binding bar */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={urlTargetKey}
              onChange={(e) => setUrlTargetKey(e.target.value as SpriteKey)}
              className="rounded border border-[#4A5B65] bg-[#182024] px-2 py-1 text-[11px] text-white"
            >
              {ALL_SPRITE_KEYS.map((k) => (
                <option key={k} value={k}>
                  {SPRITE_KEY_LABELS[k]}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Шлях, URL або data:image/... для швидкого підключення"
              className="min-w-[200px] flex-1 rounded border border-[#4A5B65] bg-[#182024] px-2.5 py-1 text-[11px] text-white placeholder-[#6D7D87]"
            />
            <button
              type="button"
              onClick={handleApplyUrl}
              className="flex items-center gap-1 rounded border border-[#F4C44E]/70 bg-[#F4C44E]/15 px-3 py-1 text-[11px] font-semibold text-[#F4C44E] hover:bg-[#F4C44E]/25 whitespace-nowrap"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>Підключити URL</span>
            </button>
          </div>
        </div>

        {/* Grid of sprite slots */}
        <div className="celtic-scroll grid flex-1 grid-cols-1 gap-2.5 overflow-y-auto p-5 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_SPRITE_KEYS.map((key) => {
            const hasCustom = Boolean(SPRITE_CONFIG[key]);
            return (
              <div
                key={key}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragKey(key);
                }}
                onDragLeave={() => setDragKey(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragKey(null);
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleFileForKey(key, file);
                }}
                className={`flex items-center justify-between gap-2.5 rounded-md border p-2.5 transition-colors ${
                  dragKey === key
                    ? 'border-[#F4C44E] bg-[#36464F]'
                    : 'border-[#38464E] bg-[#26333A]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-[#4A5B65] bg-[#182024]">
                    <SpritePreview spriteKey={key} size={32} version={spriteVersion} />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-white">
                      {SPRITE_KEY_LABELS[key]}
                    </div>
                    <div className="truncate font-mono-num text-[11px] text-[#95A6B0]">
                      {key} · {hasCustom ? 'зображення' : 'процедурний арт'}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <label className="cursor-pointer rounded border border-[#4A5B65] bg-[#314047] px-2 py-1 text-[11px] font-medium text-[#ECE7DC] hover:border-[#F4C44E] hover:text-[#F4C44E]">
                    <Upload className="inline h-3 w-3" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileForKey(key, file);
                      }}
                    />
                  </label>
                  {hasCustom && (
                    <button
                      onClick={() => {
                        setSpriteConfigEntry(key, null);
                        onSpritesChanged();
                      }}
                      className="rounded border border-[#5C3A42] bg-[#3D252B] px-1.5 py-1 text-[11px] text-[#F2A7B0] hover:bg-[#523039]"
                      title="Скинути"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
