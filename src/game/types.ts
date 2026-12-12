export type JackState = 'IDLE' | 'FLY_LEFT' | 'FLY_RIGHT' | 'EATS' | 'DEFEATED';

export type MonsterType =
  | 'ghost'
  | 'evil_warlock'
  | 'boar_head'
  | 'astral_eyeball'
  | 'tribal_mask'
  | 'crimson_beholder';

export type WeaponId =
  | 'candle'
  | 'sword'
  | 'axe'
  | 'bow'
  | 'mirror'
  | 'laser_sword';

export type ArtifactId =
  | 'spellbook'
  | 'ruby_heart'
  | 'celtic_key'
  | 'mana_potion'
  | 'royal_crown'
  | 'gold_pouch'
  | 'ancient_scroll'
  | 'golden_lyre';

export type ItemId = WeaponId | ArtifactId | 'shooting_star';

export type WizardColor =
  | 'turquoise'
  | 'emerald'
  | 'purple'
  | 'gold'
  | 'white'
  | 'red'
  | 'blue'
  | 'silver';

export type RoomBgKey =
  | 'room_bg'
  | 'bg_towers_roof'
  | 'bg_colonnade'
  | 'bg_forest_stones'
  | 'bg_courtyard_stream'
  | 'bg_fortress_terrace'
  | 'bg_aqueduct_castle'
  | 'bg_forest_stream'
  | 'bg_arch_bridge';

export type SpriteKey =
  | 'jack_idle'
  | 'jack_fly_left'
  | 'jack_fly_right'
  | 'jack_eats'
  | 'jack_defeated'
  | 'cauldron'
  | 'door_closed'
  | 'door_open'
  | 'asgard_door_closed'
  | 'asgard_door_open'
  | 'gate_locked'
  | 'final_boss'
  | RoomBgKey
  | 'asgard_bg'
  | 'platform_moss'
  | 'platform_stone'
  | MonsterType
  | ItemId
  | `wizard_${WizardColor}`;

export interface SpriteConfigEntry {
  src: string;
  sx?: number;
  sy?: number;
  sw?: number;
  sh?: number;
  cols?: number;
  rows?: number;
  frame?: number;
  chromaKey?: boolean;
  interiorChromaKey?: boolean;
  noBorderInset?: boolean;
  excludeRect?: { x: number; y: number; w: number; h: number };
}

export type SpriteConfigMap = Partial<Record<SpriteKey, SpriteConfigEntry | null>>;

export type RoomBiome = 'forest' | 'ruins' | 'crypt' | 'cavern' | 'highlands';

export interface PlatformDef {
  x: number;
  y: number;
  w: number;
  h: number;
  style?: 'moss' | 'stone' | 'earth';
  visual?: 'solid' | 'ledge';
  noDoor?: boolean;
  subtle?: boolean;
}

export interface WaterZoneDef {
  x: number;
  y: number;
  w: number;
  h: number;
  style?: 'stream' | 'pond' | 'moat';
  overlayOnly?: boolean;
}

export interface WaterfallDef {
  x: number;
  y: number;
  w: number;
  h: number;
  strength?: number;
}

export interface DoorDef {
  id: string;
  x: number;
  y: number;
  targetRoomId: number;
  spawnX: number;
  spawnY: number;
  hidden?: boolean;
  label?: string;
}

export interface PrisonerDef {
  id: string;
  wizardColor: WizardColor;
  name: string;
  x: number;
  y: number;
  gateX: number;
  gateY: number;
  gateW: number;
  gateH: number;
  requiredArtifact: ArtifactId;
}

export interface ItemPlacement {
  uid: string;
  itemId: ItemId;
  x: number;
  y: number;
}

export interface MonsterPlacement {
  uid: string;
  type: MonsterType;
  x: number;
  y: number;
  patrolMinX?: number;
  patrolMaxX?: number;
  speed?: number;
}

export interface RoomDef {
  id: number;
  name: string;
  biome: RoomBiome;
  bgKey?: RoomBgKey;
  mapX: number;
  mapY: number;
  platforms: PlatformDef[];
  waterZones?: WaterZoneDef[];
  waterfalls?: WaterfallDef[];
  doors: DoorDef[];
  cauldron?: { x: number; y: number } | null;
  prisoner?: PrisonerDef | null;
  items: ItemPlacement[];
  monsters: MonsterPlacement[];
  isBossRoom?: boolean;
  bossPos?: { x: number; y: number };
  asgardDoorPos?: { x: number; y: number };
  decorations?: Array<{
    kind: 'pine' | 'oak' | 'runestone' | 'mushroom' | 'pillar' | 'vines';
    x: number;
    y: number;
  }>;
}

export interface RuntimeMonster {
  uid: string;
  type: MonsterType;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: -1 | 1;
  patrolMinX: number;
  patrolMaxX: number;
  homeX?: number;
  homeY?: number;
  alert?: boolean;
  lungeTimer?: number;
  lungeCooldown?: number;
  lungeDirX?: number;
  lungeDirY?: number;
  pauseTimer?: number;
  speed: number;
  phase: number;
  alive: boolean;
}

export interface RuntimeItem {
  uid: string;
  itemId: ItemId;
  x: number;
  y: number;
  roomId: number;
  consumed: boolean;
  bobPhase: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  glow?: boolean;
}

export interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  radius: number;
  color: string;
  fromBoss?: boolean;
}

export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export type GamePhase =
  | 'TITLE'
  | 'PLAYING'
  | 'BOSS_DEFEAT_CUTSCENE'
  | 'ASGARD'
  | 'ASCENSION_CUTSCENE'
  | 'VICTORY'
  | 'DEFEATED';

export interface EnergyBreakdown {
  passiveRate: number;
  contactRate: number;
  waterRate: number;
  bossRate: number;
  cauldronRate: number;
  totalRate: number;
  contactCount: number;
  enemyNearCauldron: boolean;
  inWater: boolean;
}

export interface GameHUDState {
  phase: GamePhase;
  defeatReason: 'energy' | 'drowned' | null;
  energy: number;
  energyBreakdown: EnergyBreakdown;
  jackState: JackState;
  roomId: number;
  totalRooms: number;
  roomName: string;
  heldItem: ItemId | null;
  rescuedWizards: WizardColor[];
  killsByType: Record<MonsterType, number>;
  totalKills: number;
  bossDefeated: boolean;
  asgardUnlocked: boolean;
  visitedRooms: number[];
  musicEnabled: boolean;
  sfxEnabled: boolean;
  showGrid: boolean;
  editorActive: boolean;
  hintMessage: string | null;
}
