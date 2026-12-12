import React, { useState } from 'react';
import { Code2, Copy, Check, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ITEM_META, MONSTER_META } from '../game/sprites';
import { ItemId, MonsterType, RoomDef } from '../game/types';

interface EditorPanelProps {
  room: RoomDef;
  allRooms: RoomDef[];
  tool: 'select' | 'add_platform' | 'move_cauldron' | 'add_monster' | 'add_item' | 'delete';
  monsterType: MonsterType;
  itemId: ItemId;
  onChangeTool: (t: 'select' | 'add_platform' | 'move_cauldron' | 'add_monster' | 'add_item' | 'delete') => void;
  onChangeMonsterType: (m: MonsterType) => void;
  onChangeItemId: (id: ItemId) => void;
  onSelectRoom: (roomId: number) => void;
  onCloseEditor: () => void;
}

export const EditorPanel: React.FC<EditorPanelProps> = ({
  room,
  allRooms,
  tool,
  monsterType,
  itemId,
  onChangeTool,
  onChangeMonsterType,
  onChangeItemId,
  onSelectRoom,
  onCloseEditor,
}) => {
  const [exportCode, setExportCode] = useState<string | null>(null);
  const [exportScope, setExportScope] = useState<'room' | 'all'>('room');
  const [copied, setCopied] = useState(false);

  const generateCode = (scope: 'room' | 'all') => {
    setExportScope(scope);
    if (scope === 'room') {
      setExportCode(`// Кімната #${room.id + 1}: ${room.name}\nconst ROOM_${room.id} = ${JSON.stringify(room, null, 2)};`);
    } else {
      setExportCode(`export const LEVELS = ${JSON.stringify(allRooms, null, 2)};`);
    }
  };

  const handleCopy = async () => {
    if (!exportCode) return;
    await navigator.clipboard.writeText(exportCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4A5B65] bg-[#222D33] px-3 py-1.5 text-xs text-[#ECE7DC]">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-semibold text-[#F4C44E]">Редактор:</span>
          <button
            onClick={() => onSelectRoom((room.id + allRooms.length - 1) % allRooms.length)}
            className="rounded border border-[#4A5B65] bg-[#182024] p-1 hover:border-[#F4C44E]"
            title="Попередня кімната"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="font-mono-num px-1 font-semibold">
            Кімната {room.id + 1}/{allRooms.length}
          </span>
          <button
            onClick={() => onSelectRoom((room.id + 1) % allRooms.length)}
            className="rounded border border-[#4A5B65] bg-[#182024] p-1 hover:border-[#F4C44E]"
            title="Наступна кімната"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <div className="mx-1 h-4 w-px bg-[#4A5B65]" />

          {(
            [
              ['add_platform', '+Платформа'],
              ['move_cauldron', 'Казан'],
              ['add_monster', '+Монстр'],
              ['add_item', '+Предмет'],
              ['delete', 'Видалити'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => onChangeTool(id)}
              className={`rounded border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                tool === id
                  ? 'border-[#F4C44E] bg-[#7B5294]/50 text-white'
                  : 'border-[#4A5B65] bg-[#2B3940] text-[#CBD6DC] hover:bg-[#35454E]'
              }`}
            >
              {label}
            </button>
          ))}

          {tool === 'add_monster' && (
            <select
              value={monsterType}
              onChange={(e) => onChangeMonsterType(e.target.value as MonsterType)}
              className="rounded border border-[#4A5B65] bg-[#182024] px-2 py-1 text-[11px] text-white"
            >
              {(Object.keys(MONSTER_META) as MonsterType[]).map((m) => (
                <option key={m} value={m}>
                  {MONSTER_META[m].name}
                </option>
              ))}
            </select>
          )}

          {tool === 'add_item' && (
            <select
              value={itemId}
              onChange={(e) => onChangeItemId(e.target.value as ItemId)}
              className="rounded border border-[#4A5B65] bg-[#182024] px-2 py-1 text-[11px] text-white"
            >
              {(Object.keys(ITEM_META) as ItemId[]).map((it) => (
                <option key={it} value={it}>
                  {ITEM_META[it].name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => generateCode('room')}
            className="flex items-center gap-1 rounded border border-[#F4C44E]/70 bg-[#F4C44E]/15 px-2.5 py-1 text-[11px] font-semibold text-[#F4C44E] hover:bg-[#F4C44E]/25 whitespace-nowrap"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Експорт кімнати</span>
          </button>
          <button
            onClick={() => generateCode('all')}
            className="rounded border border-[#4A5B65] bg-[#2B3940] px-2.5 py-1 text-[11px] font-medium text-[#ECE7DC] hover:bg-[#35454E] whitespace-nowrap"
          >
            Експорт LEVELS
          </button>
          <button
            onClick={onCloseEditor}
            className="rounded border border-[#4A5B65] bg-[#2B3940] p-1 text-[#CBD6DC] hover:text-white"
            title="Вийти з редактора"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {exportCode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-lg border border-[#4A5B65] bg-[#1F292E] text-[#ECE7DC] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#38464E] px-4 py-3">
              <div className="text-sm font-semibold text-[#F4C44E]">
                {exportScope === 'room' ? `Код кімнати #${room.id + 1}` : `Код масиву LEVELS (${allRooms.length} кімнат)`}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 rounded border border-[#F4C44E]/70 bg-[#F4C44E]/15 px-3 py-1 text-xs font-semibold text-[#F4C44E] hover:bg-[#F4C44E]/25"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Скопійовано' : 'Копіювати'}</span>
                </button>
                <button
                  onClick={() => setExportCode(null)}
                  className="rounded border border-[#4A5B65] p-1 text-[#CBD6DC] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <pre className="celtic-scroll flex-1 overflow-auto bg-[#151B1F] p-4 font-mono-num text-[11px] leading-relaxed text-[#CDE0E8]">
              {exportCode}
            </pre>
          </div>
        </div>
      )}
    </>
  );
};
