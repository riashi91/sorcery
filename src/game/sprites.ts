import ancientScrollIconUrl from '../assets/images/ancient_scroll_icon_1796859879167.jpg';
import goldenHeartIconUrl from '../assets/images/golden_heart_icon_1796859880058.jpg';
import { ItemId, MonsterType, SpriteConfigEntry, SpriteConfigMap, SpriteKey, WeaponId, WizardColor } from './types';

export const GAME_WIDTH = 640;
export const GAME_HEIGHT = 360;
export const CANVAS_SCALE = 2; // 1280x720 crisp HD canvas backing over 640x360 world coordinates

export const MONSTER_META: Record<
  MonsterType,
  {
    name: string;
    flying: boolean;
    weapon: WeaponId;
    weaponName: string;
    accent: string;
    w: number;
    h: number;
    drawW: number;
    drawH: number;
  }
> = {
  ghost: {
    name: 'Привид-дух',
    flying: true,
    weapon: 'candle',
    weaponName: 'Свічка',
    accent: '#9FE3EB',
    w: 37,
    h: 40,
    drawW: 52,
    drawH: 52,
  },
  evil_warlock: {
    name: 'Злий жовтий чаклун',
    flying: false,
    weapon: 'sword',
    weaponName: 'Меч',
    accent: '#E5AD45',
    w: 40,
    h: 48,
    drawW: 61,
    drawH: 63,
  },
  boar_head: {
    name: 'Голова вепра',
    flying: false,
    weapon: 'axe',
    weaponName: 'Топор',
    accent: '#91674B',
    w: 51,
    h: 51,
    drawW: 66,
    drawH: 66,
  },
  astral_eyeball: {
    name: 'Астральне око',
    flying: true,
    weapon: 'bow',
    weaponName: 'Лук',
    accent: '#6CB8F0',
    w: 37,
    h: 37,
    drawW: 52,
    drawH: 52,
  },
  tribal_mask: {
    name: 'Дволика маска-череп',
    flying: true,
    weapon: 'mirror',
    weaponName: 'Дзеркало',
    accent: '#F4C44E',
    w: 40,
    h: 43,
    drawW: 57,
    drawH: 57,
  },
  crimson_beholder: {
    name: 'Бехолдер',
    flying: true,
    weapon: 'laser_sword',
    weaponName: 'Лазерний меч',
    accent: '#DC4C54',
    w: 55,
    h: 55,
    drawW: 68,
    drawH: 68,
  },
};

export const ITEM_META: Record<
  ItemId,
  { name: string; kind: 'weapon' | 'artifact' | 'talisman'; description: string; color: string }
> = {
  candle: { name: 'Свічка', kind: 'weapon', description: 'Виганяє Привида-духа', color: '#F4C44E' },
  sword: { name: 'Меч', kind: 'weapon', description: 'Долає Злого жовтого чаклуна', color: '#6CB8F0' },
  axe: { name: 'Топор', kind: 'weapon', description: 'Знищує Голову вепра', color: '#C97B4B' },
  bow: { name: 'Лук', kind: 'weapon', description: 'Вражає Астральне око', color: '#B47AEA' },
  mirror: { name: 'Дзеркало', kind: 'weapon', description: 'Розбиває Дволику маску-череп', color: '#C5E8F5' },
  laser_sword: { name: 'Лазерний меч', kind: 'weapon', description: 'Спалює Бехолдера', color: '#58D8FF' },
  spellbook: { name: 'Книга Заклинань', kind: 'artifact', description: 'Відкриває браму Бірюзового Чаклуна', color: '#9B6BB8' },
  ruby_heart: { name: 'Золоте Серце', kind: 'artifact', description: 'Відкриває браму Смарагдового Чаклуна', color: '#F4C44E' },
  celtic_key: { name: 'Кельтський Ключ', kind: 'artifact', description: 'Відкриває браму Фіолетового Чаклуна', color: '#B8C7D1' },
  mana_potion: { name: 'Еліксир Мани', kind: 'artifact', description: 'Відкриває браму Золотого Чаклуна', color: '#4DB6F5' },
  royal_crown: { name: 'Королівська Корона', kind: 'artifact', description: 'Відкриває браму Білого Чаклуна', color: '#F4C44E' },
  gold_pouch: { name: 'Мішечок Золота', kind: 'artifact', description: 'Відкриває браму Червоного Чаклуна', color: '#D99B38' },
  ancient_scroll: { name: 'Давній Сувій', kind: 'artifact', description: 'Відкриває браму Синього Чаклуна', color: '#FFE08A' },
  golden_lyre: { name: 'Золота Ліра', kind: 'artifact', description: 'Відкриває браму Сріблястого Чаклуна', color: '#F4C44E' },
  shooting_star: {
    name: 'Shooting Star',
    kind: 'talisman',
    description: 'Зоряний Талісман — відкриває портал в Асгард у кімнаті переможеного Боса',
    color: '#FFE066',
  },
};

// Visual scale normalization so every item reads with balanced prominence
export const ITEM_DRAW_SCALE: Partial<Record<ItemId, number>> = {
  ancient_scroll: 1.12,
  ruby_heart: 1.12,
  spellbook: 1.28,
  gold_pouch: 1.28,
};

export const WIZARD_PALETTES: Record<
  WizardColor,
  { label: string; primary: string; light: string; dark: string; beard: string; trim: string }
> = {
  turquoise: { label: 'Бірюзовий Чаклун', primary: '#2E8B96', light: '#4EC2CC', dark: '#1D5961', beard: '#E6E9ED', trim: '#F4C44E' },
  emerald: { label: 'Смарагдовий Чаклун', primary: '#2F7D4E', light: '#52AD74', dark: '#1D4F31', beard: '#7E4F33', trim: '#C8E085' },
  purple: { label: 'Пурпуровий Чаклун', primary: '#7B5294', light: '#A374C2', dark: '#4B2F5E', beard: '#ECEEF2', trim: '#F4C44E' },
  gold: { label: 'Золотий Чаклун', primary: '#C68B2C', light: '#EBB74E', dark: '#805717', beard: '#2D272B', trim: '#FFE89E' },
  white: { label: 'Білий Чаклун', primary: '#DCD6C8', light: '#F7F3EA', dark: '#9B9588', beard: '#FFFFFF', trim: '#D9A74A' },
  red: { label: 'Червоний Чаклун', primary: '#A62D38', light: '#D14B56', dark: '#661820', beard: '#C75E2C', trim: '#F4C44E' },
  blue: { label: 'Синій Чаклун', primary: '#294B80', light: '#4874B8', dark: '#182E52', beard: '#9CA6B2', trim: '#E5AD45' },
  silver: { label: 'Сріблястий Чаклун', primary: '#7E8B96', light: '#A8B6C2', dark: '#4C565E', beard: '#3B2F2D', trim: '#D8C178' },
};

export const ALL_SPRITE_KEYS: SpriteKey[] = [
  'room_bg',
  'bg_towers_roof',
  'bg_colonnade',
  'bg_forest_stones',
  'bg_courtyard_stream',
  'bg_fortress_terrace',
  'bg_aqueduct_castle',
  'bg_forest_stream',
  'bg_arch_bridge',
  'asgard_bg',
  'platform_moss',
  'platform_stone',
  'jack_idle',
  'jack_fly_left',
  'jack_fly_right',
  'jack_eats',
  'jack_defeated',
  'cauldron',
  'door_closed',
  'door_open',
  'asgard_door_closed',
  'asgard_door_open',
  'gate_locked',
  'ghost',
  'evil_warlock',
  'boar_head',
  'astral_eyeball',
  'tribal_mask',
  'crimson_beholder',
  'final_boss',
  'candle',
  'sword',
  'axe',
  'bow',
  'mirror',
  'laser_sword',
  'spellbook',
  'ruby_heart',
  'celtic_key',
  'mana_potion',
  'royal_crown',
  'gold_pouch',
  'ancient_scroll',
  'golden_lyre',
  'shooting_star',
  'wizard_turquoise',
  'wizard_emerald',
  'wizard_purple',
  'wizard_gold',
  'wizard_white',
  'wizard_red',
  'wizard_blue',
  'wizard_silver',
];

export const SPRITE_KEY_LABELS: Record<SpriteKey, string> = {
  room_bg: 'Фон: За замовчуванням (ліс/руїни)',
  bg_towers_roof: 'Фон: Вежі та черепичний дах',
  bg_colonnade: 'Фон: Колонада й моховий острівець',
  bg_forest_stones: 'Фон: Лісова галявина з каменями',
  bg_courtyard_stream: 'Фон: Дворик і струмок',
  bg_fortress_terrace: 'Фон: Фортечна тераса з вежами',
  bg_aqueduct_castle: 'Фон: Замок, акведук і водоспади',
  bg_forest_stream: 'Фон: Лісовий рунічний струмок',
  bg_arch_bridge: 'Фон: Фортеця з арковим мостом',
  asgard_bg: 'Фон Асгарду',
  platform_moss: 'Текстура платформи (мох/земля)',
  platform_stone: 'Текстура платформи (камінь)',
  jack_idle: 'Джек: IDLE',
  jack_fly_left: 'Джек: FLY LEFT',
  jack_fly_right: 'Джек: FLY RIGHT',
  jack_eats: 'Джек: EATS',
  jack_defeated: 'Джек: DEFEATED',
  cauldron: 'Казан із зіллям',
  door_closed: 'Двері (зачинені)',
  door_open: 'Портал (відчинений)',
  asgard_door_closed: 'Брама Асгарду (закрита)',
  asgard_door_open: 'Портал Асгарду (відкритий)',
  gate_locked: 'Магічна брама-заглушка',
  ghost: 'Монстр: Привид-дух',
  evil_warlock: 'Монстр: Жовтий чаклун',
  boar_head: 'Монстр: Голова вепра',
  astral_eyeball: 'Монстр: Астральне око',
  tribal_mask: 'Монстр: Дволика маска',
  crimson_beholder: 'Монстр: Бехолдер',
  final_boss: 'Фінальний Бос',
  candle: 'Зброя: Свічка',
  sword: 'Зброя: Меч',
  axe: 'Зброя: Топор',
  bow: 'Зброя: Лук',
  mirror: 'Зброя: Дзеркало',
  laser_sword: 'Зброя: Лазерний меч',
  spellbook: 'Артефакт: Книга',
  ruby_heart: 'Артефакт: Золоте Серце',
  celtic_key: 'Артефакт: Ключ',
  mana_potion: 'Артефакт: Еліксир',
  royal_crown: 'Артефакт: Корона',
  gold_pouch: 'Артефакт: Золото',
  ancient_scroll: 'Артефакт: Сувій',
  golden_lyre: 'Артефакт: Золота Ліра',
  shooting_star: 'Талісман: Shooting Star',
  wizard_turquoise: 'Чаклун: Бірюзовий',
  wizard_emerald: 'Чаклун: Смарагдовий',
  wizard_purple: 'Чаклун: Пурпуровий',
  wizard_gold: 'Чаклун: Золотий',
  wizard_white: 'Чаклун: Білий',
  wizard_red: 'Чаклун: Червоний',
  wizard_blue: 'Чаклун: Синій',
  wizard_silver: 'Чаклун: Сріблястий',
};

const STORAGE_KEY = 'sorcery_sprite_config_v7';

export const SPRITE_CONFIG: SpriteConfigMap = {};

// Bundled high-detail sheets & 8 distinct pixel-art room backdrops from public/assets/aistudio
export const REFERENCE_SHEET_PRESET: SpriteConfigMap = {
  room_bg: { src: './assets/aistudio/37516923-7a0a-47ed-af96-dab6dd39ff7e_415a1ae8.jpg', chromaKey: false },
  bg_towers_roof: { src: './assets/aistudio/Gemini_Generated_Image_owt1kbowt1kbowt1_63531ec0.jpeg', chromaKey: false },
  bg_colonnade: { src: './assets/aistudio/Gemini_Generated_Image_ehzvx9ehzvx9ehzv_cec3ae35.jpeg', chromaKey: false },
  bg_forest_stones: { src: './assets/aistudio/Gemini_Generated_Image_j07i64j07i64j07i_c25875da.jpeg', chromaKey: false },
  bg_courtyard_stream: { src: './assets/aistudio/Gemini_Generated_Image_46za1x46za1x46za_6880b314.jpeg', chromaKey: false },
  bg_fortress_terrace: { src: './assets/aistudio/Gemini_Generated_Image_uoyewpuoyewpuoye__1__24edb760.jpeg', chromaKey: false },
  bg_aqueduct_castle: { src: './assets/aistudio/Gemini_Generated_Image_uoyewpuoyewpuoye_672a8b70.jpeg', chromaKey: false },
  bg_forest_stream: { src: './assets/aistudio/Gemini_Generated_Image_di3v7ydi3v7ydi3v_0c74b592.jpeg', chromaKey: false },
  bg_arch_bridge: { src: './assets/aistudio/Gemini_Generated_Image_ibkbhjibkbhjibkb_b3ae1ad3.jpeg', chromaKey: false },

  jack_idle: { src: './assets/aistudio/c85bb682-2807-4684-a96a-f594069fc9fc_02122a4b.jpg', sx: 96, sy: 82, sw: 210, sh: 192, chromaKey: true },
  jack_fly_left: { src: './assets/aistudio/c85bb682-2807-4684-a96a-f594069fc9fc_02122a4b.jpg', sx: 388, sy: 88, sw: 240, sh: 184, chromaKey: true },
  jack_fly_right: { src: './assets/aistudio/c85bb682-2807-4684-a96a-f594069fc9fc_02122a4b.jpg', sx: 684, sy: 88, sw: 245, sh: 184, chromaKey: true },
  jack_eats: {
    src: './assets/aistudio/c85bb682-2807-4684-a96a-f594069fc9fc_02122a4b.jpg',
    sx: 94,
    sy: 312,
    sw: 236,
    sh: 210,
    chromaKey: true,
    excludeRect: { x: 132, y: 0, w: 104, h: 74 },
  },
  cauldron: { src: './assets/aistudio/c85bb682-2807-4684-a96a-f594069fc9fc_02122a4b.jpg', sx: 414, sy: 368, sw: 192, sh: 164, chromaKey: true },
  jack_defeated: { src: './assets/aistudio/c85bb682-2807-4684-a96a-f594069fc9fc_02122a4b.jpg', sx: 690, sy: 392, sw: 240, sh: 146, chromaKey: true },

  spellbook: { src: './assets/aistudio/7bf695e9-0565-4f08-9c80-1a86717858a8_5805ce8a.webp', cols: 3, rows: 3, frame: 0, chromaKey: true },
  sword: { src: './assets/aistudio/7bf695e9-0565-4f08-9c80-1a86717858a8_5805ce8a.webp', cols: 3, rows: 3, frame: 1, chromaKey: true },
  ruby_heart: { src: goldenHeartIconUrl, chromaKey: true },
  celtic_key: { src: './assets/aistudio/7bf695e9-0565-4f08-9c80-1a86717858a8_5805ce8a.webp', cols: 3, rows: 3, frame: 3, chromaKey: true, interiorChromaKey: true },
  mana_potion: { src: './assets/aistudio/7bf695e9-0565-4f08-9c80-1a86717858a8_5805ce8a.webp', cols: 3, rows: 3, frame: 4, chromaKey: true },
  royal_crown: { src: './assets/aistudio/7bf695e9-0565-4f08-9c80-1a86717858a8_5805ce8a.webp', cols: 3, rows: 3, frame: 5, chromaKey: true },
  gold_pouch: { src: './assets/aistudio/7bf695e9-0565-4f08-9c80-1a86717858a8_5805ce8a.webp', cols: 3, rows: 3, frame: 6, chromaKey: true },
  shooting_star: { src: './assets/aistudio/7bf695e9-0565-4f08-9c80-1a86717858a8_5805ce8a.webp', cols: 3, rows: 3, frame: 7, chromaKey: true },
  ancient_scroll: { src: ancientScrollIconUrl, chromaKey: true },

  axe: { src: './assets/aistudio/image_64fca294.png', cols: 3, rows: 2, frame: 0, chromaKey: true, noBorderInset: true },
  laser_sword: { src: './assets/aistudio/image_64fca294.png', cols: 3, rows: 2, frame: 1, chromaKey: true, noBorderInset: true },
  mirror: { src: './assets/aistudio/image_64fca294.png', cols: 3, rows: 2, frame: 2, chromaKey: true, noBorderInset: true },
  bow: { src: './assets/aistudio/image_64fca294.png', cols: 3, rows: 2, frame: 3, chromaKey: true, interiorChromaKey: true, noBorderInset: true },
  candle: { src: './assets/aistudio/image_64fca294.png', cols: 3, rows: 2, frame: 4, chromaKey: true, noBorderInset: true },
  golden_lyre: { src: './assets/aistudio/image_64fca294.png', cols: 3, rows: 2, frame: 5, chromaKey: true, interiorChromaKey: true, noBorderInset: true },

  wizard_turquoise: { src: './assets/aistudio/33c7e05d-b0f8-4a9e-b9fa-c34e8cec9040_2b53aa1b.webp', cols: 4, rows: 2, frame: 0, chromaKey: true },
  wizard_emerald: { src: './assets/aistudio/33c7e05d-b0f8-4a9e-b9fa-c34e8cec9040_2b53aa1b.webp', cols: 4, rows: 2, frame: 1, chromaKey: true },
  wizard_purple: { src: './assets/aistudio/33c7e05d-b0f8-4a9e-b9fa-c34e8cec9040_2b53aa1b.webp', cols: 4, rows: 2, frame: 2, chromaKey: true },
  wizard_gold: { src: './assets/aistudio/33c7e05d-b0f8-4a9e-b9fa-c34e8cec9040_2b53aa1b.webp', cols: 4, rows: 2, frame: 3, chromaKey: true },
  wizard_white: { src: './assets/aistudio/33c7e05d-b0f8-4a9e-b9fa-c34e8cec9040_2b53aa1b.webp', cols: 4, rows: 2, frame: 4, chromaKey: true },
  wizard_red: { src: './assets/aistudio/33c7e05d-b0f8-4a9e-b9fa-c34e8cec9040_2b53aa1b.webp', cols: 4, rows: 2, frame: 5, chromaKey: true },
  wizard_blue: { src: './assets/aistudio/33c7e05d-b0f8-4a9e-b9fa-c34e8cec9040_2b53aa1b.webp', cols: 4, rows: 2, frame: 6, chromaKey: true },
  wizard_silver: { src: './assets/aistudio/33c7e05d-b0f8-4a9e-b9fa-c34e8cec9040_2b53aa1b.webp', cols: 4, rows: 2, frame: 7, chromaKey: true },

  door_closed: { src: './assets/aistudio/8f14226f-0660-4773-9c6f-9ad9156e3c95_3c410695.webp', cols: 2, rows: 1, frame: 0, chromaKey: true },
  door_open: { src: './assets/aistudio/8f14226f-0660-4773-9c6f-9ad9156e3c95_3c410695.webp', cols: 2, rows: 1, frame: 1, chromaKey: true },
  asgard_door_closed: { src: './assets/aistudio/8f14226f-0660-4773-9c6f-9ad9156e3c95_3c410695.webp', cols: 2, rows: 1, frame: 0, chromaKey: true },
  asgard_door_open: { src: './assets/aistudio/8f14226f-0660-4773-9c6f-9ad9156e3c95_3c410695.webp', cols: 2, rows: 1, frame: 1, chromaKey: true },

  astral_eyeball: { src: './assets/aistudio/f1df1491-4b70-4bc6-b958-e09aa4ba493a_4fa2296e.webp', cols: 2, rows: 2, frame: 0, chromaKey: true },
  crimson_beholder: { src: './assets/aistudio/f1df1491-4b70-4bc6-b958-e09aa4ba493a_4fa2296e.webp', cols: 2, rows: 2, frame: 1, chromaKey: true },
  tribal_mask: { src: './assets/aistudio/f1df1491-4b70-4bc6-b958-e09aa4ba493a_4fa2296e.webp', cols: 2, rows: 2, frame: 2, chromaKey: true },
  boar_head: { src: './assets/aistudio/f1df1491-4b70-4bc6-b958-e09aa4ba493a_4fa2296e.webp', cols: 2, rows: 2, frame: 3, chromaKey: true },

  ghost: { src: './assets/aistudio/68c620f5-9b88-4e2c-9a3a-e26b6f680888_8ea491c2.jpg', cols: 2, rows: 2, frame: 2, chromaKey: true },
  evil_warlock: { src: './assets/aistudio/68c620f5-9b88-4e2c-9a3a-e26b6f680888_8ea491c2.jpg', cols: 2, rows: 2, frame: 3, chromaKey: true },
  final_boss: {
    src: './assets/aistudio/Gemini_Generated_Image_ljowgxljowgxljow_4cf2ba66.jpeg',
    sx: 250,
    sy: 100,
    sw: 1804,
    sh: 1460,
    chromaKey: true,
    interiorChromaKey: true,
  },
};

const proceduralCache = new Map<SpriteKey, HTMLCanvasElement>();
const customCache = new Map<SpriteKey, HTMLCanvasElement>();
const imageCache = new Map<string, HTMLImageElement>();

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'medium';
  return [c, ctx];
}

const spriteListeners = new Set<() => void>();
let notifyTimer: number | null = null;

export function subscribeSpritesLoaded(cb: () => void): () => void {
  spriteListeners.add(cb);
  return () => spriteListeners.delete(cb);
}

function notifySpritesLoaded(immediate = false) {
  if (typeof window === 'undefined' || immediate) {
    for (const cb of spriteListeners) cb();
    return;
  }
  if (notifyTimer !== null) return;
  notifyTimer = window.setTimeout(() => {
    notifyTimer = null;
    for (const cb of spriteListeners) cb();
  }, 40);
}

function persistSpriteConfig() {
  if (typeof window === 'undefined') return;
  try {
    const out: Record<string, SpriteConfigEntry> = {};
    for (const k of ALL_SPRITE_KEYS) {
      const entry = SPRITE_CONFIG[k];
      // Don't blow localStorage quota with giant base64 strings unless reasonably sized
      if (entry && entry.src && entry.src.length < 350000) {
        out[k] = entry;
      }
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ customized: true, entries: out }));
  } catch {
    // Ignore storage quota issues
  }
}

// Edge flood-fill + muted slate grid removal + optional excludeRect + tight bounding-box trim
function processSpriteCrop(img: HTMLImageElement, cfg: SpriteConfigEntry): HTMLCanvasElement {
  let sx = cfg.sx ?? 0;
  let sy = cfg.sy ?? 0;
  let sw = cfg.sw ?? img.naturalWidth;
  let sh = cfg.sh ?? img.naturalHeight;

  if (cfg.cols && cfg.rows && cfg.cols > 0 && cfg.rows > 0) {
    const cellW = Math.floor(img.naturalWidth / cfg.cols);
    const cellH = Math.floor(img.naturalHeight / cfg.rows);
    const frame = cfg.frame ?? 0;
    const col = frame % cfg.cols;
    const row = Math.floor(frame / cfg.cols);
    sx = col * cellW;
    sy = row * cellH;
    sw = cellW;
    sh = cellH;

    // Inset outer stone borders only on framed grid sheets
    const insetL = cfg.noBorderInset ? 2 : col === 0 ? Math.min(38, Math.floor(cellW * 0.14)) : Math.floor(cellW * 0.04);
    const insetR = cfg.noBorderInset ? 2 : col === cfg.cols - 1 ? Math.min(38, Math.floor(cellW * 0.14)) : Math.floor(cellW * 0.04);
    const insetT = cfg.noBorderInset ? 2 : row === 0 ? Math.min(36, Math.floor(cellH * 0.13)) : Math.floor(cellH * 0.04);
    const insetB = cfg.noBorderInset ? 2 : row === cfg.rows - 1 ? Math.min(36, Math.floor(cellH * 0.13)) : Math.floor(cellH * 0.04);
    sx += insetL;
    sy += insetT;
    sw = Math.max(8, sw - insetL - insetR);
    sh = Math.max(8, sh - insetT - insetB);
  }

  // Fast path for non-chromaKey scenes/textures: cap at HD canvas size (1280x720) with zero CPU getImageData readback
  if (!cfg.chromaKey) {
    const maxW = 1280;
    const maxH = 720;
    const scale = Math.min(1, maxW / Math.max(1, sw), maxH / Math.max(1, sh));
    const cw = Math.max(8, Math.round(sw * scale));
    const ch = Math.max(8, Math.round(sh * scale));
    const [c, ctx] = makeCanvas(cw, ch);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
    return c;
  }

  // Cap chroma-key working resolution so giant assets (e.g. 1804x1460 boss or 1024x1024 icons)
  // process >10x faster while remaining >= 2x sharper than canvas display resolution
  const maxWorkDim = 480;
  const workScale = Math.min(1, maxWorkDim / Math.max(1, sw, sh));
  const cw = Math.max(8, Math.round(sw * workScale));
  const ch = Math.max(8, Math.round(sh * workScale));
  const [c, ctx] = makeCanvas(cw, ch);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);

  // Check if the original source image already has transparent border pixels via 1px edge strips BEFORE excludeRect
  const topRow = ctx.getImageData(0, 0, cw, 1).data;
  const botRow = ctx.getImageData(0, ch - 1, cw, 1).data;
  let hasAlphaBorder = false;
  const stepX = Math.max(1, Math.floor(cw / 16));
  for (let x = 0; x < cw; x += stepX) {
    if (topRow[x * 4 + 3] < 240 || botRow[x * 4 + 3] < 240) {
      hasAlphaBorder = true;
      break;
    }
  }

  if (cfg.excludeRect) {
    ctx.clearRect(
      cfg.excludeRect.x * workScale,
      cfg.excludeRect.y * workScale,
      cfg.excludeRect.w * workScale,
      cfg.excludeRect.h * workScale
    );
  }

  const imgData = ctx.getImageData(0, 0, cw, ch);
  const d = imgData.data;

  if (cfg.chromaKey && !hasAlphaBorder) {
    // Sample corner pixel away from excluded regions
    const br = d[0];
    const bg = d[1];
    const bb = d[2];

    const isMutedSlateBg = (r: number, g: number, b: number) => {
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      return (
        b >= r + 4 &&
        g >= r + 2 &&
        r >= 22 &&
        r <= 86 &&
        g >= 32 &&
        g <= 102 &&
        b >= 38 &&
        b <= 116 &&
        maxC - minC <= 38
      );
    };

    const isBgColor = (r: number, g: number, b: number) => {
      const distCorner = Math.abs(r - br) + Math.abs(g - bg) + Math.abs(b - bb);
      if (distCorner < 44) return true;
      return isMutedSlateBg(r, g, b);
    };

    const visited = new Uint8Array(cw * ch);
    const queue = new Int32Array(cw * ch);
    let head = 0;
    let tail = 0;

    const pushIfBg = (x: number, y: number) => {
      const idx = y * cw + x;
      if (visited[idx]) return;
      const p = idx * 4;
      if (d[p + 3] < 20 || isBgColor(d[p], d[p + 1], d[p + 2])) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < cw; x++) {
      pushIfBg(x, 0);
      pushIfBg(x, ch - 1);
    }
    for (let y = 0; y < ch; y++) {
      pushIfBg(0, y);
      pushIfBg(cw - 1, y);
    }

    while (head < tail) {
      const idx = queue[head++];
      const p = idx * 4;
      d[p + 3] = 0;
      const x = idx % cw;
      const y = (idx - x) / cw;
      if (x > 0) pushIfBg(x - 1, y);
      if (x < cw - 1) pushIfBg(x + 1, y);
      if (y > 0) pushIfBg(x, y - 1);
      if (y < ch - 1) pushIfBg(x, y + 1);
    }

    // Clear enclosed slate background holes ONLY when explicitly opted in (e.g. celtic_key bow loop)
    if (cfg.interiorChromaKey) {
      for (let i = 0; i < cw * ch; i++) {
        const p = i * 4;
        if (d[p + 3] > 20) {
          const r = d[p];
          const g = d[p + 1];
          const b = d[p + 2];
          const distCorner = Math.abs(r - br) + Math.abs(g - bg) + Math.abs(b - bb);
          if (distCorner < 16 && isMutedSlateBg(r, g, b)) {
            d[p + 3] = 0;
          }
        }
      }
    }

    // Soften 1px anti-aliased fringe where dark outlines meet slate background
    for (let y = 1; y < ch - 1; y++) {
      for (let x = 1; x < cw - 1; x++) {
        const idx = y * cw + x;
        const p = idx * 4;
        if (d[p + 3] < 20) continue;
        const hasTransparentNeighbor =
          d[((y - 1) * cw + x) * 4 + 3] === 0 ||
          d[((y + 1) * cw + x) * 4 + 3] === 0 ||
          d[(y * cw + x - 1) * 4 + 3] === 0 ||
          d[(y * cw + x + 1) * 4 + 3] === 0;
        if (hasTransparentNeighbor && isMutedSlateBg(d[p], d[p + 1], d[p + 2])) {
          d[p + 3] = 0;
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }

  // Trim empty transparent margins (excluding sparse detached outer sparkle specks so main icon fills frame)
  if (cfg.chromaKey || hasAlphaBorder) {
    const rowCount = new Int32Array(ch);
    const colCount = new Int32Array(cw);
    let rawMinX = cw;
    let rawMinY = ch;
    let rawMaxX = -1;
    let rawMaxY = -1;
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        if (d[(y * cw + x) * 4 + 3] > 28) {
          rowCount[y]++;
          colCount[x]++;
          if (x < rawMinX) rawMinX = x;
          if (x > rawMaxX) rawMaxX = x;
          if (y < rawMinY) rawMinY = y;
          if (y > rawMaxY) rawMaxY = y;
        }
      }
    }
    const coreMinPx = Math.max(2, Math.floor(Math.min(cw, ch) * 0.008));
    let minX = cw;
    let minY = ch;
    let maxX = -1;
    let maxY = -1;
    for (let y = 0; y < ch; y++) {
      if (rowCount[y] >= coreMinPx) {
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
    for (let x = 0; x < cw; x++) {
      if (colCount[x] >= coreMinPx) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
    if (maxX <= minX || maxY <= minY) {
      minX = rawMinX;
      minY = rawMinY;
      maxX = rawMaxX;
      maxY = rawMaxY;
    }
    if (maxX > minX && maxY > minY) {
      const tw = maxX - minX + 1;
      const th = maxY - minY + 1;
      const [trimmed, tCtx] = makeCanvas(tw, th);
      tCtx.drawImage(c, minX, minY, tw, th, 0, 0, tw, th);
      return trimmed;
    }
  }

  return c;
}

export function setSpriteConfigEntry(key: SpriteKey, entry: SpriteConfigEntry | null, skipPersist = false): void {
  if (!entry) {
    delete SPRITE_CONFIG[key];
    customCache.delete(key);
    if (!skipPersist) persistSpriteConfig();
    notifySpritesLoaded();
    return;
  }
  SPRITE_CONFIG[key] = entry;
  customCache.delete(key);
  if (!skipPersist) persistSpriteConfig();
  void preloadSpriteEntry(key, entry);
}

export function clearAllCustomSprites(): void {
  for (const k of ALL_SPRITE_KEYS) {
    delete SPRITE_CONFIG[k];
  }
  customCache.clear();
  persistSpriteConfig();
  notifySpritesLoaded();
}

export function applyReferencePreset(): void {
  for (const k of ALL_SPRITE_KEYS) {
    delete SPRITE_CONFIG[k];
  }
  customCache.clear();
  for (const [k, entry] of Object.entries(REFERENCE_SHEET_PRESET)) {
    if (entry) {
      SPRITE_CONFIG[k as SpriteKey] = { ...entry };
      void preloadSpriteEntry(k as SpriteKey, entry);
    }
  }
  persistSpriteConfig();
  notifySpritesLoaded();
}

const inFlightLoads = new Set<string>();

export async function preloadSpriteEntry(key: SpriteKey, entry: SpriteConfigEntry): Promise<void> {
  if (!entry.src) return;
  const resolvedSrc = entry.src.startsWith('/assets/') ? `.${entry.src}` : entry.src;
  const sig = `${key}:${resolvedSrc}:${entry.sx ?? ''}:${entry.sy ?? ''}:${entry.cols ?? ''}:${entry.rows ?? ''}:${entry.frame ?? ''}:${entry.chromaKey ?? ''}`;
  if (inFlightLoads.has(sig)) return;
  inFlightLoads.add(sig);

  try {
    let img = imageCache.get(resolvedSrc);
    if (!img) {
      img = new Image();
      img.crossOrigin = 'anonymous';
      imageCache.set(resolvedSrc, img);
      await new Promise<void>((resolve) => {
        img!.onload = () => resolve();
        img!.onerror = () => resolve();
        img!.src = resolvedSrc;
      });
    } else if (!img.complete) {
      await new Promise<void>((resolve) => {
        img!.addEventListener('load', () => resolve(), { once: true });
        img!.addEventListener('error', () => resolve(), { once: true });
      });
    }
    if (img.naturalWidth > 0) {
      customCache.set(key, processSpriteCrop(img, entry));
      notifySpritesLoaded();
    }
  } finally {
    inFlightLoads.delete(sig);
  }
}

// Initialize sprite registry on startup (loads saved config, or defaults to REFERENCE_SHEET_PRESET)
function initSpriteRegistry() {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { customized?: boolean; entries?: SpriteConfigMap };
      if (parsed?.customized && parsed.entries) {
        for (const [k, entry] of Object.entries(parsed.entries)) {
          if (entry) {
            SPRITE_CONFIG[k as SpriteKey] = entry;
            void preloadSpriteEntry(k as SpriteKey, entry);
          }
        }
        // Ensure any newly bundled room backgrounds & boss sprite load automatically if not explicitly overridden
        for (const [k, entry] of Object.entries(REFERENCE_SHEET_PRESET)) {
          if ((k.startsWith('bg_') || k === 'final_boss') && entry && !(k in parsed.entries)) {
            SPRITE_CONFIG[k as SpriteKey] = { ...entry };
            void preloadSpriteEntry(k as SpriteKey, entry);
          }
        }
        return;
      }
    }
  } catch {
    // Fallback to reference preset
  }
  for (const [k, entry] of Object.entries(REFERENCE_SHEET_PRESET)) {
    if (entry) {
      SPRITE_CONFIG[k as SpriteKey] = { ...entry };
      void preloadSpriteEntry(k as SpriteKey, entry);
    }
  }
}

initSpriteRegistry();

// ---------- HIGH-DETAIL VECTOR / PAINTERLY PROCEDURAL FALLBACK SPRITES (96x96 / 128x128) ----------
const INK = '#161922';

function drawCurvedHat(ctx: CanvasRenderingContext2D, cx: number, topY: number, tilt: number, fillTop: string, fillBot: string, bandCol: string) {
  ctx.save();
  ctx.beginPath();
  // Pointed curved wizard hat cone
  ctx.moveTo(cx + tilt * 14, topY);
  ctx.quadraticCurveTo(cx + tilt * 6 + 10, topY + 14, cx + 18, topY + 28);
  ctx.quadraticCurveTo(cx, topY + 32, cx - 18, topY + 28);
  ctx.quadraticCurveTo(cx - 10 + tilt * 4, topY + 14, cx + tilt * 14, topY);
  ctx.closePath();

  const grad = ctx.createLinearGradient(cx - 16, topY, cx + 16, topY + 30);
  grad.addColorStop(0, fillTop);
  grad.addColorStop(1, fillBot);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Wide curved brim
  ctx.beginPath();
  ctx.ellipse(cx, topY + 29, 27, 7, tilt * 0.08, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.stroke();

  // Hat band & golden Celtic emblem
  ctx.beginPath();
  ctx.moveTo(cx - 16, topY + 25);
  ctx.quadraticCurveTo(cx, topY + 29, cx + 16, topY + 25);
  ctx.lineWidth = 3;
  ctx.strokeStyle = bandCol;
  ctx.stroke();

  ctx.fillStyle = '#FFF3B0';
  ctx.beginPath();
  ctx.moveTo(cx, topY + 15);
  ctx.lineTo(cx + 4, topY + 20);
  ctx.lineTo(cx, topY + 25);
  ctx.lineTo(cx - 4, topY + 20);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function buildJackIdle(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(96, 108);
  // Purple flowing robe with soft shading
  const robeGrad = ctx.createLinearGradient(28, 52, 68, 96);
  robeGrad.addColorStop(0, '#9B6BB8');
  robeGrad.addColorStop(0.55, '#7B5294');
  robeGrad.addColorStop(1, '#492B5C');

  // Outstretched sleeves
  ctx.fillStyle = robeGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;

  ctx.beginPath();
  ctx.moveTo(32, 56);
  ctx.quadraticCurveTo(14, 58, 12, 70);
  ctx.quadraticCurveTo(22, 74, 34, 70);
  ctx.lineTo(30, 96);
  ctx.quadraticCurveTo(48, 102, 66, 96);
  ctx.lineTo(62, 70);
  ctx.quadraticCurveTo(74, 74, 84, 70);
  ctx.quadraticCurveTo(82, 58, 64, 56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hands + golden magic sparkles
  for (const hx of [12, 84]) {
    ctx.fillStyle = '#F5C4A0';
    ctx.beginPath();
    ctx.arc(hx, 67, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const g = ctx.createRadialGradient(hx, 58, 1, hx, 58, 10);
    g.addColorStop(0, 'rgba(255, 240, 140, 0.95)');
    g.addColorStop(1, 'rgba(244, 196, 78, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(hx, 58, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gold cloak clasp
  ctx.fillStyle = '#F4C44E';
  ctx.beginPath();
  ctx.arc(48, 59, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Face
  ctx.fillStyle = '#F5C4A0';
  ctx.beginPath();
  ctx.ellipse(48, 46, 13, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Rosy cheeks & gentle eyes
  ctx.fillStyle = 'rgba(225, 110, 110, 0.35)';
  ctx.beginPath();
  ctx.arc(40, 49, 2.8, 0, Math.PI * 2);
  ctx.arc(56, 49, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(43, 45, 2.2, 0, Math.PI * 2);
  ctx.arc(53, 45, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(48, 50, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Boots
  ctx.fillStyle = '#523422';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(39, 98, 6, 3.5, 0, 0, Math.PI * 2);
  ctx.ellipse(57, 98, 6, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawCurvedHat(ctx, 48, 8, 0, '#FFE07A', '#C98F22', '#8F5A14');
  return c;
}

function buildJackFly(dir: -1 | 1): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(108, 92);
  ctx.save();
  if (dir === 1) {
    ctx.translate(108, 0);
    ctx.scale(-1, 1);
  }
  // Streaming purple cape flying horizontally left
  const robeGrad = ctx.createLinearGradient(20, 40, 96, 70);
  robeGrad.addColorStop(0, '#9B6BB8');
  robeGrad.addColorStop(1, '#503063');
  ctx.fillStyle = robeGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(28, 48);
  ctx.quadraticCurveTo(60, 42, 94, 52);
  ctx.quadraticCurveTo(84, 62, 92, 68);
  ctx.quadraticCurveTo(56, 68, 28, 62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Trailing magic stardust
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#FFE680' : '#F4C44E';
    ctx.beginPath();
    ctx.arc(88 + i * 4, 58 + (i % 2 === 0 ? -4 : 4), 2.5 - i * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Forward outstretched arm & hand
  ctx.fillStyle = '#F5C4A0';
  ctx.beginPath();
  ctx.arc(16, 54, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Face
  ctx.beginPath();
  ctx.ellipse(32, 42, 12, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(26, 41, 2, 0, Math.PI * 2);
  ctx.arc(34, 41, 2, 0, Math.PI * 2);
  ctx.fill();

  drawCurvedHat(ctx, 34, 8, 1, '#FFE07A', '#C98F22', '#8F5A14');
  ctx.restore();
  return c;
}

function buildJackEats(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(96, 108);
  const base = buildJackIdle();
  ctx.drawImage(base, 0, 0);
  // Wooden spoon & glowing potion orb
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillStyle = '#995E38';
  ctx.beginPath();
  ctx.roundRect(54, 48, 22, 5, 2.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFE066';
  ctx.beginPath();
  ctx.arc(54, 50, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  return c;
}

function buildJackDefeated(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(108, 76);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  // Collapsed cloak
  ctx.fillStyle = '#633D7A';
  ctx.beginPath();
  ctx.ellipse(66, 56, 30, 13, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Crumpled hat
  drawCurvedHat(ctx, 68, 22, 0.8, '#F4C44E', '#B57B1B', '#7A4F12');
  // Skull
  ctx.fillStyle = '#EDE7D8';
  ctx.beginPath();
  ctx.arc(26, 48, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(21, 47, 3, 0, Math.PI * 2);
  ctx.arc(31, 47, 3, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

function buildCauldron(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(96, 92);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  // Ladle
  ctx.fillStyle = '#8F5936';
  ctx.beginPath();
  ctx.roundRect(56, 12, 7, 34, 3);
  ctx.fill();
  ctx.stroke();
  // Iron cauldron body
  const potGrad = ctx.createRadialGradient(42, 48, 6, 48, 56, 36);
  potGrad.addColorStop(0, '#576873');
  potGrad.addColorStop(1, '#232D33');
  ctx.fillStyle = potGrad;
  ctx.beginPath();
  ctx.ellipse(48, 58, 32, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Stubby feet
  ctx.fillStyle = '#1E272C';
  ctx.beginPath();
  ctx.roundRect(26, 76, 10, 10, 4);
  ctx.roundRect(60, 76, 10, 10, 4);
  ctx.fill();
  ctx.stroke();
  // Rim & bubbling gold potion
  ctx.fillStyle = '#43525C';
  ctx.beginPath();
  ctx.ellipse(48, 36, 28, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  const brew = ctx.createRadialGradient(48, 35, 2, 48, 35, 22);
  brew.addColorStop(0, '#FFF8BA');
  brew.addColorStop(0.6, '#F4C44E');
  brew.addColorStop(1, '#C47B1B');
  ctx.fillStyle = brew;
  ctx.beginPath();
  ctx.ellipse(48, 35, 21, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

function buildDoor(open: boolean, isAsgard: boolean): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(128, 144);
  const stoneMain = isAsgard ? '#8F7A52' : '#5E6E78';
  const stoneLight = isAsgard ? '#E8C56E' : '#96A9B5';
  const stoneDark = isAsgard ? '#4A3E28' : '#2E3940';

  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;

  // Stone pillar bases / plinths
  ctx.fillStyle = stoneDark;
  ctx.beginPath();
  ctx.roundRect(6, 128, 30, 12, 3);
  ctx.roundRect(92, 128, 30, 12, 3);
  ctx.fill();
  ctx.stroke();

  // Outer carved stone archway
  const archGrad = ctx.createLinearGradient(12, 10, 116, 132);
  archGrad.addColorStop(0, stoneLight);
  archGrad.addColorStop(0.5, stoneMain);
  archGrad.addColorStop(1, stoneDark);
  ctx.fillStyle = archGrad;
  ctx.beginPath();
  ctx.moveTo(10, 134);
  ctx.lineTo(10, 62);
  ctx.arc(64, 62, 54, Math.PI, 0, false);
  ctx.lineTo(118, 134);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Ashlar stone masonry joints on pillars & radial arch voussoirs
  ctx.strokeStyle = 'rgba(20, 26, 32, 0.72)';
  ctx.lineWidth = 1.6;
  for (const py of [76, 94, 112]) {
    ctx.beginPath();
    ctx.moveTo(10, py);
    ctx.lineTo(32, py);
    ctx.moveTo(96, py);
    ctx.lineTo(118, py);
    ctx.stroke();
  }
  for (let a = Math.PI + 0.32; a < Math.PI * 2 - 0.25; a += 0.36) {
    ctx.beginPath();
    ctx.moveTo(64 + Math.cos(a) * 34, 62 + Math.sin(a) * 34);
    ctx.lineTo(64 + Math.cos(a) * 54, 62 + Math.sin(a) * 54);
    ctx.stroke();
  }

  // Carved Celtic interlace knot medallions on pillars
  ctx.strokeStyle = isAsgard ? '#FFE89E' : '#B7C9D4';
  ctx.lineWidth = 1.4;
  for (const px of [21, 107]) {
    for (const py of [70, 88, 106, 122]) {
      ctx.beginPath();
      ctx.moveTo(px, py - 5);
      ctx.lineTo(px + 4, py);
      ctx.lineTo(px, py + 5);
      ctx.lineTo(px - 4, py);
      ctx.closePath();
      ctx.stroke();
    }
  }

  // Pillar capitals
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.fillStyle = stoneLight;
  ctx.beginPath();
  ctx.roundRect(7, 56, 28, 7, 2);
  ctx.roundRect(93, 56, 28, 7, 2);
  ctx.fill();
  ctx.stroke();

  // Moss patches on stonework
  if (!isAsgard) {
    ctx.fillStyle = '#538C40';
    ctx.beginPath();
    ctx.ellipse(16, 128, 8, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(111, 127, 7, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(38, 18, 8, 3, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Inner portal recess
  ctx.beginPath();
  ctx.moveTo(32, 132);
  ctx.lineTo(32, 64);
  ctx.arc(64, 64, 32, Math.PI, 0, false);
  ctx.lineTo(96, 132);
  ctx.closePath();

  if (!open) {
    const wood = ctx.createLinearGradient(32, 36, 96, 132);
    wood.addColorStop(0, '#966541');
    wood.addColorStop(0.55, '#6E4629');
    wood.addColorStop(1, '#3D2514');
    ctx.fillStyle = wood;
    ctx.fill();
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Vertical wood plank grooves & center seam
    ctx.strokeStyle = 'rgba(22, 14, 8, 0.7)';
    ctx.lineWidth = 1.4;
    for (const gx of [42, 53, 75, 86]) {
      ctx.beginPath();
      ctx.moveTo(gx, 38);
      ctx.lineTo(gx, 132);
      ctx.stroke();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(64, 32);
    ctx.lineTo(64, 132);
    ctx.stroke();

    // Forged iron strap hinges with rivets
    ctx.fillStyle = '#4B5861';
    for (const hy of [68, 108]) {
      ctx.beginPath();
      ctx.roundRect(33, hy, 18, 5, 2);
      ctx.roundRect(77, hy, 18, 5, 2);
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Twin iron ring knockers
    ctx.strokeStyle = '#92A5B0';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(54, 92, 5, 0, Math.PI * 2);
    ctx.arc(74, 92, 5, 0, Math.PI * 2);
    ctx.stroke();

    // Glowing etched Elder runes
    ctx.strokeStyle = isAsgard ? '#FFF4B2' : '#FFE066';
    ctx.lineWidth = 2;
    for (const rx of [47, 81]) {
      ctx.beginPath();
      ctx.moveTo(rx, 48);
      ctx.lineTo(rx, 61);
      ctx.moveTo(rx - 3, 52);
      ctx.lineTo(rx + 3, 56);
      ctx.moveTo(rx, 78);
      ctx.lineTo(rx, 88);
      ctx.stroke();
    }
  } else {
    const swirl = ctx.createRadialGradient(64, 82, 4, 64, 82, 48);
    swirl.addColorStop(0, '#FFF8CC');
    swirl.addColorStop(0.42, isAsgard ? '#FFE066' : '#C982F2');
    swirl.addColorStop(0.78, isAsgard ? '#7B5294' : '#4C2B73');
    swirl.addColorStop(1, '#1E1330');
    ctx.fillStyle = swirl;
    ctx.fill();
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Swirling golden stardust motes inside open portal
    ctx.fillStyle = '#FFF5B8';
    for (const [sx, sy, sr] of [
      [52, 64, 2.2],
      [76, 72, 1.8],
      [56, 98, 2.0],
      [74, 108, 1.6],
    ]) {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Carved keystone & glowing jewel crest
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.fillStyle = stoneLight;
  ctx.beginPath();
  ctx.roundRect(54, 4, 20, 22, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isAsgard ? '#FFE680' : '#D986FF';
  ctx.beginPath();
  ctx.moveTo(64, 7);
  ctx.lineTo(70, 15);
  ctx.lineTo(64, 23);
  ctx.lineTo(58, 15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  return c;
}

function buildGateLocked(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(48, 116);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  const barGrad = ctx.createLinearGradient(12, 0, 36, 0);
  barGrad.addColorStop(0, '#7B8E99');
  barGrad.addColorStop(0.5, '#4A5963');
  barGrad.addColorStop(1, '#2D373D');
  ctx.fillStyle = barGrad;
  for (const bx of [10, 21, 32]) {
    ctx.beginPath();
    ctx.roundRect(bx, 4, 6, 108, 3);
    ctx.fill();
    ctx.stroke();
  }
  for (const by of [24, 58, 92]) {
    ctx.beginPath();
    ctx.roundRect(6, by, 36, 6, 3);
    ctx.fill();
    ctx.stroke();
  }
  // Arcane seal medallion
  const sealGlow = ctx.createRadialGradient(24, 58, 2, 24, 58, 16);
  sealGlow.addColorStop(0, '#FFE680');
  sealGlow.addColorStop(0.5, '#9B6BB8');
  sealGlow.addColorStop(1, 'rgba(123, 82, 148, 0)');
  ctx.fillStyle = sealGlow;
  ctx.beginPath();
  ctx.arc(24, 58, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7B5294';
  ctx.beginPath();
  ctx.arc(24, 58, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  return c;
}

function buildMonster(type: MonsterType): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(96, 96);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;

  if (type === 'ghost') {
    const g = ctx.createRadialGradient(46, 36, 6, 48, 48, 38);
    g.addColorStop(0, '#FFF5C8');
    g.addColorStop(0.4, '#B3EAEE');
    g.addColorStop(1, '#589EA8');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(24, 58);
    ctx.quadraticCurveTo(22, 18, 48, 16);
    ctx.quadraticCurveTo(72, 18, 70, 50);
    ctx.quadraticCurveTo(76, 74, 86, 76);
    ctx.quadraticCurveTo(64, 82, 52, 74);
    ctx.quadraticCurveTo(34, 82, 24, 58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#18242B';
    ctx.beginPath();
    ctx.ellipse(42, 40, 4.5, 6.5, 0, 0, Math.PI * 2);
    ctx.ellipse(56, 40, 4.5, 6.5, 0, 0, Math.PI * 2);
    ctx.ellipse(49, 53, 5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    return c;
  }

  if (type === 'evil_warlock') {
    // Staff
    ctx.fillStyle = '#7D4D30';
    ctx.beginPath();
    ctx.roundRect(72, 16, 6, 72, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath();
    ctx.arc(75, 16, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hooded amber robe
    const rg = ctx.createLinearGradient(20, 14, 68, 86);
    rg.addColorStop(0, '#FFD466');
    rg.addColorStop(1, '#B8781C');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(28, 22);
    ctx.quadraticCurveTo(54, 8, 64, 34);
    ctx.lineTo(70, 84);
    ctx.quadraticCurveTo(44, 88, 18, 82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Shadow face + glowing eyes
    ctx.fillStyle = '#120E18';
    ctx.beginPath();
    ctx.ellipse(46, 36, 13, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath();
    ctx.arc(41, 36, 3, 0, Math.PI * 2);
    ctx.arc(51, 36, 3, 0, Math.PI * 2);
    ctx.fill();
    return c;
  }

  if (type === 'boar_head') {
    const fg = ctx.createRadialGradient(48, 44, 6, 48, 48, 36);
    fg.addColorStop(0, '#9A6D4F');
    fg.addColorStop(1, '#4A3122');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.ellipse(48, 48, 32, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Tusks
    ctx.fillStyle = '#FAF4E6';
    ctx.beginPath();
    ctx.moveTo(26, 62);
    ctx.quadraticCurveTo(12, 54, 18, 38);
    ctx.quadraticCurveTo(24, 52, 30, 56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(70, 62);
    ctx.quadraticCurveTo(84, 54, 78, 38);
    ctx.quadraticCurveTo(72, 52, 66, 56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Snout & eyes
    ctx.fillStyle = '#E8929E';
    ctx.beginPath();
    ctx.ellipse(48, 56, 14, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F4C44E';
    ctx.beginPath();
    ctx.arc(34, 38, 4, 0, Math.PI * 2);
    ctx.arc(62, 38, 4, 0, Math.PI * 2);
    ctx.fill();
    return c;
  }

  if (type === 'astral_eyeball') {
    // Purple astral tendrils
    ctx.fillStyle = '#8B5EB0';
    for (const ty of [34, 48, 62]) {
      ctx.beginPath();
      ctx.moveTo(40, ty);
      ctx.quadraticCurveTo(18, ty - 8, 8, ty + 2);
      ctx.quadraticCurveTo(22, ty + 8, 40, ty + 6);
      ctx.fill();
      ctx.stroke();
    }
    const eg = ctx.createRadialGradient(54, 42, 6, 56, 48, 28);
    eg.addColorStop(0, '#FFFFFF');
    eg.addColorStop(1, '#BED9EB');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(56, 48, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#45A2E8';
    ctx.beginPath();
    ctx.arc(60, 48, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#122233';
    ctx.beginPath();
    ctx.arc(61, 48, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(57, 44, 3, 0, Math.PI * 2);
    ctx.fill();
    return c;
  }

  if (type === 'tribal_mask') {
    ctx.beginPath();
    ctx.ellipse(48, 48, 24, 34, 0, 0, Math.PI * 2);
    const mg = ctx.createLinearGradient(24, 24, 72, 72);
    mg.addColorStop(0, '#D47350');
    mg.addColorStop(0.5, '#C96845');
    mg.addColorStop(0.51, '#F4C44E');
    mg.addColorStop(1, '#BA811C');
    ctx.fillStyle = mg;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1F130F';
    ctx.beginPath();
    ctx.arc(37, 42, 6, 0, Math.PI * 2);
    ctx.arc(59, 42, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath();
    ctx.arc(37, 42, 2.5, 0, Math.PI * 2);
    ctx.arc(59, 42, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#EDE6D6';
    ctx.beginPath();
    ctx.roundRect(35, 62, 26, 10, 4);
    ctx.fill();
    ctx.stroke();
    return c;
  }

  // crimson_beholder
  for (const [ex, ey] of [
    [16, 20],
    [80, 20],
    [16, 76],
    [80, 76],
  ]) {
    ctx.beginPath();
    ctx.moveTo(48, 48);
    ctx.quadraticCurveTo((48 + ex) / 2, ey, ex, ey);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#9E2B36';
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = INK;
    ctx.fillStyle = '#5DF29A';
    ctx.beginPath();
    ctx.arc(ex, ey, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  const bg = ctx.createRadialGradient(44, 42, 5, 48, 48, 28);
  bg.addColorStop(0, '#F06C75');
  bg.addColorStop(1, '#9E2630');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(48, 48, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(48, 48, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2EC765';
  ctx.beginPath();
  ctx.arc(48, 48, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0F2617';
  ctx.beginPath();
  ctx.arc(48, 48, 3.5, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

function buildFinalBoss(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;

  // Sweeping obsidian-crimson wings
  const wg = ctx.createLinearGradient(8, 24, 120, 100);
  wg.addColorStop(0, '#5E2457');
  wg.addColorStop(1, '#261436');
  ctx.fillStyle = wg;
  ctx.beginPath();
  ctx.moveTo(54, 48);
  ctx.quadraticCurveTo(10, 18, 6, 72);
  ctx.quadraticCurveTo(28, 88, 52, 74);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(74, 48);
  ctx.quadraticCurveTo(118, 18, 122, 72);
  ctx.quadraticCurveTo(100, 88, 76, 74);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden curved horns
  ctx.fillStyle = '#E8BA51';
  ctx.beginPath();
  ctx.moveTo(44, 34);
  ctx.quadraticCurveTo(24, 12, 28, 4);
  ctx.quadraticCurveTo(38, 18, 52, 30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(84, 34);
  ctx.quadraticCurveTo(104, 12, 100, 4);
  ctx.quadraticCurveTo(90, 18, 76, 30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Torso armor
  const tg = ctx.createLinearGradient(40, 28, 88, 118);
  tg.addColorStop(0, '#4A3559');
  tg.addColorStop(0.5, '#661E31');
  tg.addColorStop(1, '#22182B');
  ctx.fillStyle = tg;
  ctx.beginPath();
  ctx.roundRect(40, 32, 48, 84, 18);
  ctx.fill();
  ctx.stroke();

  // Visage & glowing crimson eyes
  ctx.fillStyle = '#18111F';
  ctx.beginPath();
  ctx.ellipse(64, 40, 18, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FF3B4E';
  ctx.beginPath();
  ctx.ellipse(56, 40, 4.5, 3, -0.2, 0, Math.PI * 2);
  ctx.ellipse(72, 40, 4.5, 3, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Hellfire hands
  for (const hx of [26, 102]) {
    const fg = ctx.createRadialGradient(hx, 82, 2, hx, 82, 14);
    fg.addColorStop(0, '#FFE066');
    fg.addColorStop(0.5, '#FF4D5A');
    fg.addColorStop(1, 'rgba(255, 77, 90, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(hx, 82, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  return c;
}

function buildWizard(color: WizardColor): HTMLCanvasElement {
  const pal = WIZARD_PALETTES[color];
  const [c, ctx] = makeCanvas(96, 112);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;

  // Flowing wizard cloak
  const rg = ctx.createLinearGradient(26, 54, 70, 106);
  rg.addColorStop(0, pal.light);
  rg.addColorStop(0.55, pal.primary);
  rg.addColorStop(1, pal.dark);
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.moveTo(32, 54);
  ctx.quadraticCurveTo(18, 82, 20, 102);
  ctx.quadraticCurveTo(48, 108, 76, 102);
  ctx.quadraticCurveTo(78, 82, 64, 54);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Face
  ctx.fillStyle = '#F5C4A0';
  ctx.beginPath();
  ctx.ellipse(48, 46, 12, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Beard
  ctx.fillStyle = pal.beard;
  ctx.beginPath();
  ctx.moveTo(36, 48);
  ctx.quadraticCurveTo(48, 78, 60, 48);
  ctx.quadraticCurveTo(48, 54, 36, 48);
  ctx.fill();
  ctx.stroke();

  // Sleeping closed eyes
  ctx.beginPath();
  ctx.arc(43, 45, 2.8, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.arc(53, 45, 2.8, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();

  // Clasped hands
  ctx.fillStyle = '#F5C4A0';
  ctx.beginPath();
  ctx.ellipse(48, 72, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawCurvedHat(ctx, 48, 6, -0.3, pal.light, pal.dark, pal.trim);
  return c;
}

function buildItem(itemId: ItemId): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(80, 80);
  ctx.strokeStyle = '#10131A';
  ctx.lineWidth = 3.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  switch (itemId) {
    case 'candle': {
      // Brass candlestick dish + melted wax drips + luminous flame
      const baseG = ctx.createLinearGradient(20, 56, 60, 68);
      baseG.addColorStop(0, '#FFE484');
      baseG.addColorStop(1, '#9E6814');
      ctx.fillStyle = baseG;
      ctx.beginPath();
      ctx.ellipse(40, 62, 18, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const waxG = ctx.createLinearGradient(30, 30, 50, 58);
      waxG.addColorStop(0, '#FFFDF5');
      waxG.addColorStop(0.55, '#F2E4C6');
      waxG.addColorStop(1, '#B89E74');
      ctx.fillStyle = waxG;
      ctx.beginPath();
      ctx.roundRect(30, 30, 20, 30, 4);
      ctx.fill();
      ctx.stroke();

      // Melted wax drip
      ctx.fillStyle = '#FFFDF5';
      ctx.beginPath();
      ctx.ellipse(36, 36, 3, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Luminous flame halo
      const fg = ctx.createRadialGradient(40, 18, 2, 40, 18, 20);
      fg.addColorStop(0, '#FFFCE0');
      fg.addColorStop(0.45, 'rgba(255, 174, 62, 0.75)');
      fg.addColorStop(1, 'rgba(255, 140, 59, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(40, 18, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FF9C38';
      ctx.beginPath();
      ctx.moveTo(40, 6);
      ctx.quadraticCurveTo(50, 20, 40, 28);
      ctx.quadraticCurveTo(30, 20, 40, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFF9C4';
      ctx.beginPath();
      ctx.ellipse(40, 20, 3.2, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'sword': {
      const bg = ctx.createLinearGradient(20, 58, 64, 14);
      bg.addColorStop(0, '#4A90D9');
      bg.addColorStop(0.5, '#9CE4FF');
      bg.addColorStop(1, '#FFFFFF');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(64, 12);
      ctx.lineTo(56, 28);
      ctx.lineTo(32, 52);
      ctx.lineTo(24, 44);
      ctx.lineTo(48, 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F4C44E';
      ctx.beginPath();
      ctx.roundRect(17, 40, 23, 7, 3.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7D4D30';
      ctx.beginPath();
      ctx.roundRect(12, 50, 14, 14, 4);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'axe': {
      ctx.fillStyle = '#8A5534';
      ctx.beginPath();
      ctx.roundRect(38, 12, 8, 56, 4);
      ctx.fill();
      ctx.stroke();
      const ag = ctx.createLinearGradient(12, 16, 44, 42);
      ag.addColorStop(0, '#FFFFFF');
      ag.addColorStop(0.55, '#AEC2CF');
      ag.addColorStop(1, '#586A75');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(41, 18);
      ctx.quadraticCurveTo(12, 8, 12, 30);
      ctx.quadraticCurveTo(12, 50, 41, 40);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Gleaming edge highlight
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(16, 18);
      ctx.quadraticCurveTo(14, 30, 17, 41);
      ctx.stroke();
      break;
    }
    case 'bow': {
      ctx.beginPath();
      ctx.moveTo(28, 12);
      ctx.quadraticCurveTo(60, 40, 28, 68);
      ctx.lineWidth = 9;
      ctx.strokeStyle = '#10131A';
      ctx.stroke();
      ctx.lineWidth = 5.5;
      ctx.strokeStyle = '#A86E42';
      ctx.stroke();

      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#F2ECE1';
      ctx.beginPath();
      ctx.moveTo(28, 12);
      ctx.lineTo(28, 68);
      ctx.stroke();

      // Golden tipped arrow
      ctx.strokeStyle = '#10131A';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(16, 40);
      ctx.lineTo(62, 40);
      ctx.stroke();
      ctx.strokeStyle = '#FFE066';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      break;
    }
    case 'mirror': {
      ctx.fillStyle = '#D99E26';
      ctx.beginPath();
      ctx.roundRect(36, 50, 8, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(40, 32, 20, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const mg = ctx.createLinearGradient(24, 14, 56, 50);
      mg.addColorStop(0, '#FFFFFF');
      mg.addColorStop(0.45, '#A9EDFF');
      mg.addColorStop(1, '#4C9BB8');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(40, 32, 14, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Diagonal glass shine
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(31, 24);
      ctx.lineTo(44, 17);
      ctx.stroke();
      break;
    }
    case 'laser_sword': {
      const lg = ctx.createRadialGradient(48, 30, 4, 48, 30, 32);
      lg.addColorStop(0, 'rgba(93, 242, 154, 0.72)');
      lg.addColorStop(1, 'rgba(93, 242, 154, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(48, 30, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#10131A';
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(28, 52);
      ctx.lineTo(64, 16);
      ctx.stroke();
      ctx.strokeStyle = '#5DF29A';
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.strokeStyle = '#10131A';
      ctx.lineWidth = 3;
      ctx.fillStyle = '#596C78';
      ctx.beginPath();
      ctx.roundRect(14, 48, 16, 16, 4);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'golden_lyre': {
      const ly = ctx.createLinearGradient(18, 12, 62, 68);
      ly.addColorStop(0, '#FFF2A6');
      ly.addColorStop(0.5, '#F4C44E');
      ly.addColorStop(1, '#A6721A');
      ctx.fillStyle = ly;
      ctx.beginPath();
      ctx.moveTo(22, 16);
      ctx.quadraticCurveTo(14, 48, 40, 62);
      ctx.quadraticCurveTo(66, 48, 58, 16);
      ctx.lineTo(50, 16);
      ctx.quadraticCurveTo(56, 42, 40, 52);
      ctx.quadraticCurveTo(24, 42, 30, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(26, 60, 28, 8, 3);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#FFF8CC';
      ctx.lineWidth = 1.8;
      for (const sx of [33, 38, 42, 47]) {
        ctx.beginPath();
        ctx.moveTo(sx, 20);
        ctx.lineTo(sx, 50);
        ctx.stroke();
      }
      break;
    }
    case 'shooting_star': {
      const sg = ctx.createRadialGradient(40, 40, 5, 40, 40, 32);
      sg.addColorStop(0, '#FFFCE0');
      sg.addColorStop(0.6, '#F4C44E');
      sg.addColorStop(1, 'rgba(244, 196, 78, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(40, 40, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 22 : 10;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const x = 40 + Math.cos(a) * r;
        const y = 40 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    default: {
      const col = ITEM_META[itemId].color;
      const g = ctx.createRadialGradient(40, 40, 4, 40, 40, 26);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.55, col);
      g.addColorStop(1, '#263038');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(40, 40, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
  }
  return c;
}

function buildPlatformPreview(style: 'moss' | 'stone'): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(72, 48);
  if (style === 'moss') {
    const g = ctx.createLinearGradient(0, 14, 0, 44);
    g.addColorStop(0, '#5C3D2B');
    g.addColorStop(1, '#2B1B13');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(6, 12, 60, 30, 10);
    ctx.fill();
    ctx.fillStyle = '#62B34B';
    ctx.beginPath();
    ctx.roundRect(6, 10, 60, 10, 6);
    ctx.fill();
  } else {
    const g = ctx.createLinearGradient(0, 10, 0, 44);
    g.addColorStop(0, '#72848F');
    g.addColorStop(1, '#313C42');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(6, 12, 60, 28, 6);
    ctx.fill();
  }
  return c;
}

function buildBgPreview(isAsgard: boolean): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(96, 54);
  const g = ctx.createLinearGradient(0, 0, 0, 54);
  if (isAsgard) {
    g.addColorStop(0, '#1D1836');
    g.addColorStop(1, '#63438A');
  } else {
    g.addColorStop(0, '#1E292F');
    g.addColorStop(1, '#4C6570');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 96, 54);
  return c;
}

function getProceduralSprite(key: SpriteKey): HTMLCanvasElement {
  const cached = proceduralCache.get(key);
  if (cached) return cached;

  let canvas: HTMLCanvasElement;
  if (key === 'jack_idle') canvas = buildJackIdle();
  else if (key === 'jack_fly_left') canvas = buildJackFly(-1);
  else if (key === 'jack_fly_right') canvas = buildJackFly(1);
  else if (key === 'jack_eats') canvas = buildJackEats();
  else if (key === 'jack_defeated') canvas = buildJackDefeated();
  else if (key === 'cauldron') canvas = buildCauldron();
  else if (key === 'door_closed') canvas = buildDoor(false, false);
  else if (key === 'door_open') canvas = buildDoor(true, false);
  else if (key === 'asgard_door_closed') canvas = buildDoor(false, true);
  else if (key === 'asgard_door_open') canvas = buildDoor(true, true);
  else if (key === 'gate_locked') canvas = buildGateLocked();
  else if (key === 'final_boss') canvas = buildFinalBoss();
  else if (key === 'platform_moss') canvas = buildPlatformPreview('moss');
  else if (key === 'platform_stone') canvas = buildPlatformPreview('stone');
  else if (key === 'room_bg' || key.startsWith('bg_')) canvas = buildBgPreview(false);
  else if (key === 'asgard_bg') canvas = buildBgPreview(true);
  else if (key.startsWith('wizard_')) {
    canvas = buildWizard(key.replace('wizard_', '') as WizardColor);
  } else if (
    key === 'ghost' ||
    key === 'evil_warlock' ||
    key === 'boar_head' ||
    key === 'astral_eyeball' ||
    key === 'tribal_mask' ||
    key === 'crimson_beholder'
  ) {
    canvas = buildMonster(key);
  } else {
    canvas = buildItem(key as ItemId);
  }

  proceduralCache.set(key, canvas);
  return canvas;
}

export function getCustomSpriteIfLoaded(key: SpriteKey): HTMLCanvasElement | null {
  const custom = customCache.get(key);
  if (custom) return custom;
  const entry = SPRITE_CONFIG[key];
  if (entry?.src) {
    void preloadSpriteEntry(key, entry);
  }
  return null;
}

export function getSpriteDrawable(key: SpriteKey): HTMLCanvasElement {
  const custom = customCache.get(key);
  if (custom) return custom;
  const entry = SPRITE_CONFIG[key];
  if (entry?.src) {
    void preloadSpriteEntry(key, entry);
  }
  return getProceduralSprite(key);
}

if (typeof window !== 'undefined') {
  (window as unknown as { SPRITE_CONFIG: SpriteConfigMap }).SPRITE_CONFIG = SPRITE_CONFIG;
}
