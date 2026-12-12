import React from 'react';
import { X } from 'lucide-react';
import { MONSTER_META, WIZARD_PALETTES } from '../game/sprites';
import { GameHUDState, MonsterType, RoomDef } from '../game/types';
import { SpritePreview } from './SpritePreview';

interface MapModalProps {
  levels: RoomDef[];
  hud: GameHUDState;
  rescuedWizardRooms: Set<number>;
  onClose: () => void;
  onTeleportRoom?: (roomId: number) => void;
}

const MONSTER_LIST: MonsterType[] = [
  'ghost',
  'evil_warlock',
  'boar_head',
  'astral_eyeball',
  'tribal_mask',
  'crimson_beholder',
];

export const MapModal: React.FC<MapModalProps> = ({
  levels,
  hud,
  rescuedWizardRooms,
  onClose,
  onTeleportRoom,
}) => {
  const visitedSet = new Set(hud.visitedRooms);

  // Adjacent frontier rooms reachable via visible doors from already visited rooms
  const adjacentSet = new Set<number>();
  for (const r of levels) {
    if (!visitedSet.has(r.id)) continue;
    for (const d of r.doors) {
      if (!d.hidden && !visitedSet.has(d.targetRoomId)) {
        adjacentSet.add(d.targetRoomId);
      }
    }
  }

  const discoveredCount = hud.visitedRooms.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-lg border border-[#4A5B65] bg-[#1F292E] text-[#ECE7DC] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#38464E] px-5 py-3.5">
          <div>
            <h2 className="font-display text-lg font-bold tracking-wide text-[#F4C44E]">
              Карта {hud.totalRooms} Кімнат і Прогрес Завдань
            </h2>
            <p className="text-xs text-[#A9B7BF]">
              Досліджено: {discoveredCount} / {hud.totalRooms} · Врятовано чаклунів: {hud.rescuedWizards.length} / 8 · Знищено монстрів: {hud.totalKills} / 6 видів
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-md border border-[#4A5B65] p-1.5 text-[#C8D2D9] hover:bg-[#314047] hover:text-white"
            aria-label="Закрити карту"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="celtic-scroll grid flex-1 gap-5 overflow-y-auto p-5 lg:grid-cols-[1.45fr_1fr]">
          {/* Dynamic World Map Grid with Fog of War */}
          <div>
            {(() => {
              const gridCols = Math.max(1, ...levels.map((r) => r.mapX + 1));
              const gridRows = Math.max(1, ...levels.map((r) => r.mapY + 1));
              return (
                <>
                  <div className="mb-2 flex items-center justify-between text-xs text-[#A9B7BF]">
                    <span>Карта лабіринту ({gridCols}×{gridRows} · туман війни)</span>
                    {hud.editorActive && <span className="text-[#F4C44E]">Режим редактора: клік перемістить у кімнату</span>}
                  </div>
                  <div
                    className="grid gap-2 rounded-md border border-[#38464E] bg-[#161D21] p-3"
                    style={{ gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))` }}
                  >
              {levels.map((r) => {
                const visited = visitedSet.has(r.id) || hud.editorActive;
                const isAdjacent = !visited && adjacentSet.has(r.id);
                const isCurrent = hud.roomId === r.id;
                const hasUnrescued = r.prisoner && !rescuedWizardRooms.has(r.id);

                // Determine visible directional exits from this visited room
                const exitDirs = { left: false, right: false, up: false, down: false };
                const frontierDirs = { left: false, right: false, up: false, down: false };
                if (visited) {
                  for (const d of r.doors) {
                    const target = levels[d.targetRoomId];
                    if (!target) continue;
                    const targetKnown = visitedSet.has(target.id) || hud.editorActive;
                    if (d.hidden && !targetKnown) continue;
                    const dc = target.mapX - r.mapX;
                    const dr = target.mapY - r.mapY;
                    if (dc === -1 && dr === 0) {
                      exitDirs.left = true;
                      if (!targetKnown) frontierDirs.left = true;
                    } else if (dc === 1 && dr === 0) {
                      exitDirs.right = true;
                      if (!targetKnown) frontierDirs.right = true;
                    } else if (dc === 0 && dr === -1) {
                      exitDirs.up = true;
                      if (!targetKnown) frontierDirs.up = true;
                    } else if (dc === 0 && dr === 1) {
                      exitDirs.down = true;
                      if (!targetKnown) frontierDirs.down = true;
                    }
                  }
                }

                return (
                  <button
                    key={r.id}
                    type="button"
                    disabled={!hud.editorActive}
                    onClick={() => {
                      if (hud.editorActive && onTeleportRoom) {
                        onTeleportRoom(r.id);
                        onClose();
                      }
                    }}
                    title={
                      visited
                        ? `${r.id + 1}. ${r.name}`
                        : isAdjacent
                        ? 'Сусідній перехід (незвідана кімната)'
                        : 'Туман війни (ще не відкрито)'
                    }
                    className={`relative flex h-16 flex-col items-center justify-center rounded border px-1 text-[10px] transition-colors ${
                      isCurrent
                        ? 'border-[#F4C44E] bg-[#7B5294]/60 text-white shadow-sm'
                        : visited
                        ? 'border-[#4A5B65] bg-[#28353C] text-[#D6E0E6] hover:border-[#7B5294]'
                        : isAdjacent
                        ? 'border-dashed border-[#8F7242] bg-[#1D252A] text-[#D8B66D]'
                        : 'border-[#1E272C] bg-[#11171B] text-[#33424A]'
                    } ${hud.editorActive ? 'cursor-pointer' : 'cursor-default'}`}
                  >
                    {/* Directional transition pips for visited rooms */}
                    {visited && exitDirs.up && (
                      <span
                        className={`absolute -top-1 left-1/2 h-1.5 w-2.5 -translate-x-1/2 rounded-xs ${
                          frontierDirs.up ? 'bg-[#F4C44E]' : 'bg-[#6DB6C4]'
                        }`}
                      />
                    )}
                    {visited && exitDirs.down && (
                      <span
                        className={`absolute -bottom-1 left-1/2 h-1.5 w-2.5 -translate-x-1/2 rounded-xs ${
                          frontierDirs.down ? 'bg-[#F4C44E]' : 'bg-[#6DB6C4]'
                        }`}
                      />
                    )}
                    {visited && exitDirs.left && (
                      <span
                        className={`absolute -left-1 top-1/2 h-2.5 w-1.5 -translate-y-1/2 rounded-xs ${
                          frontierDirs.left ? 'bg-[#F4C44E]' : 'bg-[#6DB6C4]'
                        }`}
                      />
                    )}
                    {visited && exitDirs.right && (
                      <span
                        className={`absolute -right-1 top-1/2 h-2.5 w-1.5 -translate-y-1/2 rounded-xs ${
                          frontierDirs.right ? 'bg-[#F4C44E]' : 'bg-[#6DB6C4]'
                        }`}
                      />
                    )}

                    {visited ? (
                      <>
                        <span className="font-mono-num text-xs font-bold">{r.id + 1}</span>
                        <div className="mt-0.5 flex items-center gap-1 text-[10px]">
                          {r.cauldron && <span title="Казан">⚗</span>}
                          {hasUnrescued && (
                            <span
                              title={r.prisoner?.name}
                              style={{ color: WIZARD_PALETTES[r.prisoner!.wizardColor].light }}
                            >
                              ★
                            </span>
                          )}
                          {r.isBossRoom && (
                            <span className="text-[#FF5A67]" title="Фінальний Бос">
                              ☠
                            </span>
                          )}
                        </div>
                      </>
                    ) : isAdjacent ? (
                      <>
                        <span className="font-mono-num text-xs font-bold">?</span>
                        <span className="text-[9px] text-[#9A855B]">перехід</span>
                      </>
                    ) : (
                      <span className="text-xs opacity-50">✦</span>
                    )}
                  </button>
                );
              })}
                  </div>
                </>
              );
            })()}
            <div className="mt-2.5 flex flex-wrap gap-3 text-[11px] text-[#A9B7BF]">
              <span>⚗ Казан</span>
              <span>★ Ув’язнений чаклун</span>
              <span>☠ Бос</span>
              <span className="text-[#D8B66D]">? Сусідній перехід</span>
              <span className="text-[#6DB6C4]">▪ Вихід із кімнати</span>
            </div>
          </div>

          {/* Monster Kill Tracker (1 per species = 6) */}
          <div className="flex flex-col gap-3">
            <div className="text-xs font-semibold text-[#D6E0E6]">
              Знищення монстрів: 1 кожного з 6 видів (відповідною зброєю)
            </div>
            <div className="flex flex-col gap-2">
              {MONSTER_LIST.map((mType) => {
                const meta = MONSTER_META[mType];
                const kills = Math.min(1, hud.killsByType[mType] ?? 0);
                return (
                  <div
                    key={mType}
                    className="flex items-center justify-between rounded border border-[#38464E] bg-[#253137] px-3 py-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <SpritePreview spriteKey={mType} size={24} />
                      <div>
                        <div className="text-xs font-semibold text-white">{meta.name}</div>
                        <div className="text-[11px] text-[#9EB0BA]">
                          Зброя: {meta.weaponName} · {meta.flying ? 'Літаючий' : 'Наземний'}
                        </div>
                      </div>
                    </div>
                    <div
                      className={`font-mono-num text-xs font-bold ${
                        kills >= 1 ? 'text-[#78E08F]' : 'text-[#F4C44E]'
                      }`}
                    >
                      {kills} / 1
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
