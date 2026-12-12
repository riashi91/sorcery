import { MONSTER_META } from './sprites';
import {
  ArtifactId,
  DoorDef,
  ItemId,
  ItemPlacement,
  MonsterPlacement,
  MonsterType,
  PlatformDef,
  PrisonerDef,
  RoomBgKey,
  RoomBiome,
  RoomDef,
  WaterZoneDef,
  WaterfallDef,
  WeaponId,
  WizardColor,
} from './types';

// 5x2 compact exploratory world layout (10 connected rooms: 0..9) using all 9 scenes
export const TOTAL_ROOMS = 10;

const ROOM_NAMES: string[] = [
  'Долина Туманів',       // 0 (Start Sanctuary)
  'Стежка Мохів',         // 1 (Wizard 0: Turquoise)
  'Давня Колонада',       // 2 (Wizard 1: Emerald)
  'Дворик Струмка',       // 3 (Wizard 2: Purple)
  'Багряні Вежі',         // 4 (Wizard 3: Gold)
  'Лісове Святилище',     // 5 (Wizard 4: White)
  'Замок Водоспадів',     // 6 (Wizard 5: Red)
  'Арковий Міст',         // 7 (Wizard 6: Blue)
  'Долина Зірок',         // 8 (Wizard 7: Silver + Shooting Star)
  'Цитадель Тіні',        // 9 (Final Boss + Asgard)
];

const ROOM_BIOMES: RoomBiome[] = [
  'forest', 'forest', 'ruins', 'ruins', 'highlands',
  'forest', 'cavern', 'highlands', 'crypt', 'crypt',
];

// All 8 uploaded pixel-art scenes + room_bg actively assigned across the 10-room labyrinth
export const ROOM_BACKGROUNDS: RoomBgKey[] = [
  'bg_forest_stones',     // 0: Start
  'bg_forest_stream',     // 1: Woodland stream (water hazard)
  'bg_colonnade',         // 2: Stone colonnade
  'bg_courtyard_stream',  // 3: Courtyard & mountain stream (water hazard)
  'bg_towers_roof',       // 4: Twilight towers & roof
  'room_bg',              // 5: Classic misty twilight forest (chasm pool)
  'bg_aqueduct_castle',   // 6: Castle & aqueduct waterfalls (plunge pool)
  'bg_arch_bridge',       // 7: Ruined arch bridge (river pool)
  'bg_forest_stones',     // 8: Starlight clearing
  'bg_fortress_terrace',  // 9: Final Boss fortress terrace
];

interface EdgeDef {
  a: number;
  b: number;
  dir: 'H' | 'V';
  hidden?: boolean;
}

// 10-room branching 5x2 Celtic ring with a secret center cross-portal
const GRAPH_EDGES: EdgeDef[] = [
  { a: 0, b: 1, dir: 'H' },
  { a: 1, b: 2, dir: 'H' },
  { a: 2, b: 3, dir: 'H' },
  { a: 3, b: 4, dir: 'H' },
  { a: 5, b: 6, dir: 'H' },
  { a: 6, b: 7, dir: 'H' },
  { a: 7, b: 8, dir: 'H' },
  { a: 8, b: 9, dir: 'H' },
  // Vertical links
  { a: 0, b: 5, dir: 'V' },
  { a: 4, b: 9, dir: 'V' },
  // Secret central shortcut
  { a: 2, b: 7, dir: 'V', hidden: true },
];

// Build walkable ledges & water hazards aligned directly to each background's visual geometry (640x360)
function buildSceneGeometry(
  bgKey: RoomBgKey,
  isBossRoom = false
): { platforms: PlatformDef[]; waterZones: WaterZoneDef[]; waterfalls: WaterfallDef[] } {
  switch (bgKey) {
    case 'bg_forest_stones':
      return {
        platforms: [
          { x: 0, y: 318, w: 640, h: 42, style: 'moss', visual: 'ledge', subtle: true },
          { x: 0, y: 176, w: 206, h: 24, style: 'moss', visual: 'ledge' },
          { x: 446, y: 192, w: 194, h: 24, style: 'moss', visual: 'ledge' },
          { x: 248, y: 130, w: 144, h: 22, style: 'moss', visual: 'solid' },
        ],
        waterZones: [],
        waterfalls: [],
      };

    case 'bg_forest_stream':
      return {
        platforms: [
          { x: 0, y: 274, w: 254, h: 86, style: 'moss', visual: 'ledge', subtle: true },
          { x: 406, y: 274, w: 234, h: 86, style: 'moss', visual: 'ledge', subtle: true },
          { x: 48, y: 140, w: 150, h: 22, style: 'moss', visual: 'solid' },
          { x: 444, y: 154, w: 170, h: 22, style: 'moss', visual: 'solid' },
          { x: 268, y: 204, w: 120, h: 20, style: 'stone', visual: 'solid' },
        ],
        waterZones: [
          { x: 252, y: 294, w: 156, h: 66, style: 'stream', overlayOnly: true },
        ],
        waterfalls: [
          { x: 316, y: 224, w: 28, h: 102, strength: 150 },
        ],
      };

    case 'bg_colonnade':
      return {
        platforms: [
          { x: 0, y: 320, w: 640, h: 40, style: 'stone', visual: 'ledge', subtle: true },
          { x: 158, y: 106, w: 154, h: 22, style: 'stone', visual: 'ledge' },
          { x: 424, y: 112, w: 200, h: 24, style: 'moss', visual: 'ledge' },
          { x: 106, y: 228, w: 132, h: 22, style: 'stone', visual: 'solid' },
          { x: 348, y: 220, w: 120, h: 22, style: 'stone', visual: 'solid' },
        ],
        waterZones: [],
        waterfalls: [],
      };

    case 'bg_courtyard_stream':
      return {
        platforms: [
          { x: 164, y: 304, w: 236, h: 56, style: 'moss', visual: 'ledge', subtle: true },
          { x: 392, y: 286, w: 248, h: 74, style: 'stone', visual: 'ledge', subtle: true },
          { x: 256, y: 204, w: 188, h: 24, style: 'moss', visual: 'ledge' },
          { x: 392, y: 112, w: 236, h: 22, style: 'stone', visual: 'ledge' },
          { x: 12, y: 188, w: 144, h: 22, style: 'moss', visual: 'solid' },
        ],
        waterZones: [
          { x: 0, y: 312, w: 166, h: 48, style: 'stream', overlayOnly: true },
        ],
        waterfalls: [
          { x: 92, y: 210, w: 24, h: 124, strength: 150 },
        ],
      };

    case 'bg_towers_roof':
      return {
        platforms: [
          { x: 158, y: 268, w: 482, h: 92, style: 'stone', visual: 'ledge', subtle: true },
          { x: 0, y: 302, w: 128, h: 58, style: 'stone', visual: 'ledge', subtle: true },
          { x: 0, y: 102, w: 138, h: 22, style: 'stone', visual: 'ledge' },
          { x: 484, y: 96, w: 156, h: 22, style: 'stone', visual: 'ledge' },
          { x: 208, y: 176, w: 160, h: 22, style: 'stone', visual: 'solid' },
        ],
        waterZones: [],
        waterfalls: [],
      };

    case 'bg_fortress_terrace':
      if (isBossRoom) {
        return {
          platforms: [
            { x: 0, y: 306, w: 640, h: 54, style: 'stone', visual: 'ledge', subtle: true },
            { x: 24, y: 140, w: 170, h: 22, style: 'stone', visual: 'ledge' },
            { x: 454, y: 146, w: 156, h: 22, style: 'stone', visual: 'solid' },
            { x: 222, y: 228, w: 196, h: 22, style: 'stone', visual: 'ledge' },
          ],
          waterZones: [],
          waterfalls: [],
        };
      }
      return {
        platforms: [
          { x: 184, y: 304, w: 344, h: 56, style: 'stone', visual: 'ledge', subtle: true },
          { x: 10, y: 274, w: 174, h: 86, style: 'stone', visual: 'ledge', subtle: true },
          { x: 520, y: 270, w: 120, h: 90, style: 'moss', visual: 'ledge', subtle: true },
          { x: 146, y: 210, w: 226, h: 24, style: 'stone', visual: 'ledge' },
          { x: 24, y: 140, w: 174, h: 22, style: 'stone', visual: 'ledge' },
          { x: 446, y: 156, w: 154, h: 22, style: 'stone', visual: 'solid' },
        ],
        waterZones: [],
        waterfalls: [],
      };

    case 'bg_aqueduct_castle':
      return {
        platforms: [
          { x: 14, y: 184, w: 326, h: 22, style: 'stone', visual: 'ledge' },
          { x: 52, y: 256, w: 264, h: 20, style: 'stone', visual: 'ledge' },
          { x: 326, y: 176, w: 158, h: 22, style: 'stone', visual: 'ledge' },
          { x: 354, y: 248, w: 94, h: 20, style: 'stone', visual: 'ledge' },
          { x: 344, y: 314, w: 296, h: 46, style: 'stone', visual: 'ledge', subtle: true },
          { x: 536, y: 174, w: 104, h: 22, style: 'stone', visual: 'ledge' },
        ],
        waterZones: [
          { x: 14, y: 326, w: 330, h: 34, style: 'pond', overlayOnly: false },
        ],
        waterfalls: [
          { x: 138, y: 198, w: 24, h: 138, strength: 155 },
          { x: 264, y: 198, w: 22, h: 138, strength: 155 },
        ],
      };

    case 'bg_arch_bridge':
      return {
        platforms: [
          { x: 0, y: 298, w: 288, h: 62, style: 'stone', visual: 'ledge', subtle: true },
          { x: 82, y: 216, w: 136, h: 22, style: 'stone', visual: 'ledge' },
          { x: 0, y: 144, w: 128, h: 22, style: 'stone', visual: 'ledge' },
          { x: 226, y: 236, w: 204, h: 22, style: 'stone', visual: 'ledge' },
          { x: 476, y: 126, w: 164, h: 22, style: 'stone', visual: 'ledge' },
          { x: 452, y: 264, w: 188, h: 96, style: 'stone', visual: 'ledge', subtle: true },
        ],
        waterZones: [
          { x: 288, y: 326, w: 164, h: 34, style: 'pond', overlayOnly: false },
        ],
        waterfalls: [
          { x: 356, y: 256, w: 26, h: 82, strength: 155 },
        ],
      };

    default:
      return {
        platforms: [
          { x: 0, y: 314, w: 370, h: 46, style: 'moss', visual: 'ledge', subtle: true },
          { x: 418, y: 314, w: 222, h: 46, style: 'moss', visual: 'ledge', subtle: true },
          { x: 0, y: 86, w: 162, h: 22, style: 'moss', visual: 'ledge' },
          { x: 98, y: 214, w: 268, h: 24, style: 'moss', visual: 'ledge' },
          { x: 446, y: 192, w: 194, h: 24, style: 'moss', visual: 'ledge' },
        ],
        waterZones: [
          { x: 370, y: 326, w: 48, h: 34, style: 'pond', overlayOnly: false },
        ],
        waterfalls: [
          { x: 381, y: 168, w: 24, h: 166, strength: 155 },
        ],
      };
  }
}

function overlapsWater(x: number, y: number, w: number, h: number, waterZones: WaterZoneDef[]): boolean {
  for (const wz of waterZones) {
    if (x < wz.x + wz.w && x + w > wz.x && y < wz.y + wz.h && y + h > wz.y) {
      return true;
    }
  }
  return false;
}

function overlapsWaterfall(x: number, y: number, w: number, h: number, waterfalls: WaterfallDef[]): boolean {
  for (const wf of waterfalls) {
    if (x < wf.x + wf.w && x + w > wf.x && y < wf.y + wf.h && y + h > wf.y) {
      return true;
    }
  }
  return false;
}

function rectsIntersect(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function hasDoorHeadroom(
  dx: number,
  dy: number,
  floorPlat: PlatformDef,
  platforms: PlatformDef[]
): boolean {
  if (dy < 18) return false;
  for (const p of platforms) {
    if (p === floorPlat) continue;
    // Check generous 58x68 clearance box covering door arch & top finial
    if (rectsIntersect(dx - 6, dy - 14, 56, 65, p.x, p.y, p.w, p.h)) {
      return false;
    }
  }
  return true;
}

function isDoorSpotFree(
  dx: number,
  dy: number,
  existingDoors: DoorDef[],
  asgardDoorPos: { x: number; y: number } | undefined,
  minDist: number
): boolean {
  for (const d of existingDoors) {
    if (Math.hypot(dx - d.x, dy - d.y) < minDist) return false;
  }
  if (asgardDoorPos && Math.hypot(dx - asgardDoorPos.x, dy - asgardDoorPos.y) < minDist) {
    return false;
  }
  return true;
}

function getDoorSpot(
  roomId: number,
  slot: 'left' | 'right' | 'top' | 'bottom',
  platforms: PlatformDef[],
  waterZones: WaterZoneDef[],
  waterfalls: WaterfallDef[],
  prisoner: PrisonerDef | null,
  existingDoors: DoorDef[],
  asgardDoorPos?: { x: number; y: number }
): { x: number; y: number } {
  const walkable = platforms.filter((p) => !p.noDoor);
  const isDry = (dx: number, dy: number) =>
    !overlapsWater(dx - 4, dy, 52, 62, waterZones) &&
    !overlapsWaterfall(dx - 6, dy, 56, 56, waterfalls);

  const tryPickFromPlatform = (
    cands: PlatformDef[],
    preferredDxFn: (p: PlatformDef) => number,
    minDist: number
  ): { x: number; y: number } | null => {
    for (const p of cands) {
      const dy = p.y - 52;
      const minX = Math.max(14, p.x + 8);
      let maxX = Math.min(GAME_WIDTH_SAFE - 58, p.x + p.w - 52);
      if (prisoner && Math.abs(p.y - (prisoner.gateY + prisoner.gateH)) < 24) {
        maxX = Math.min(maxX, prisoner.gateX - 66);
      }
      if (maxX < minX) continue;

      const pref = Math.max(minX, Math.min(maxX, Math.round(preferredDxFn(p))));
      const tryXs: number[] = [pref];
      for (let step = minX; step <= maxX; step += 20) {
        tryXs.push(step);
      }
      tryXs.push(maxX);

      for (const dx of tryXs) {
        if (
          isDry(dx, dy) &&
          hasDoorHeadroom(dx, dy, p, platforms) &&
          isDoorSpotFree(dx, dy, existingDoors, asgardDoorPos, minDist)
        ) {
          return { x: dx, y: dy };
        }
      }
    }
    return null;
  };

  for (const minDist of [135, 110]) {
    if (slot === 'left') {
      const leftCands = walkable
        .filter((p) => p.x <= 54 && p.w >= 96 && p.y >= 88)
        .sort((a, b) => (roomId % 2 === 0 ? a.y - b.y : b.y - a.y));
      const picked = tryPickFromPlatform(leftCands, (p) => Math.max(16, p.x + 12), minDist);
      if (picked) return picked;
    } else if (slot === 'right') {
      const rightCands = walkable
        .filter((p) => p.x + p.w >= 575 && p.w >= 90 && p.y >= 88)
        .sort((a, b) => {
          if (prisoner && Math.abs(a.y - (prisoner.gateY + prisoner.gateH)) < 20) return 1;
          if (prisoner && Math.abs(b.y - (prisoner.gateY + prisoner.gateH)) < 20) return -1;
          return roomId % 3 === 1 ? a.y - b.y : b.y - a.y;
        });
      const picked = tryPickFromPlatform(rightCands, (p) => Math.min(576, p.x + p.w - 58), minDist);
      if (picked) return picked;
    } else if (slot === 'top') {
      const upperCands = walkable
        .filter((p) => p.y < 215 && p.w >= 96)
        .sort((a, b) => Math.abs(a.x + a.w / 2 - 320) - Math.abs(b.x + b.w / 2 - 320));
      const picked = tryPickFromPlatform(upperCands, (p) => p.x + p.w / 2 - 22, minDist);
      if (picked) return picked;
    } else {
      const lowerCands = walkable
        .filter((p) => p.y >= 242 && p.w >= 104)
        .sort((a, b) => Math.abs(a.x + a.w / 2 - 300) - Math.abs(b.x + b.w / 2 - 300));
      const picked = tryPickFromPlatform(lowerCands, (p) => p.x + p.w / 2 - 22, minDist);
      if (picked) return picked;
    }
  }

  // Last-resort wide scan across all walkable platforms
  const fallback = tryPickFromPlatform(walkable, (p) => p.x + p.w / 2 - 22, 110);
  if (fallback) return fallback;
  return { x: 220, y: 248 };
}

const GAME_WIDTH_SAFE = 640;

// 8 Imprisoned Wizards spread cleanly across rooms 1..8 (artifacts all verified at BFS dist >= 3)
const WIZARD_ASSIGNMENTS: Array<{
  roomId: number;
  wizardColor: WizardColor;
  name: string;
  requiredArtifact: ArtifactId;
}> = [
  { roomId: 1, wizardColor: 'turquoise', name: 'Елдар Бірюзовий', requiredArtifact: 'spellbook' },
  { roomId: 2, wizardColor: 'emerald', name: 'Бран Смарагдовий', requiredArtifact: 'ruby_heart' },
  { roomId: 3, wizardColor: 'purple', name: 'Оріон Пурпуровий', requiredArtifact: 'celtic_key' },
  { roomId: 4, wizardColor: 'gold', name: 'Соларіс Золотий', requiredArtifact: 'mana_potion' },
  { roomId: 5, wizardColor: 'white', name: 'Альбіон Білий', requiredArtifact: 'royal_crown' },
  { roomId: 6, wizardColor: 'red', name: 'Торін Багряний', requiredArtifact: 'gold_pouch' },
  { roomId: 7, wizardColor: 'blue', name: 'Мерлін Сапфіровий', requiredArtifact: 'ancient_scroll' },
  { roomId: 8, wizardColor: 'silver', name: 'Сільван Сріблястий', requiredArtifact: 'golden_lyre' },
];

// 6 Cauldrons across the 10-room world (easy to find & heal, only 2 guarded)
const CAULDRON_ROOMS = new Set([0, 2, 4, 5, 7, 8]);
const CAULDRON_AMBUSH_ROOMS = new Set([4, 7]);

// Artifacts placed at BFS distance >= 3 from their target wizard's room
const ARTIFACT_ROOMS: Array<{ itemId: ArtifactId; roomId: number }> = [
  { itemId: 'spellbook', roomId: 8 },       // rescues Wizard in 1 (dist 3)
  { itemId: 'ruby_heart', roomId: 5 },      // rescues Wizard in 2 (dist 3)
  { itemId: 'celtic_key', roomId: 0 },      // rescues Wizard in 3 (dist 3)
  { itemId: 'mana_potion', roomId: 6 },     // rescues Wizard in 4 (dist 4)
  { itemId: 'royal_crown', roomId: 3 },     // rescues Wizard in 5 (dist 4)
  { itemId: 'gold_pouch', roomId: 4 },      // rescues Wizard in 6 (dist 4)
  { itemId: 'ancient_scroll', roomId: 0 },  // rescues Wizard in 7 (dist 3)
  { itemId: 'golden_lyre', roomId: 1 },     // rescues Wizard in 8 (dist 3)
];

// 2 copies of each of the 6 weapons placed naturally across rooms 0..8
const WEAPON_PLACEMENTS: Array<{ itemId: WeaponId; roomId: number }> = [
  { itemId: 'candle', roomId: 0 },
  { itemId: 'candle', roomId: 4 },
  { itemId: 'sword', roomId: 1 },
  { itemId: 'sword', roomId: 5 },
  { itemId: 'axe', roomId: 2 },
  { itemId: 'axe', roomId: 6 },
  { itemId: 'bow', roomId: 1 },
  { itemId: 'bow', roomId: 7 },
  { itemId: 'mirror', roomId: 2 },
  { itemId: 'mirror', roomId: 7 },
  { itemId: 'laser_sword', roomId: 3 },
  { itemId: 'laser_sword', roomId: 8 },
];

const ALL_MONSTER_TYPES: MonsterType[] = [
  'ghost',
  'evil_warlock',
  'boar_head',
  'astral_eyeball',
  'tribal_mask',
  'crimson_beholder',
];

function placeRoomItems(room: RoomDef, roomItemIds: ItemId[]): ItemPlacement[] {
  const platforms = room.platforms.filter((p) => !p.noDoor && p.w >= 64 && p.y >= 64);
  const waterZones = room.waterZones ?? [];
  const waterfalls = room.waterfalls ?? [];
  const prisoner = room.prisoner ?? null;
  const cauldron = room.cauldron ?? null;
  const slotOrder: Array<'left' | 'right' | 'center'> = ['left', 'center', 'right'];

  const isSpotSafe = (
    ix: number,
    iy: number,
    p: PlatformDef,
    existing: ItemPlacement[],
    minDoorDist: number,
    minItemDist: number
  ): boolean => {
    if (overlapsWater(ix - 8, iy - 4, 42, 34, waterZones)) return false;
    if (overlapsWaterfall(ix - 10, iy - 6, 46, 36, waterfalls)) return false;

    // Ceiling headroom so item is never embedded inside an overhead platform
    for (const other of room.platforms) {
      if (other === p) continue;
      if (rectsIntersect(ix - 6, iy - 22, 36, 44, other.x, other.y, other.w, other.h)) {
        return false;
      }
    }

    // Never spawn inside or directly beside/over a locked prisoner alcove
    if (prisoner) {
      if (ix + 34 >= prisoner.gateX - 18 && p.y >= prisoner.gateY - 22) {
        return false;
      }
    }

    const icx = ix + 12;
    const icy = iy + 12;

    // Never spawn on or near any door or Asgard portal
    for (const d of room.doors) {
      if (Math.hypot(icx - (d.x + 22), icy - (d.y + 26)) < minDoorDist) return false;
      if (rectsIntersect(ix - 10, iy - 12, 44, 44, d.x - 10, d.y - 16, 64, 72)) return false;
    }
    if (room.asgardDoorPos) {
      if (Math.hypot(icx - (room.asgardDoorPos.x + 22), icy - (room.asgardDoorPos.y + 26)) < minDoorDist) {
        return false;
      }
    }

    // Keep clear of cauldron
    if (cauldron && Math.hypot(icx - (cauldron.x + 16), icy - (cauldron.y + 15)) < 54) {
      return false;
    }

    // Keep clear of other items in the room
    for (const ex of existing) {
      if (Math.hypot(icx - (ex.x + 12), icy - (ex.y + 12)) < minItemDist) return false;
    }

    return true;
  };

  const placed: ItemPlacement[] = [];

  roomItemIds.forEach((itemId, idx) => {
    const preferredSide = slotOrder[idx % slotOrder.length];
    const targetX = preferredSide === 'left' ? 120 : preferredSide === 'center' ? 320 : 500;

    let bestSpot: { x: number; y: number; score: number } | null = null;
    for (const [minDoorDist, minItemDist] of [
      [96, 110],
      [84, 96],
    ] as const) {
      for (const p of platforms) {
        const minX = Math.max(24, p.x + 18);
        const maxX = Math.min(GAME_WIDTH_SAFE - 48, p.x + p.w - 42);
        if (maxX < minX) continue;
        const iy = p.y - 24;

        for (let ix = minX; ix <= maxX; ix += 12) {
          if (!isSpotSafe(ix, iy, p, placed, minDoorDist, minItemDist)) continue;
          const icx = ix + 12;
          const icy = iy + 12;

          let minD = Infinity;
          for (const d of room.doors) {
            minD = Math.min(minD, Math.hypot(icx - (d.x + 22), icy - (d.y + 26)));
          }
          if (room.asgardDoorPos) {
            minD = Math.min(
              minD,
              Math.hypot(icx - (room.asgardDoorPos.x + 22), icy - (room.asgardDoorPos.y + 26))
            );
          }

          const sidePenalty = Math.abs(icx - targetX) * 0.45;
          const score = Math.min(minD, 220) - sidePenalty;
          if (!bestSpot || score > bestSpot.score) {
            bestSpot = { x: ix, y: iy, score };
          }
        }
      }
      if (bestSpot) break;
    }

    const pos = bestSpot ?? { x: 260 + idx * 44, y: 200 };
    placed.push({
      uid: `item_${room.id}_${itemId}_${idx}`,
      itemId,
      x: Math.round(pos.x),
      y: Math.round(pos.y),
    });
  });

  return placed;
}

function placeRoomCauldron(room: RoomDef): { x: number; y: number } | null {
  const platforms = room.platforms.filter((p) => !p.noDoor && p.w >= 76 && p.y >= 72);
  const waterZones = room.waterZones ?? [];
  const waterfalls = room.waterfalls ?? [];
  const prisoner = room.prisoner ?? null;

  for (const minDoorDist of [135, 120]) {
    let bestSpot: { x: number; y: number; score: number } | null = null;
    for (const p of platforms) {
      const cy = p.y - 30;
      const minX = Math.max(18, p.x + 12);
      const maxX = Math.min(GAME_WIDTH_SAFE - 50, p.x + p.w - 44);
      if (maxX < minX) continue;

      for (let cx = minX; cx <= maxX; cx += 12) {
        if (overlapsWater(cx - 6, cy, 44, 34, waterZones)) continue;
        if (overlapsWaterfall(cx - 8, cy - 4, 48, 38, waterfalls)) continue;
        if (prisoner && cx + 40 >= prisoner.gateX - 18 && p.y >= prisoner.gateY - 22) continue;

        let blockedByHeadroom = false;
        for (const other of room.platforms) {
          if (other === p) continue;
          if (rectsIntersect(cx - 4, cy - 22, 40, 52, other.x, other.y, other.w, other.h)) {
            blockedByHeadroom = true;
            break;
          }
        }
        if (blockedByHeadroom) continue;

        const ccx = cx + 16;
        const ccy = cy + 15;
        let minDoor = Infinity;
        for (const d of room.doors) {
          minDoor = Math.min(minDoor, Math.hypot(ccx - (d.x + 22), ccy - (d.y + 26)));
        }
        if (room.asgardDoorPos) {
          minDoor = Math.min(
            minDoor,
            Math.hypot(ccx - (room.asgardDoorPos.x + 22), ccy - (room.asgardDoorPos.y + 26))
          );
        }
        if (minDoor < minDoorDist) continue;

        const centerBonus = -Math.abs(ccx - 320) * 0.25;
        const widthBonus = p.w >= 120 ? 35 : 0;
        const midYBonus = p.y >= 170 && p.y <= 280 ? 25 : 0;
        const score = Math.min(minDoor, 240) + centerBonus + widthBonus + midYBonus;
        if (!bestSpot || score > bestSpot.score) {
          bestSpot = { x: cx, y: cy, score };
        }
      }
    }
    if (bestSpot) {
      return { x: Math.round(bestSpot.x), y: Math.round(bestSpot.y) };
    }
  }
  return null;
}

function buildRoomMonsters(room: RoomDef): MonsterPlacement[] {
  const monsters: MonsterPlacement[] = [];
  const cauldron = room.cauldron ?? null;
  const prisoner = room.prisoner ?? null;
  const waterfalls = room.waterfalls ?? [];
  const isAmbushCauldron = Boolean(cauldron && CAULDRON_AMBUSH_ROOMS.has(room.id));
  const monsterCount = 2;

  for (let m = 0; m < monsterCount; m++) {
    const mType = ALL_MONSTER_TYPES[(room.id * 2 + m) % ALL_MONSTER_TYPES.length];
    const meta = MONSTER_META[mType];
    const isGround = !meta.flying;
    if (isGround) {
      const cauldronPlat =
        isAmbushCauldron && m === 0 && cauldron
          ? room.platforms.find(
              (p) =>
                !p.noDoor &&
                p.w >= 110 &&
                cauldron.x >= p.x &&
                cauldron.x <= p.x + p.w &&
                Math.abs(p.y - (cauldron.y + 30)) <= 6
            )
          : undefined;
      const widePlat =
        cauldronPlat ??
        room.platforms.find((p) => !p.noDoor && p.w >= 145 && (m === 0 ? p.y >= 240 : p.y < 240)) ??
        room.platforms.find((p) => !p.noDoor && p.w >= 120) ??
        room.platforms[0];
      const minX = widePlat.x + 12;
      const rawMaxX = widePlat.x + widePlat.w - meta.w - 12;
      const maxX =
        prisoner && widePlat.y >= 240 ? Math.min(rawMaxX, prisoner.gateX - meta.w - 10) : rawMaxX;
      const clampedMax = Math.max(minX + 10, maxX);
      let startX =
        room.id === 0
          ? Math.min(clampedMax, widePlat.x + widePlat.w - meta.w - 22)
          : Math.round((minX + clampedMax) / 2);
      if (isAmbushCauldron && m === 0 && cauldron) {
        const rightCandidate = cauldron.x + 36;
        const leftCandidate = cauldron.x - meta.w - 10;
        startX = rightCandidate <= clampedMax
          ? rightCandidate
          : Math.max(minX, Math.min(clampedMax, leftCandidate));
      }
      if (overlapsWaterfall(startX, widePlat.y - meta.h, meta.w, meta.h, waterfalls)) {
        startX = minX;
      }
      monsters.push({
        uid: `m_${room.id}_${m}`,
        type: mType,
        x: startX,
        y: widePlat.y - meta.h,
        patrolMinX: minX,
        patrolMaxX: clampedMax,
        speed: 44 + ((room.id + m) % 3) * 7,
      });
    } else {
      let fx = room.id === 0 ? 460 - m * 120 : 150 + m * 180;
      let fy = 78 + ((room.id * 37 + m * 53) % 120);
      if (isAmbushCauldron && m === 0 && cauldron) {
        fx = Math.min(GAME_WIDTH_SAFE - meta.w - 20, cauldron.x + 38);
        fy = Math.max(46, cauldron.y - 24);
      }
      monsters.push({
        uid: `m_${room.id}_${m}`,
        type: mType,
        x: Math.max(60, Math.min(prisoner ? prisoner.gateX - meta.w - 20 : 520, fx)),
        y: fy,
        speed: 46 + ((room.id + m) % 4) * 6,
      });
    }
  }

  return monsters;
}

function buildRooms(): RoomDef[] {
  const rooms: RoomDef[] = [];
  const pendingRoomItems = new Map<number, ItemId[]>();

  for (let id = 0; id < TOTAL_ROOMS; id++) {
    const col = id % 5;
    const row = Math.floor(id / 5);
    const bgKey = ROOM_BACKGROUNDS[id];
    const isBossRoom = id === TOTAL_ROOMS - 1;
    const { platforms, waterZones, waterfalls } = buildSceneGeometry(bgKey, isBossRoom);

    const decorations: RoomDef['decorations'] = [];
    const biome = ROOM_BIOMES[id];
    if (biome === 'forest' || biome === 'ruins') {
      decorations.push({ kind: 'pine', x: 108, y: 316 });
      decorations.push({ kind: 'oak', x: 472, y: 316 });
      decorations.push({ kind: 'runestone', x: 164, y: 316 });
      decorations.push({ kind: 'mushroom', x: 76, y: 316 });
    } else if (biome === 'crypt' || biome === 'cavern') {
      decorations.push({ kind: 'pillar', x: 118, y: 316 });
      decorations.push({ kind: 'runestone', x: 486, y: 316 });
      decorations.push({ kind: 'mushroom', x: 346, y: 316 });
    } else {
      decorations.push({ kind: 'pine', x: 520, y: 316 });
      decorations.push({ kind: 'runestone', x: 132, y: 316 });
    }

    let prisoner: PrisonerDef | null = null;
    const wAssign = WIZARD_ASSIGNMENTS.find((w) => w.roomId === id);
    if (wAssign) {
      const rightGround =
        platforms
          .filter((p) => p.x + p.w >= 610 && p.y >= 244)
          .sort((a, b) => b.y - a.y)[0] ?? platforms[0];
      const floorY = rightGround.y;
      const gateX = rightGround.x > 448 ? Math.min(532, Math.max(rightGround.x + 62, 514)) : 492;
      const wizardX = Math.min(596, Math.max(gateX + 46, 548));
      prisoner = {
        id: `prisoner_${id}`,
        wizardColor: wAssign.wizardColor,
        name: wAssign.name,
        x: wizardX,
        y: floorY - 34,
        gateX,
        gateY: floorY - 52,
        gateW: 20,
        gateH: 52,
        requiredArtifact: wAssign.requiredArtifact,
      };
      platforms.push({
        x: gateX - 4,
        y: floorY - 72,
        w: GAME_WIDTH_SAFE - (gateX - 4),
        h: 20,
        style: 'stone',
        visual: 'solid',
        noDoor: true,
      });
    }

    const roomItemIds: ItemId[] = [];
    for (const a of ARTIFACT_ROOMS) {
      if (a.roomId === id) roomItemIds.push(a.itemId);
    }
    for (const w of WEAPON_PLACEMENTS) {
      if (w.roomId === id) roomItemIds.push(w.itemId);
    }
    if (id === 8) {
      roomItemIds.push('shooting_star');
    }
    pendingRoomItems.set(id, roomItemIds);

    rooms.push({
      id,
      name: ROOM_NAMES[id],
      biome,
      bgKey,
      mapX: col,
      mapY: row,
      platforms,
      waterZones,
      waterfalls,
      doors: [],
      cauldron: null,
      prisoner,
      items: [],
      monsters: [],
      isBossRoom,
      bossPos: isBossRoom ? { x: 278, y: 94 } : undefined,
      asgardDoorPos: isBossRoom ? { x: 298, y: 228 - 52 } : undefined,
      decorations,
    });
  }

  // 1. Place doors first so every room's doors stay spaced apart & unobstructed
  for (const edge of GRAPH_EDGES) {
    const roomA = rooms[edge.a];
    const roomB = rooms[edge.b];

    let slotA: 'left' | 'right' | 'top' | 'bottom';
    let slotB: 'left' | 'right' | 'top' | 'bottom';
    if (edge.dir === 'H') {
      slotA = 'right';
      slotB = 'left';
    } else {
      slotA = 'bottom';
      slotB = 'top';
    }

    const posA = getDoorSpot(
      roomA.id,
      slotA,
      roomA.platforms,
      roomA.waterZones ?? [],
      roomA.waterfalls ?? [],
      roomA.prisoner ?? null,
      roomA.doors,
      roomA.asgardDoorPos
    );
    const posB = getDoorSpot(
      roomB.id,
      slotB,
      roomB.platforms,
      roomB.waterZones ?? [],
      roomB.waterfalls ?? [],
      roomB.prisoner ?? null,
      roomB.doors,
      roomB.asgardDoorPos
    );

    const doorA: DoorDef = {
      id: `d_${edge.a}_${edge.b}`,
      x: posA.x,
      y: posA.y,
      targetRoomId: edge.b,
      spawnX: posB.x + 8,
      spawnY: posB.y + 18,
      hidden: edge.hidden,
      label: roomB.name,
    };
    const doorB: DoorDef = {
      id: `d_${edge.b}_${edge.a}`,
      x: posB.x,
      y: posB.y,
      targetRoomId: edge.a,
      spawnX: posA.x + 8,
      spawnY: posA.y + 18,
      hidden: edge.hidden,
      label: roomA.name,
    };

    roomA.doors.push(doorA);
    roomB.doors.push(doorB);
  }

  // 2. Place cauldrons AFTER doors so cauldrons are ALWAYS >= 120px away from all doors
  for (const room of rooms) {
    if (CAULDRON_ROOMS.has(room.id)) {
      room.cauldron = placeRoomCauldron(room);
    }
  }

  // 3. Place monsters (after cauldrons so ambush rooms guard final cauldron positions) & items last
  for (const room of rooms) {
    room.monsters = buildRoomMonsters(room);
    room.items = placeRoomItems(room, pendingRoomItems.get(room.id) ?? []);
  }

  return rooms;
}

export const LEVELS: RoomDef[] = buildRooms();

export function computeBfsDistance(levels: RoomDef[], startId: number): number[] {
  const dist = new Array(levels.length).fill(Infinity);
  dist[startId] = 0;
  const q: number[] = [startId];
  let head = 0;
  while (head < q.length) {
    const cur = q[head++];
    for (const d of levels[cur].doors) {
      if (dist[d.targetRoomId] === Infinity) {
        dist[d.targetRoomId] = dist[cur] + 1;
        q.push(d.targetRoomId);
      }
    }
  }
  return dist;
}

export function validateLevels(levels: RoomDef[]): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  if (levels.length !== TOTAL_ROOMS) errors.push(`Expected ${TOTAL_ROOMS} rooms, got ${levels.length}`);

  const distFrom0 = computeBfsDistance(levels, 0);
  let cauldronCount = 0;
  let prisonerCount = 0;
  let waterRoomCount = 0;
  let hasShootingStar = false;
  let bossReachable = false;
  const seenSpecies = new Set<MonsterType>();
  const seenWeapons = new Set<WeaponId>();
  const seenBackgrounds = new Set<RoomBgKey>();

  for (const r of levels) {
    if (r.bgKey) seenBackgrounds.add(r.bgKey);
    const wz = r.waterZones ?? [];
    const wf = r.waterfalls ?? [];
    if (wz.length > 0) waterRoomCount++;

    if (distFrom0[r.id] === Infinity) errors.push(`Room ${r.id} unreachable from room 0`);
    if (r.doors.length < 1 || r.doors.length > 4) {
      errors.push(`Room ${r.id} has ${r.doors.length} doors (must be 1..4)`);
    }
    for (const d of r.doors) {
      const target = levels[d.targetRoomId];
      if (!target || !target.doors.some((td) => td.targetRoomId === r.id)) {
        errors.push(`Door ${d.id} in room ${r.id} lacks bidirectional return link from room ${d.targetRoomId}`);
      }
      if (overlapsWater(d.x, d.y, 44, 52, wz)) {
        errors.push(`Door ${d.id} in room ${r.id} overlaps water hazard`);
      }
      if (overlapsWaterfall(d.x, d.y, 44, 52, wf)) {
        errors.push(`Door ${d.id} in room ${r.id} overlaps waterfall`);
      }
      const floorPlat = r.platforms.find(
        (p) => !p.noDoor && p.y === d.y + 52 && d.x >= p.x && d.x + 44 <= p.x + p.w
      );
      if (!floorPlat) {
        errors.push(`Door ${d.id} in room ${r.id} lacks unobstructed walkable floor support`);
      }
      for (const p of r.platforms) {
        if (p === floorPlat) continue;
        if (rectsIntersect(d.x - 4, d.y - 12, 52, 62, p.x, p.y, p.w, p.h)) {
          errors.push(`Door ${d.id} in room ${r.id} overlaps platform (${p.x},${p.y})`);
        }
      }
      if (r.asgardDoorPos && Math.hypot(d.x - r.asgardDoorPos.x, d.y - r.asgardDoorPos.y) < 110) {
        errors.push(`Door ${d.id} in room ${r.id} too close to Asgard door`);
      }
    }
    for (let i = 0; i < r.doors.length; i++) {
      for (let j = i + 1; j < r.doors.length; j++) {
        const distDoors = Math.hypot(r.doors[i].x - r.doors[j].x, r.doors[i].y - r.doors[j].y);
        if (distDoors < 120) {
          errors.push(
            `Room ${r.id} doors ${r.doors[i].id} & ${r.doors[j].id} too close (${Math.round(distDoors)}px)`
          );
        }
      }
    }
    if (r.monsters.length < 2 || r.monsters.length > 3) {
      errors.push(`Room ${r.id} has ${r.monsters.length} monsters (must be 2..3)`);
    }
    for (const mon of r.monsters) {
      if (distFrom0[r.id] < Infinity) seenSpecies.add(mon.type);
    }
    if (r.items.length > 3) {
      errors.push(`Room ${r.id} has ${r.items.length} items (max 3)`);
    }
    for (const it of r.items) {
      if (overlapsWater(it.x, it.y, 26, 26, wz)) {
        errors.push(`Item ${it.itemId} in room ${r.id} overlaps water hazard`);
      }
      if (overlapsWaterfall(it.x, it.y, 26, 26, wf)) {
        errors.push(`Item ${it.itemId} in room ${r.id} overlaps waterfall`);
      }
      for (const d of r.doors) {
        const distItemDoor = Math.hypot(it.x + 12 - (d.x + 22), it.y + 12 - (d.y + 26));
        if (distItemDoor < 82) {
          errors.push(`Item ${it.itemId} in room ${r.id} too close to door ${d.id} (${Math.round(distItemDoor)}px)`);
        }
      }
      if (r.asgardDoorPos) {
        const distAsg = Math.hypot(
          it.x + 12 - (r.asgardDoorPos.x + 22),
          it.y + 12 - (r.asgardDoorPos.y + 26)
        );
        if (distAsg < 82) {
          errors.push(`Item ${it.itemId} in room ${r.id} too close to Asgard door (${Math.round(distAsg)}px)`);
        }
      }
      if (r.cauldron) {
        const distCaul = Math.hypot(it.x + 12 - (r.cauldron.x + 16), it.y + 12 - (r.cauldron.y + 15));
        if (distCaul < 46) {
          errors.push(`Item ${it.itemId} in room ${r.id} overlaps cauldron (${Math.round(distCaul)}px)`);
        }
      }
      if (distFrom0[r.id] < Infinity) {
        if (it.itemId === 'shooting_star') hasShootingStar = true;
        if (
          it.itemId === 'candle' ||
          it.itemId === 'sword' ||
          it.itemId === 'axe' ||
          it.itemId === 'bow' ||
          it.itemId === 'mirror' ||
          it.itemId === 'laser_sword'
        ) {
          seenWeapons.add(it.itemId);
        }
      }
    }
    for (let i = 0; i < r.items.length; i++) {
      for (let j = i + 1; j < r.items.length; j++) {
        const distItems = Math.hypot(r.items[i].x - r.items[j].x, r.items[i].y - r.items[j].y);
        if (distItems < 95) {
          errors.push(`Room ${r.id} items too close (${Math.round(distItems)}px)`);
        }
      }
    }
    if (r.cauldron) {
      cauldronCount++;
      if (overlapsWater(r.cauldron.x, r.cauldron.y, 32, 30, wz)) {
        errors.push(`Cauldron in room ${r.id} overlaps water hazard`);
      }
      if (overlapsWaterfall(r.cauldron.x, r.cauldron.y, 32, 30, wf)) {
        errors.push(`Cauldron in room ${r.id} overlaps waterfall`);
      }
      for (const d of r.doors) {
        const distCaulDoor = Math.hypot(r.cauldron.x + 16 - (d.x + 22), r.cauldron.y + 15 - (d.y + 26));
        if (distCaulDoor < 115) {
          errors.push(
            `Cauldron in room ${r.id} too close to door ${d.id} (${Math.round(distCaulDoor)}px)`
          );
        }
      }
      if (r.asgardDoorPos) {
        const distAsg = Math.hypot(
          r.cauldron.x + 16 - (r.asgardDoorPos.x + 22),
          r.cauldron.y + 15 - (r.asgardDoorPos.y + 26)
        );
        if (distAsg < 115) {
          errors.push(`Cauldron in room ${r.id} too close to Asgard door (${Math.round(distAsg)}px)`);
        }
      }
    }
    if (r.prisoner) {
      prisonerCount++;
      const floorY = r.prisoner.gateY + r.prisoner.gateH;
      const landingFloor = r.platforms.find(
        (p) => !p.noDoor && p.y === floorY && p.x <= r.prisoner!.gateX - 40 && p.x + p.w >= r.prisoner!.x + 28
      );
      if (!landingFloor) {
        errors.push(`Prisoner in room ${r.id} lacks unobstructed >=40px walkable landing before gate`);
      }
      const gateApproachBlocked = r.platforms.some(
        (p) =>
          p !== landingFloor &&
          !p.noDoor &&
          rectsIntersect(r.prisoner!.gateX - 38, r.prisoner!.gateY - 12, 34, r.prisoner!.gateH + 8, p.x, p.y, p.w, p.h)
      );
      if (gateApproachBlocked) {
        errors.push(`Prisoner gate approach in room ${r.id} is obstructed by an overhead platform`);
      }

      const d = computeBfsDistance(levels, r.id);
      let foundArtifact = false;
      for (const other of levels) {
        if (other.items.some((it) => it.itemId === r.prisoner!.requiredArtifact)) {
          foundArtifact = true;
          if (distFrom0[other.id] === Infinity) {
            errors.push(`Artifact ${r.prisoner.requiredArtifact} in room ${other.id} unreachable from start`);
          }
          if (d[other.id] < 3 || d[other.id] === Infinity) {
            errors.push(
              `Artifact ${r.prisoner.requiredArtifact} in room ${other.id} has invalid BFS distance ${d[other.id]} from wizard in room ${r.id} (must be >= 3)`
            );
          }
        }
      }
      if (!foundArtifact) {
        errors.push(`Missing required artifact ${r.prisoner.requiredArtifact} for wizard in room ${r.id}`);
      }
    }
    if (r.isBossRoom && r.asgardDoorPos && distFrom0[r.id] < Infinity) {
      bossReachable = true;
    }
  }

  const expectedBgs: RoomBgKey[] = [
    'room_bg',
    'bg_towers_roof',
    'bg_colonnade',
    'bg_forest_stones',
    'bg_courtyard_stream',
    'bg_fortress_terrace',
    'bg_aqueduct_castle',
    'bg_forest_stream',
    'bg_arch_bridge',
  ];
  for (const bg of expectedBgs) {
    if (!seenBackgrounds.has(bg)) errors.push(`Missing room background usage: ${bg}`);
  }

  if (cauldronCount !== 6) errors.push(`Expected 6 cauldrons, got ${cauldronCount}`);
  if (prisonerCount !== 8) errors.push(`Expected 8 prisoners, got ${prisonerCount}`);
  if (waterRoomCount < 4) errors.push(`Expected water hazards in >= 4 rooms, got ${waterRoomCount}`);
  if (!hasShootingStar) errors.push('Missing reachable Shooting Star talisman');
  if (!bossReachable) errors.push('Boss room and Asgard exit are unreachable from start');
  for (const sp of ALL_MONSTER_TYPES) {
    if (!seenSpecies.has(sp)) errors.push(`Missing reachable monster species: ${sp}`);
    if (!seenWeapons.has(MONSTER_META[sp].weapon)) {
      errors.push(`Missing reachable weapon ${MONSTER_META[sp].weapon} for ${sp}`);
    }
  }

  return { ok: errors.length === 0, errors };
}

export function cloneLevels(levels: RoomDef[]): RoomDef[] {
  return JSON.parse(JSON.stringify(levels)) as RoomDef[];
}
