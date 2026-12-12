import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Compass,
  Grid3X3,
  Gamepad2,
  Image as ImageIcon,
  Music,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AssetModal } from './components/AssetModal';
import { EditorPanel } from './components/EditorPanel';
import { MapModal } from './components/MapModal';
import { SpritePreview } from './components/SpritePreview';
import { TouchControls } from './components/TouchControls';
import { soundEngine } from './game/audio';
import { SorceryEngine } from './game/engine';
import { LEVELS, TOTAL_ROOMS, validateLevels } from './game/levels';
import {
  CANVAS_SCALE,
  GAME_HEIGHT,
  GAME_WIDTH,
  ITEM_META,
  WIZARD_PALETTES,
  subscribeSpritesLoaded,
} from './game/sprites';
import { GameHUDState, ItemId, MonsterType, WizardColor } from './game/types';

const ALL_WIZARD_COLORS: WizardColor[] = [
  'turquoise',
  'emerald',
  'purple',
  'gold',
  'white',
  'red',
  'blue',
  'silver',
];

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<SorceryEngine | null>(null);

  const [hud, setHud] = useState<GameHUDState>(() => ({
    phase: 'TITLE',
    defeatReason: null,
    energy: 100,
    energyBreakdown: {
      passiveRate: -0.18,
      contactRate: 0,
      waterRate: 0,
      bossRate: 0,
      cauldronRate: 0,
      totalRate: -0.18,
      contactCount: 0,
      enemyNearCauldron: false,
      inWater: false,
    },
    jackState: 'IDLE',
    roomId: 0,
    totalRooms: TOTAL_ROOMS,
    roomName: LEVELS[0].name,
    heldItem: null,
    rescuedWizards: [],
    killsByType: {
      ghost: 0,
      evil_warlock: 0,
      boar_head: 0,
      astral_eyeball: 0,
      tribal_mask: 0,
      crimson_beholder: 0,
    },
    totalKills: 0,
    bossDefeated: false,
    asgardUnlocked: false,
    visitedRooms: [0],
    musicEnabled: true,
    sfxEnabled: true,
    showGrid: false,
    editorActive: false,
    hintMessage: null,
  }));

  const [isPaused, setIsPaused] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [showAssets, setShowAssets] = useState(false);
  const [spriteVersion, setSpriteVersion] = useState(0);
  const spriteVersionRef = useRef(0);
  const [doorHovered, setDoorHovered] = useState(false);
  const [showTouchPad, setShowTouchPad] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  });

  // Editor toolbar state mirrored for reactive UI
  const [editorTool, setEditorTool] = useState<
    'select' | 'add_platform' | 'move_cauldron' | 'add_monster' | 'add_item' | 'delete'
  >('add_platform');
  const [editorMonster, setEditorMonster] = useState<MonsterType>('ghost');
  const [editorItem, setEditorItem] = useState<ItemId>('candle');

  // Initialize game engine & RAF loop
  useEffect(() => {
    const validation = validateLevels(LEVELS);
    if (!validation.ok) {
      console.warn('LEVELS validation warnings:', validation.errors);
    }

    const engine = new SorceryEngine((nextHud) => {
      setHud(nextHud);
    });
    engineRef.current = engine;

    let rafId = 0;
    let lastTime = performance.now();
    let lastStaticSig = '';

    const frame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      engine.update(rawDt);

      const isStatic =
        engine.paused ||
        engine.phase === 'TITLE' ||
        engine.phase === 'DEFEATED' ||
        engine.phase === 'VICTORY';
      const sig = `${engine.phase}|${engine.currentRoomId}|${engine.showGrid}|${engine.editorActive}|${spriteVersionRef.current}`;

      if (!isStatic || sig !== lastStaticSig) {
        lastStaticSig = sig;
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            engine.render(ctx);
          }
        }
      }
      rafId = requestAnimationFrame(frame);
    };
    rafId = requestAnimationFrame(frame);

    const unsubSprites = subscribeSpritesLoaded(() => {
      spriteVersionRef.current += 1;
      setSpriteVersion(spriteVersionRef.current);
    });

    return () => {
      cancelAnimationFrame(rafId);
      unsubSprites();
    };
  }, []);

  const canPause =
    hud.phase === 'PLAYING' ||
    hud.phase === 'ASGARD' ||
    hud.phase === 'BOSS_DEFEAT_CUTSCENE' ||
    hud.phase === 'ASCENSION_CUTSCENE';

  // Reset manual pause if run ends or returns to title
  useEffect(() => {
    if (!canPause && isPaused) {
      setIsPaused(false);
    }
  }, [canPause, isPaused]);

  // Pause simulation when manually paused or when Map/Assets modal is open
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.paused = isPaused || showMap || showAssets;
      if (engineRef.current.paused) {
        engineRef.current.keys.clear();
      }
    }
  }, [isPaused, showMap, showAssets]);

  // Keyboard bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const eng = engineRef.current;
      if (!eng) return;

      // Ignore hotkeys if typing inside an input/select
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

      if (
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight' ||
        e.code === 'Space'
      ) {
        e.preventDefault();
      }

      if (e.code === 'KeyM') {
        setShowAssets(false);
        setShowMap((prev) => !prev);
        return;
      }

      if (e.code === 'KeyP' && !e.repeat && !showAssets && !showMap) {
        if (
          eng.phase === 'PLAYING' ||
          eng.phase === 'ASGARD' ||
          eng.phase === 'BOSS_DEFEAT_CUTSCENE' ||
          eng.phase === 'ASCENSION_CUTSCENE'
        ) {
          setIsPaused((prev) => !prev);
        }
        return;
      }

      if (e.code === 'Escape' && !e.repeat) {
        if (showMap || showAssets) {
          setShowMap(false);
          setShowAssets(false);
        } else if (
          eng.phase === 'PLAYING' ||
          eng.phase === 'ASGARD' ||
          eng.phase === 'BOSS_DEFEAT_CUTSCENE' ||
          eng.phase === 'ASCENSION_CUTSCENE'
        ) {
          setIsPaused((prev) => !prev);
        }
        return;
      }

      if (e.code === 'KeyR' && !showAssets && !showMap) {
        setIsPaused(false);
        eng.startGame();
        return;
      }

      if (e.code === 'KeyG' && !showAssets && !showMap) {
        eng.showGrid = !eng.showGrid;
        eng.emitHud(true);
        return;
      }

      if (e.code === 'KeyE' && !showAssets && !showMap) {
        eng.editorActive = !eng.editorActive;
        eng.showGrid = eng.editorActive ? true : eng.showGrid;
        eng.emitHud(true);
        return;
      }

      if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) {
        if (eng.phase === 'TITLE') {
          setIsPaused(false);
          eng.startGame();
        } else if (eng.phase === 'DEFEATED') {
          setIsPaused(false);
          eng.startGame();
        } else if (!showMap && !showAssets && !isPaused) {
          eng.triggerAction();
        }
        return;
      }

      eng.keys.add(e.code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      engineRef.current?.keys.delete(e.code);
    };

    const onBlur = () => {
      engineRef.current?.keys.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [isPaused, showMap, showAssets]);

  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const eng = engineRef.current;
    const canvas = canvasRef.current;
    if (!eng || !canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = GAME_WIDTH / rect.width;
    const scaleY = GAME_HEIGHT / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    eng.handleCanvasClick(x, y);
  }, []);

  const handleCanvasMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const eng = engineRef.current;
    const canvas = canvasRef.current;
    if (!eng || !canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) * GAME_WIDTH) / rect.width;
    const y = ((e.clientY - rect.top) * GAME_HEIGHT) / rect.height;
    const hovering = eng.isHoveringInteractiveDoor(x, y);
    setDoorHovered((prev) => (prev === hovering ? prev : hovering));
  }, []);

  const toggleMusic = () => {
    soundEngine.unlock();
    soundEngine.setMusicEnabled(!hud.musicEnabled);
    engineRef.current?.emitHud(true);
  };

  const toggleSfx = () => {
    soundEngine.unlock();
    soundEngine.setSfxEnabled(!hud.sfxEnabled);
    engineRef.current?.emitHud(true);
  };

  const currentRoom = engineRef.current?.levels[hud.roomId] ?? LEVELS[hud.roomId] ?? LEVELS[0];
  const energyPct = Math.round(hud.energy);
  const energyColor =
    energyPct > 55 ? 'bg-[#52AD74]' : energyPct > 25 ? 'bg-[#F4C44E]' : 'bg-[#E0485A]';
  const eb = hud.energyBreakdown;
  const rateBadgeText =
    eb.cauldronRate > 0
      ? `+5%/с · казан`
      : eb.inWater
      ? `${eb.totalRate}%/с (вода ${eb.waterRate})`
      : eb.bossRate < 0
      ? `${eb.totalRate}%/с (пасив -0.18, бос ${eb.bossRate})`
      : eb.contactCount === 0
      ? `${eb.totalRate}%/с (пасив -0.18)`
      : eb.contactCount === 1
      ? `${eb.totalRate}%/с (пасив -0.18, 1 монстр -1.5)`
      : `${eb.totalRate}%/с (пасив -0.18, 2+ монстри -3)`;

  return (
    <div className="game-surface flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#161D21] text-[#ECE7DC]">
      {/* Compact Top HUD Bar */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#34424A] bg-[#1E282E] px-3 py-1.5 text-xs">
        {/* Zone 1: Room & Energy */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="min-w-0">
            <div className="truncate font-display text-sm font-bold tracking-wide text-[#F4C44E]">
              {hud.phase === 'ASGARD' || hud.phase === 'ASCENSION_CUTSCENE' || hud.phase === 'VICTORY'
                ? 'Асгард'
                : `${hud.roomId + 1}/${hud.totalRooms} · ${hud.roomName}`}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="h-2.5 w-20 sm:w-24 overflow-hidden rounded-xs border border-[#4A5B65] bg-[#12171A]">
              <div
                className={`h-full transition-all duration-100 ${energyColor}`}
                style={{ width: `${Math.max(0, Math.min(100, energyPct))}%` }}
              />
            </div>
            <span className="font-mono-num font-bold text-white">{energyPct}%</span>
            <span
              className={`hidden lg:inline font-mono-num text-[11px] ${
                eb.totalRate > 0 ? 'text-[#78E08F]' : eb.contactCount > 0 || eb.bossRate < 0 ? 'text-[#F27984]' : 'text-[#9FB0BA]'
              }`}
            >
              · {rateBadgeText}
            </span>
          </div>
        </div>

        {/* Zone 2: Held Item & Quest Counters */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <div className="flex items-center gap-1.5 rounded border border-[#3C4B54] bg-[#161E22] px-2 py-0.5">
            {hud.heldItem ? (
              <>
                <SpritePreview spriteKey={hud.heldItem} size={18} version={spriteVersion} />
                <span className="max-w-[110px] truncate text-[11px] font-medium text-[#FFE680]">
                  {ITEM_META[hud.heldItem].name}
                </span>
              </>
            ) : (
              <span className="text-[11px] text-[#7D8E98]">Руки порожні</span>
            )}
          </div>

          <div className="flex items-center gap-2 font-mono-num text-[11px] text-[#D8E2E8]">
            <span>Чаклуни {hud.rescuedWizards.length}/8</span>
            <span className="text-[#5D6B73]">·</span>
            <span>Монстри {hud.totalKills}/6 видів</span>
          </div>
        </div>

        {/* Zone 3: Functional Toolbar */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => {
              setShowAssets(false);
              setShowMap((v) => !v);
            }}
            className={`flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
              showMap
                ? 'border-[#F4C44E] bg-[#7B5294]/50 text-white'
                : 'border-[#3C4B54] bg-[#253238] text-[#D6E0E6] hover:border-[#F4C44E]'
            }`}
            title="Карта світу (M)"
          >
            <Compass className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Карта</span>
          </button>

          <button
            onClick={toggleMusic}
            className={`rounded border p-1.5 transition-colors ${
              hud.musicEnabled
                ? 'border-[#3C4B54] bg-[#253238] text-[#F4C44E]'
                : 'border-[#3C4B54] bg-[#182024] text-[#6D7D87]'
            }`}
            title={hud.musicEnabled ? 'Вимкнути музику' : 'Увімкнути музику'}
            aria-label="Музика"
          >
            <Music className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={toggleSfx}
            className={`rounded border p-1.5 transition-colors ${
              hud.sfxEnabled
                ? 'border-[#3C4B54] bg-[#253238] text-[#9FE3EB]'
                : 'border-[#3C4B54] bg-[#182024] text-[#6D7D87]'
            }`}
            title={hud.sfxEnabled ? 'Вимкнути звуки' : 'Увімкнути звуки'}
            aria-label="Звуки"
          >
            {hud.sfxEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>

          <button
            onClick={() => {
              setShowMap(false);
              setShowAssets(true);
            }}
            className="flex items-center gap-1 rounded border border-[#3C4B54] bg-[#253238] px-2 py-1 text-[11px] font-medium text-[#D6E0E6] hover:border-[#F4C44E] whitespace-nowrap"
            title="Панель асетів (SPRITE_CONFIG)"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Асети</span>
          </button>

          <button
            onClick={() => {
              const eng = engineRef.current;
              if (!eng) return;
              eng.showGrid = !eng.showGrid;
              eng.emitHud(true);
            }}
            className={`rounded border p-1.5 transition-colors ${
              hud.showGrid
                ? 'border-[#F4C44E] bg-[#7B5294]/50 text-white'
                : 'border-[#3C4B54] bg-[#253238] text-[#D6E0E6]'
            }`}
            title="Координатна сітка (G)"
            aria-label="Сітка"
          >
            <Grid3X3 className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={() => {
              const eng = engineRef.current;
              if (!eng) return;
              eng.editorActive = !eng.editorActive;
              if (eng.editorActive) eng.showGrid = true;
              eng.emitHud(true);
            }}
            className={`rounded border p-1.5 transition-colors ${
              hud.editorActive
                ? 'border-[#F4C44E] bg-[#7B5294]/50 text-white'
                : 'border-[#3C4B54] bg-[#253238] text-[#D6E0E6]'
            }`}
            title="Редактор кімнат (E)"
            aria-label="Редактор"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={() => setShowTouchPad((v) => !v)}
            className={`rounded border p-1.5 transition-colors ${
              showTouchPad
                ? 'border-[#F4C44E] bg-[#7B5294]/50 text-white'
                : 'border-[#3C4B54] bg-[#253238] text-[#D6E0E6]'
            }`}
            title="Сенсорне керування"
            aria-label="Сенсорне керування"
          >
            <Gamepad2 className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={() => {
              if (!canPause) return;
              setIsPaused((v) => !v);
            }}
            disabled={!canPause}
            className={`flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
              !canPause
                ? 'cursor-not-allowed border-[#2D383F] bg-[#182024] text-[#5B6B74] opacity-60'
                : isPaused
                ? 'border-[#F4C44E] bg-[#7B5294]/60 text-[#FFE680]'
                : 'border-[#3C4B54] bg-[#253238] text-[#D6E0E6] hover:border-[#F4C44E]'
            }`}
            title={isPaused ? 'Продовжити гру (P / Esc)' : 'Пауза (P / Esc)'}
            aria-label={isPaused ? 'Продовжити гру' : 'Пауза'}
          >
            {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{isPaused ? 'Продовжити' : 'Пауза'}</span>
          </button>

          <button
            onClick={() => {
              setIsPaused(false);
              engineRef.current?.startGame();
            }}
            className="rounded border border-[#3C4B54] bg-[#253238] p-1.5 text-[#D6E0E6] hover:border-[#F4C44E] hover:text-[#F4C44E]"
            title="Рестарт (R)"
            aria-label="Рестарт"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Optional Room Editor Toolbar */}
      {hud.editorActive && engineRef.current && (
        <EditorPanel
          room={currentRoom}
          allRooms={engineRef.current.levels}
          tool={editorTool}
          monsterType={editorMonster}
          itemId={editorItem}
          onChangeTool={(t) => {
            setEditorTool(t);
            if (engineRef.current) engineRef.current.editorTool = t;
          }}
          onChangeMonsterType={(m) => {
            setEditorMonster(m);
            if (engineRef.current) engineRef.current.editorPlaceMonsterType = m;
          }}
          onChangeItemId={(id) => {
            setEditorItem(id);
            if (engineRef.current) engineRef.current.editorPlaceItemId = id;
          }}
          onSelectRoom={(rid) => {
            if (engineRef.current) {
              engineRef.current.enterRoom(rid, 82, 272);
            }
          }}
          onCloseEditor={() => {
            if (engineRef.current) {
              engineRef.current.editorActive = false;
              engineRef.current.emitHud(true);
            }
          }}
        />
      )}

      {/* Main Responsive Canvas Viewport */}
      <main className="relative flex min-h-0 flex-1 items-center justify-center bg-[#12181B] p-1.5 sm:p-3">
        <div
          className="relative flex max-h-full max-w-full items-center justify-center"
          style={{ aspectRatio: '16 / 9', width: 'min(100%, calc((100dvh - 140px) * 16 / 9))' }}
        >
          <canvas
            ref={canvasRef}
            width={GAME_WIDTH * CANVAS_SCALE}
            height={GAME_HEIGHT * CANVAS_SCALE}
            onClick={handleCanvasClick}
            onMouseMove={handleCanvasMouseMove}
            onMouseLeave={() => setDoorHovered(false)}
            className={`h-full w-full rounded border-2 border-[#38464E] bg-[#182024] shadow-2xl ${
              hud.editorActive ? 'cursor-crosshair' : doorHovered ? 'cursor-pointer' : ''
            }`}
          />

          {/* Context Hint Bar (Desktop) */}
          {hud.phase === 'PLAYING' && hud.hintMessage && !showTouchPad && (
            <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded border border-[#5D6B73] bg-[#182024]/90 px-3 py-1 text-xs font-medium text-[#F4C44E] shadow-lg whitespace-nowrap">
              {hud.hintMessage}
            </div>
          )}

          {/* Boss Defeat Cutscene Caption */}
          {hud.phase === 'BOSS_DEFEAT_CUTSCENE' && (
            <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded border border-[#F4C44E] bg-[#1E182B]/95 px-4 py-2 text-center text-xs sm:text-sm font-semibold text-[#FFE680] shadow-xl">
              Фінального Боса подолано! Застосуй Shooting Star біля брами Асгарду!
            </div>
          )}

          {/* Ascension Cutscene Caption */}
          {hud.phase === 'ASCENSION_CUTSCENE' && (
            <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded border border-[#F4C44E] bg-[#241A3D]/95 px-4 py-2 text-center text-xs sm:text-sm font-semibold text-[#FFE680] shadow-xl">
              Джек та всі 8 врятованих чаклунів підіймаються у небеса Асгарду!
            </div>
          )}

          {/* TITLE OVERLAY */}
          {hud.phase === 'TITLE' && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#12181B]/84 p-4">
              <div className="w-full max-w-lg rounded-lg border-2 border-[#5D6B73] bg-[#1F292E]/95 p-5 sm:p-6 text-center shadow-2xl">
                <div className="mx-auto mb-2 flex justify-center gap-3">
                  <SpritePreview spriteKey="jack_idle" size={44} version={spriteVersion} />
                  <SpritePreview spriteKey="cauldron" size={40} version={spriteVersion} />
                  <SpritePreview spriteKey="shooting_star" size={36} version={spriteVersion} />
                </div>
                <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-wider text-[#F4C44E]">
                  Sorcery+
                </h1>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#CBD6DC]">
                  Звільни 8 ув’язнених чаклунів у {hud.totalRooms} кімнатах (піднеси артефакт до брами і торкнися чаклуна) та знищ по 1 монстру кожного з 6 видів відповідною зброєю. Двері відчиняються по кліку або Space/Enter поруч із ними. Остерігайся водоспадів! Подолай Фінального Боса і відкрий Асгард за допомогою Shooting Star.
                </p>
                <div className="mt-3 rounded border border-[#38464E] bg-[#172024] px-3 py-2 text-[11px] text-[#A9B7BF]">
                  <div>ПК: Стрілки / WASD — політ · Space / Enter / Клік по дверях — увійти або дія · P / Esc — пауза · M — карта · R — рестарт</div>
                  <div className="mt-0.5">Сенсор: віртуальний джойстик зліва та кнопка ДІЯ справа</div>
                </div>
                <button
                  onClick={() => {
                    setIsPaused(false);
                    engineRef.current?.startGame();
                  }}
                  className="mt-4 rounded-md border border-[#FFE066] bg-[#7B5294] px-7 py-2.5 font-display text-sm font-bold tracking-wider text-white shadow-md transition-colors hover:bg-[#8E61AB] active:scale-95"
                >
                  Почати гру
                </button>
              </div>
            </div>
          )}

          {/* PAUSE OVERLAY */}
          {isPaused && canPause && !showMap && !showAssets && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#12181B]/84 p-4">
              <div className="w-full max-w-sm rounded-lg border-2 border-[#5D6B73] bg-[#1F292E]/95 p-5 sm:p-6 text-center shadow-2xl">
                <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full border border-[#F4C44E]/60 bg-[#253238] text-[#F4C44E]">
                  <Pause className="h-5 w-5" />
                </div>
                <h2 className="font-display text-2xl font-bold tracking-wider text-[#F4C44E]">
                  Пауза
                </h2>
                <p className="mt-1.5 text-xs text-[#CBD6DC]">
                  {hud.phase === 'ASGARD' || hud.phase === 'ASCENSION_CUTSCENE'
                    ? 'Асгард'
                    : `Кімната ${hud.roomId + 1}/${hud.totalRooms}: ${hud.roomName}`}
                </p>
                <div className="mt-2.5 flex items-center justify-center gap-3 rounded border border-[#38464E] bg-[#172024] px-3 py-1.5 font-mono-num text-[11px] text-[#D8E2E8]">
                  <span>Енергія {energyPct}%</span>
                  <span className="text-[#5D6B73]">·</span>
                  <span>Чаклуни {hud.rescuedWizards.length}/8</span>
                  <span className="text-[#5D6B73]">·</span>
                  <span>Монстри {hud.totalKills}/6</span>
                </div>
                <div className="mt-4 flex flex-col gap-2">
                  <button
                    onClick={() => setIsPaused(false)}
                    className="flex items-center justify-center gap-2 rounded-md border border-[#FFE066] bg-[#7B5294] px-5 py-2.5 font-display text-sm font-bold tracking-wider text-white shadow-md transition-colors hover:bg-[#8E61AB] active:scale-95"
                  >
                    <Play className="h-4 w-4" />
                    <span>Продовжити гру</span>
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        setShowAssets(false);
                        setShowMap(true);
                      }}
                      className="flex items-center justify-center gap-1.5 rounded-md border border-[#3C4B54] bg-[#253238] px-3 py-2 text-xs font-medium text-[#D6E0E6] transition-colors hover:border-[#F4C44E]"
                    >
                      <Compass className="h-3.5 w-3.5" />
                      <span>Карта (M)</span>
                    </button>
                    <button
                      onClick={() => {
                        setIsPaused(false);
                        engineRef.current?.startGame();
                      }}
                      className="flex items-center justify-center gap-1.5 rounded-md border border-[#3C4B54] bg-[#253238] px-3 py-2 text-xs font-medium text-[#D6E0E6] transition-colors hover:border-[#F4C44E] hover:text-[#F4C44E]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Рестарт (R)</span>
                    </button>
                  </div>
                </div>
                <div className="mt-3 text-[11px] text-[#8EA0AA]">
                  Натисни P або Esc, щоб продовжити
                </div>
              </div>
            </div>
          )}

          {/* DEFEATED OVERLAY */}
          {hud.phase === 'DEFEATED' && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#120F16]/80 p-4">
              <div className="w-full max-w-sm rounded-lg border-2 border-[#A62D38] bg-[#1F242B] p-5 text-center shadow-2xl">
                <div className="mx-auto mb-2 flex justify-center">
                  <SpritePreview spriteKey="jack_defeated" size={56} version={spriteVersion} />
                </div>
                <h2 className="font-display text-2xl font-bold text-[#F27984]">
                  {hud.defeatReason === 'drowned' ? 'Джек потонув у воді!' : 'Енергія вичерпана'}
                </h2>
                <p className="mt-1.5 text-xs text-[#C8D2D9]">
                  Врятовано чаклунів: {hud.rescuedWizards.length}/8 · Знищено монстрів: {hud.totalKills}/6 видів
                </p>
                <button
                  onClick={() => engineRef.current?.startGame()}
                  className="mt-4 rounded-md border border-[#F4C44E] bg-[#7B5294] px-6 py-2 text-sm font-semibold text-white hover:bg-[#8E61AB]"
                >
                  Грати знову (R)
                </button>
              </div>
            </div>
          )}

          {/* VICTORY OVERLAY */}
          {hud.phase === 'VICTORY' && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#1A132B]/88 p-4">
              <div className="w-full max-w-md rounded-lg border-2 border-[#F4C44E] bg-[#251C3D]/95 p-6 text-center shadow-2xl">
                <div className="mx-auto mb-3 flex flex-wrap items-center justify-center gap-1.5">
                  {ALL_WIZARD_COLORS.slice(0, 4).map((wc) => (
                    <SpritePreview key={wc} spriteKey={`wizard_${wc}`} size={28} version={spriteVersion} />
                  ))}
                  <SpritePreview spriteKey="jack_idle" size={34} version={spriteVersion} />
                  {ALL_WIZARD_COLORS.slice(4).map((wc) => (
                    <SpritePreview key={wc} spriteKey={`wizard_${wc}`} size={28} version={spriteVersion} />
                  ))}
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold leading-snug text-[#FFE680]">
                  Вітаємо, ви перемогли! Бажаєте ще раз почати гру?
                </h2>
                <div className="mt-2 text-xs text-[#D8C9EE]">
                  Усі 8 чаклунів врятовані · 6/6 видів монстрів переможено · Асгард досягнуто
                </div>
                <button
                  onClick={() => engineRef.current?.startGame()}
                  className="mt-5 rounded-md border border-[#FFE066] bg-[#F4C44E] px-7 py-2.5 font-display text-sm font-bold text-[#1D1836] shadow-md transition-colors hover:bg-[#FFE680]"
                >
                  Почати нову гру
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Mobile Touch Controls Bar (shown on touch devices or when toggled) */}
      {showTouchPad && (
        <footer className="border-t border-[#34424A] bg-[#182024]/95 py-1">
          <TouchControls
            onMoveVector={(x, y) => {
              if (engineRef.current) {
                engineRef.current.touchVec = { x, y };
              }
            }}
            onAction={() => {
              const eng = engineRef.current;
              if (!eng) return;
              if (eng.phase === 'TITLE' || eng.phase === 'DEFEATED') eng.startGame();
              else eng.triggerAction();
            }}
            hintMessage={hud.hintMessage}
          />
        </footer>
      )}

      {/* Rescued Wizards quick strip on wide desktop screens */}
      {!showTouchPad && hud.rescuedWizards.length > 0 && (
        <div className="flex items-center justify-center gap-3 border-t border-[#2B373E] bg-[#182024] px-4 py-1 text-[11px] text-[#9FB0BA]">
          <span>Звільнені чаклуни:</span>
          <div className="flex items-center gap-2">
            {hud.rescuedWizards.map((wc) => (
              <span key={wc} className="flex items-center gap-1" style={{ color: WIZARD_PALETTES[wc].light }}>
                <SpritePreview spriteKey={`wizard_${wc}`} size={16} version={spriteVersion} />
                <span className="hidden md:inline">{WIZARD_PALETTES[wc].label.split(' ')[0]}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      {showMap && engineRef.current && (
        <MapModal
          levels={engineRef.current.levels}
          hud={hud}
          rescuedWizardRooms={engineRef.current.rescuedWizardRooms}
          onClose={() => setShowMap(false)}
          onTeleportRoom={(rid) => {
            engineRef.current?.enterRoom(rid, 82, 272);
          }}
        />
      )}

      {showAssets && (
        <AssetModal
          onClose={() => setShowAssets(false)}
          spriteVersion={spriteVersion}
          onSpritesChanged={() => setSpriteVersion((v) => v + 1)}
        />
      )}
    </div>
  );
}
