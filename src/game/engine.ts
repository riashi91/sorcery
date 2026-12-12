import { soundEngine } from './audio';
import { cloneLevels, LEVELS, TOTAL_ROOMS } from './levels';
import {
  CANVAS_SCALE,
  GAME_HEIGHT,
  GAME_WIDTH,
  ITEM_DRAW_SCALE,
  ITEM_META,
  MONSTER_META,
  WIZARD_PALETTES,
  getCustomSpriteIfLoaded,
  getSpriteDrawable,
} from './sprites';
import {
  DoorDef,
  EnergyBreakdown,
  FloatingText,
  GameHUDState,
  GamePhase,
  ItemId,
  JackState,
  MonsterType,
  Particle,
  PlatformDef,
  Projectile,
  RoomBgKey,
  RoomBiome,
  RoomDef,
  RuntimeItem,
  RuntimeMonster,
  WaterZoneDef,
  WaterfallDef,
  WizardColor,
} from './types';

const ALL_MONSTERS: MonsterType[] = [
  'ghost',
  'evil_warlock',
  'boar_head',
  'astral_eyeball',
  'tribal_mask',
  'crimson_beholder',
];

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

export interface EditorSelection {
  kind: 'platform' | 'cauldron' | 'door' | 'item' | 'monster' | 'prisoner';
  indexOrId: string | number;
}

export class SorceryEngine {
  public levels: RoomDef[] = cloneLevels(LEVELS);
  public phase: GamePhase = 'TITLE';
  public currentRoomId = 0;

  // Jack state
  public jack = {
    x: 92,
    y: 272,
    w: 24,
    h: 28,
    vx: 0,
    vy: 0,
    facing: 1 as -1 | 1,
    state: 'IDLE' as JackState,
    energy: 100,
    heldItem: null as ItemId | null,
    bobTime: 0,
  };

  // Input vector
  public keys = new Set<string>();
  public touchVec = { x: 0, y: 0 };

  // World persistent state
  public visitedRooms = new Set<number>([0]);
  public unlockedGates = new Set<number>();
  public rescuedWizardRooms = new Set<number>();
  public rescuedWizards: WizardColor[] = [];
  public defeatReason: 'energy' | 'drowned' | null = null;
  public energyBreakdown: EnergyBreakdown = {
    passiveRate: -0.18,
    contactRate: 0,
    waterRate: 0,
    bossRate: 0,
    cauldronRate: 0,
    totalRate: -0.18,
    contactCount: 0,
    enemyNearCauldron: false,
    inWater: false,
  };
  public killsByType: Record<MonsterType, number> = {
    ghost: 0,
    evil_warlock: 0,
    boar_head: 0,
    astral_eyeball: 0,
    tribal_mask: 0,
    crimson_beholder: 0,
  };
  public roomMonsters = new Map<number, RuntimeMonster[]>();
  public roomItems = new Map<number, RuntimeItem[]>();

  // Boss & Asgard state
  public bossDefeated = false;
  public boss = { x: 278, y: 94, w: 84, h: 84, vx: 0, vy: 0, attackTimer: 1.4, phase: 0 };
  public asgardUnlocked = false;
  public cutsceneTimer = 0;
  public ascensionOffset = 0;

  // FX & visual state
  public particles: Particle[] = [];
  public projectiles: Projectile[] = [];
  public floatingTexts: FloatingText[] = [];
  public stars: Array<{ x: number; y: number; size: number; twinkle: number }> = [];
  public screenShake = 0;
  public hintMessage: string | null = null;
  public paused = false;
  private spawnGraceTimer = 0;
  private projectileGraceTimer = 0;
  private doorCooldown = 0;
  private hurtSfxTimer = 0;
  private sipSfxTimer = 0;
  private waterImmersionTime = 0;
  private wasInWater = false;
  private waterfallWarnTimer = 0;
  private worldTime = 0;

  // Toggles
  public showGrid = false;
  public editorActive = false;
  public editorTool: 'select' | 'add_platform' | 'move_cauldron' | 'add_monster' | 'add_item' | 'delete' = 'select';
  public editorPlaceMonsterType: MonsterType = 'ghost';
  public editorPlaceItemId: ItemId = 'candle';
  public editorSelection: EditorSelection | null = null;

  private onHudChange: (state: GameHUDState) => void;
  private lastHudEmit = 0;
  private lastHudSig = '';

  constructor(onHudChange: (state: GameHUDState) => void) {
    this.onHudChange = onHudChange;
    for (let i = 0; i < 42; i++) {
      this.stars.push({
        x: (i * 97 + 23) % GAME_WIDTH,
        y: (i * 53 + 11) % 190,
        size: i % 5 === 0 ? 2 : 1,
        twinkle: i * 0.7,
      });
    }
    this.initNewRun(false);
  }

  public initNewRun(startImmediately = true): void {
    this.levels = cloneLevels(LEVELS);
    this.currentRoomId = 0;
    this.jack = {
      x: 82,
      y: 284,
      w: 24,
      h: 28,
      vx: 0,
      vy: 0,
      facing: 1,
      state: 'IDLE',
      energy: 100,
      heldItem: null,
      bobTime: 0,
    };
    this.visitedRooms = new Set<number>([0]);
    this.unlockedGates = new Set<number>();
    this.rescuedWizardRooms = new Set<number>();
    this.rescuedWizards = [];
    this.defeatReason = null;
    this.waterImmersionTime = 0;
    this.wasInWater = false;
    this.waterfallWarnTimer = 0;
    this.doorCooldown = 0;
    this.energyBreakdown = {
      passiveRate: -0.18,
      contactRate: 0,
      waterRate: 0,
      bossRate: 0,
      cauldronRate: 0,
      totalRate: -0.18,
      contactCount: 0,
      enemyNearCauldron: false,
      inWater: false,
    };
    this.killsByType = {
      ghost: 0,
      evil_warlock: 0,
      boar_head: 0,
      astral_eyeball: 0,
      tribal_mask: 0,
      crimson_beholder: 0,
    };
    this.roomMonsters.clear();
    this.roomItems.clear();

    for (const r of this.levels) {
      this.roomMonsters.set(
        r.id,
        r.monsters.map((m, idx) => {
          const meta = MONSTER_META[m.type];
          return {
            uid: m.uid,
            type: m.type,
            x: m.x,
            y: m.y,
            w: meta.w,
            h: meta.h,
            vx: !meta.flying ? (m.speed ?? 44) : 0,
            vy: 0,
            facing: 1,
            patrolMinX: m.patrolMinX ?? 20,
            patrolMaxX: m.patrolMaxX ?? GAME_WIDTH - meta.w - 20,
            homeX: m.x,
            homeY: m.y,
            alert: false,
            lungeTimer: 0,
            lungeCooldown: 0.9 + (idx % 3) * 0.45,
            lungeDirX: 0,
            lungeDirY: 0,
            pauseTimer: 0,
            speed: m.speed ?? 44,
            phase: idx * 1.9,
            alive: true,
          };
        })
      );
      this.roomItems.set(
        r.id,
        r.items.map((it, idx) => ({
          uid: it.uid,
          itemId: it.itemId,
          x: it.x,
          y: it.y,
          roomId: r.id,
          consumed: false,
          bobPhase: idx * 1.4,
        }))
      );
    }

    this.bossDefeated = false;
    this.boss = { x: 278, y: 94, w: 84, h: 84, vx: 0, vy: 0, attackTimer: 1.5, phase: 0 };
    this.projectileGraceTimer = 0;
    this.asgardUnlocked = false;
    this.cutsceneTimer = 0;
    this.ascensionOffset = 0;
    this.particles = [];
    this.projectiles = [];
    this.floatingTexts = [];
    this.screenShake = 0;
    this.hintMessage = null;
    this.phase = startImmediately ? 'PLAYING' : 'TITLE';
    this.emitHud(true);
  }

  public startGame(): void {
    soundEngine.unlock();
    this.initNewRun(true);
    this.addFloatingText(this.jack.x + 12, this.jack.y - 12, 'Уперед, Джеку!', '#F4C44E');
  }

  public getTotalQuestKills(): number {
    return ALL_MONSTERS.reduce((sum, t) => sum + Math.min(1, this.killsByType[t]), 0);
  }

  public isVictoryConditionsMet(): boolean {
    return this.rescuedWizards.length === 8 && this.getTotalQuestKills() >= 6;
  }

  public getHudState(): GameHUDState {
    const room = this.levels[this.currentRoomId];
    return {
      phase: this.phase,
      defeatReason: this.defeatReason,
      energy: this.jack.energy,
      energyBreakdown: { ...this.energyBreakdown },
      jackState: this.jack.state,
      roomId: this.currentRoomId,
      totalRooms: TOTAL_ROOMS,
      roomName: this.phase === 'ASGARD' || this.phase === 'ASCENSION_CUTSCENE' || this.phase === 'VICTORY'
        ? 'Асгард — Світ Чаклунів'
        : room?.name ?? '',
      heldItem: this.jack.heldItem,
      rescuedWizards: [...this.rescuedWizards],
      killsByType: { ...this.killsByType },
      totalKills: this.getTotalQuestKills(),
      bossDefeated: this.bossDefeated,
      asgardUnlocked: this.asgardUnlocked,
      visitedRooms: Array.from(this.visitedRooms),
      musicEnabled: soundEngine.musicEnabled,
      sfxEnabled: soundEngine.sfxEnabled,
      showGrid: this.showGrid,
      editorActive: this.editorActive,
      hintMessage: this.hintMessage,
    };
  }

  public emitHud(force = false): void {
    if (!force && this.worldTime - this.lastHudEmit < 0.16) return;
    const roundedEnergy = Math.round(this.jack.energy);
    const sig = `${this.phase}|${roundedEnergy}|${this.energyBreakdown.totalRate}|${this.currentRoomId}|${this.jack.heldItem ?? ''}|${this.jack.state}|${this.rescuedWizards.length}|${this.getTotalQuestKills()}|${this.bossDefeated}|${this.asgardUnlocked}|${this.hintMessage ?? ''}|${this.showGrid}|${this.editorActive}`;
    if (!force && sig === this.lastHudSig) return;
    this.lastHudEmit = this.worldTime;
    this.lastHudSig = sig;
    this.onHudChange(this.getHudState());
  }

  public addFloatingText(x: number, y: number, text: string, color = '#F4C44E'): void {
    this.floatingTexts.push({ x, y, text, color, life: 1.7, maxLife: 1.7 });
  }

  public spawnBurst(x: number, y: number, color: string, count = 18, speed = 90): void {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const sp = speed * (0.4 + Math.random() * 0.7);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 15,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9,
        size: Math.random() > 0.4 ? 3 : 2,
        color,
        glow: true,
      });
    }
  }

  // Main update loop with clamped dt <= 0.05
  public update(rawDt: number): void {
    const dt = Math.min(rawDt, 0.05);
    this.worldTime += dt;
    this.jack.bobTime += dt;

    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt * 18);
    }

    this.updateParticlesAndText(dt);

    if (this.phase === 'TITLE' || this.phase === 'VICTORY' || this.phase === 'DEFEATED' || this.paused) {
      return;
    }

    if (this.spawnGraceTimer > 0) {
      this.spawnGraceTimer = Math.max(0, this.spawnGraceTimer - dt);
    }
    if (this.projectileGraceTimer > 0) {
      this.projectileGraceTimer = Math.max(0, this.projectileGraceTimer - dt);
    }
    if (this.doorCooldown > 0) {
      this.doorCooldown = Math.max(0, this.doorCooldown - dt);
    }
    if (this.waterfallWarnTimer > 0) {
      this.waterfallWarnTimer = Math.max(0, this.waterfallWarnTimer - dt);
    }

    if (this.phase === 'BOSS_DEFEAT_CUTSCENE') {
      this.cutsceneTimer += dt;
      if (Math.random() < 0.65) {
        this.spawnBurst(
          this.boss.x + this.boss.w / 2 + (Math.random() - 0.5) * 48,
          this.boss.y + this.boss.h / 2 + (Math.random() - 0.5) * 48,
          Math.random() > 0.5 ? '#F4C44E' : '#C274E8',
          4,
          65
        );
      }
      if (this.cutsceneTimer >= 3.0) {
        this.phase = 'PLAYING';
        this.addFloatingText(320, 170, 'Використай Shooting Star біля брами!', '#FFE066');
        this.emitHud(true);
      }
      return;
    }

    if (this.phase === 'ASGARD') {
      this.updateJackMovement(dt, false);
      // Central pedestal at x ~ 308, y ~ 230..280
      const jcx = this.jack.x + this.jack.w / 2;
      const jcy = this.jack.y + this.jack.h / 2;
      if (Math.hypot(jcx - 320, jcy - 252) < 28) {
        this.phase = 'ASCENSION_CUTSCENE';
        this.cutsceneTimer = 0;
        this.ascensionOffset = 0;
        this.jack.x = 308;
        this.jack.y = 242;
        this.jack.vx = 0;
        this.jack.vy = 0;
        this.jack.state = 'IDLE';
        soundEngine.playSfx('ascend');
        this.emitHud(true);
      }
      this.emitHud();
      return;
    }

    if (this.phase === 'ASCENSION_CUTSCENE') {
      this.cutsceneTimer += dt;
      this.ascensionOffset += dt * 46;
      if (Math.random() < 0.7) {
        this.particles.push({
          x: 60 + Math.random() * 520,
          y: 340,
          vx: (Math.random() - 0.5) * 18,
          vy: -70 - Math.random() * 50,
          life: 1.6,
          maxLife: 1.6,
          size: Math.random() > 0.5 ? 3 : 2,
          color: Math.random() > 0.35 ? '#FFE680' : '#D494F5',
          glow: true,
        });
      }
      if (this.cutsceneTimer >= 4.4) {
        this.phase = 'VICTORY';
        this.emitHud(true);
      }
      return;
    }

    if (this.editorActive) {
      // Allow gentle movement in editor without draining energy
      this.updateJackMovement(dt, true);
      this.emitHud();
      return;
    }

    // Standard PLAYING state
    this.updateJackMovement(dt, true);
    this.checkAutoInteractions();
    this.checkWizardTouchRescue();
    this.updateMonsters(dt);
    this.checkWeaponContactSlay();
    this.updateBossAndProjectiles(dt);
    this.updateEnergyAndState(dt);
    this.updateContextHint();
    this.emitHud();
  }

  private checkAutoInteractions(): void {
    const room = this.levels[this.currentRoomId];
    if (!room) return;
    const jcx = this.jack.x + this.jack.w / 2;
    const jcy = this.jack.y + this.jack.h / 2;

    // Auto-unlock prisoner gate when approaching with the matching artifact
    if (room.prisoner && !this.unlockedGates.has(room.id) && this.jack.heldItem === room.prisoner.requiredArtifact) {
      const gcx = room.prisoner.gateX + room.prisoner.gateW / 2;
      const gcy = room.prisoner.gateY + room.prisoner.gateH / 2;
      if (Math.hypot(gcx - jcx, gcy - jcy) < 42) {
        this.unlockedGates.add(room.id);
        this.jack.heldItem = null;
        soundEngine.playSfx('door');
        this.spawnBurst(gcx, gcy, '#FFE066', 24, 95);
        this.addFloatingText(gcx, room.prisoner.gateY - 10, 'Брама відчинена! Підійди до чаклуна!', '#FFE680');
        this.emitHud(true);
      }
    }

    // Auto-unlock Asgard portal if holding Shooting Star right next to it
    if (
      room.isBossRoom &&
      room.asgardDoorPos &&
      this.bossDefeated &&
      !this.asgardUnlocked &&
      this.jack.heldItem === 'shooting_star'
    ) {
      const dAsg = Math.hypot(room.asgardDoorPos.x + 22 - jcx, room.asgardDoorPos.y + 26 - jcy);
      if (dAsg < 36) {
        this.jack.heldItem = null;
        this.asgardUnlocked = true;
        soundEngine.playSfx('asgard_open');
        this.spawnBurst(room.asgardDoorPos.x + 22, room.asgardDoorPos.y + 26, '#FFE066', 32, 120);
        this.addFloatingText(room.asgardDoorPos.x + 22, room.asgardDoorPos.y - 10, 'Портал Асгарду відкрито!', '#FFE066');
        this.emitHud(true);
      }
    }
  }

  public isHoveringInteractiveDoor(canvasX: number, canvasY: number): boolean {
    if (this.phase !== 'PLAYING' || this.editorActive) return false;
    const room = this.levels[this.currentRoomId];
    if (!room) return false;
    if (room.isBossRoom && room.asgardDoorPos && this.bossDefeated) {
      const asg = room.asgardDoorPos;
      if (canvasX >= asg.x - 10 && canvasX <= asg.x + 54 && canvasY >= asg.y - 16 && canvasY <= asg.y + 56) {
        return true;
      }
    }
    for (const d of room.doors) {
      if (canvasX >= d.x - 10 && canvasX <= d.x + 54 && canvasY >= d.y - 16 && canvasY <= d.y + 56) {
        return true;
      }
    }
    return false;
  }

  public handleCanvasClick(canvasX: number, canvasY: number): boolean {
    soundEngine.unlock();
    if (this.editorActive) {
      this.handleEditorClick(canvasX, canvasY);
      return true;
    }
    if (this.phase !== 'PLAYING' || this.paused || this.doorCooldown > 0) return false;

    const room = this.levels[this.currentRoomId];
    if (!room) return false;
    const jcx = this.jack.x + this.jack.w / 2;
    const jcy = this.jack.y + this.jack.h / 2;

    if (room.isBossRoom && room.asgardDoorPos) {
      const asg = room.asgardDoorPos;
      if (canvasX >= asg.x - 10 && canvasX <= asg.x + 54 && canvasY >= asg.y - 16 && canvasY <= asg.y + 56) {
        if (!this.bossDefeated) {
          soundEngine.playSfx('blocked');
          this.addFloatingText(asg.x + 22, asg.y - 10, 'Спочатку подолай Фінального Боса!', '#FF9E66');
          return true;
        }
        const dAsg = Math.hypot(asg.x + 22 - jcx, asg.y + 26 - jcy);
        if (dAsg <= 68 || this.rectsOverlap(this.jack, { x: asg.x, y: asg.y, w: 44, h: 52 }, 14)) {
          if (this.asgardUnlocked) {
            this.enterAsgard();
            return true;
          }
          if (this.jack.heldItem === 'shooting_star') {
            this.jack.heldItem = null;
            this.asgardUnlocked = true;
            soundEngine.playSfx('asgard_open');
            this.spawnBurst(asg.x + 22, asg.y + 26, '#FFE066', 32, 120);
            this.addFloatingText(asg.x + 22, asg.y - 10, 'Портал Асгарду відкрито!', '#FFE066');
            this.emitHud(true);
            return true;
          }
          soundEngine.playSfx('blocked');
          this.addFloatingText(jcx, this.jack.y - 10, 'Потрібен Shooting Star!', '#FF9E66');
          return true;
        }
        this.addFloatingText(asg.x + 22, asg.y - 10, 'Підійди ближче до порталу!', '#F4C44E');
        return true;
      }
    }

    for (const d of room.doors) {
      if (canvasX >= d.x - 10 && canvasX <= d.x + 54 && canvasY >= d.y - 16 && canvasY <= d.y + 56) {
        const dist = Math.hypot(d.x + 22 - jcx, d.y + 26 - jcy);
        if (dist <= 68 || this.rectsOverlap(this.jack, { x: d.x, y: d.y, w: 44, h: 52 }, 14)) {
          this.enterRoom(d.targetRoomId, d.spawnX, d.spawnY, room.id);
          return true;
        }
        this.addFloatingText(d.x + 22, d.y - 10, 'Підійди ближче до дверей!', '#F4C44E');
        return true;
      }
    }

    return false;
  }

  private checkWeaponContactSlay(): void {
    if (!this.jack.heldItem || ITEM_META[this.jack.heldItem].kind !== 'weapon') return;
    const monsters = this.roomMonsters.get(this.currentRoomId) ?? [];
    for (const m of monsters) {
      if (!m.alive) continue;
      if (MONSTER_META[m.type].weapon === this.jack.heldItem && this.rectsOverlap(this.jack, m, 6)) {
        this.slayMonsterWithHeldWeapon(m);
        return;
      }
    }
  }

  private slayMonsterWithHeldWeapon(monster: RuntimeMonster): void {
    monster.alive = false;
    this.jack.heldItem = null;
    const prevKills = this.killsByType[monster.type] ?? 0;
    this.killsByType[monster.type] = prevKills + 1;
    this.spawnGraceTimer = Math.max(this.spawnGraceTimer, 0.35);
    if (prevKills === 0) {
      this.jack.energy = Math.min(100, this.jack.energy + 10);
    }
    soundEngine.playSfx('slay');
    this.spawnBurst(
      monster.x + monster.w / 2,
      monster.y + monster.h / 2,
      MONSTER_META[monster.type].accent,
      26,
      110
    );
    const capped = Math.min(1, this.killsByType[monster.type]);
    this.addFloatingText(
      monster.x + monster.w / 2,
      monster.y - 10,
      prevKills === 0 ? `${MONSTER_META[monster.type].name}: ${capped}/1 (+10%⚡)` : `${MONSTER_META[monster.type].name}: Знищено!`,
      '#78E08F'
    );
    this.emitHud(true);
  }

  private checkWizardTouchRescue(): void {
    const room = this.levels[this.currentRoomId];
    if (!room?.prisoner) return;
    // Wizard cannot be rescued until the gate has been unlocked with the artifact
    if (!this.unlockedGates.has(room.id) || this.rescuedWizardRooms.has(room.id)) return;

    const wizardRect = { x: room.prisoner.x, y: room.prisoner.y, w: 28, h: 34 };
    if (this.rectsOverlap(this.jack, wizardRect, 6)) {
      this.completeWizardRescue(room);
    }
  }

  private completeWizardRescue(room: RoomDef): void {
    if (!room.prisoner || this.rescuedWizardRooms.has(room.id)) return;
    this.rescuedWizardRooms.add(room.id);
    this.rescuedWizards.push(room.prisoner.wizardColor);
    this.jack.energy = Math.min(100, this.jack.energy + 15);
    soundEngine.playSfx('rescue');
    this.spawnBurst(
      room.prisoner.x + 14,
      room.prisoner.y + 16,
      WIZARD_PALETTES[room.prisoner.wizardColor].light,
      30,
      105
    );
    this.addFloatingText(
      room.prisoner.x + 14,
      room.prisoner.y - 12,
      `Звільнено: ${room.prisoner.name} (${this.rescuedWizards.length}/8) +15%⚡`,
      '#FFE680'
    );
    this.emitHud(true);
  }

  private updateParticlesAndText(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 18 * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  private getInputVector(): { x: number; y: number } {
    let ix = this.touchVec.x;
    let iy = this.touchVec.y;
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) ix -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) ix += 1;
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) iy -= 1;
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) iy += 1;
    const len = Math.hypot(ix, iy);
    if (len > 1) {
      ix /= len;
      iy /= len;
    }
    return { x: ix, y: iy };
  }

  private getSolidRects(room: RoomDef): Array<{ x: number; y: number; w: number; h: number }> {
    const solids: Array<{ x: number; y: number; w: number; h: number }> = [...room.platforms];
    if (room.prisoner && !this.unlockedGates.has(room.id)) {
      // Seal both the gate bars and the prisoner alcove interior until unlocked by the artifact
      solids.push({
        x: room.prisoner.gateX,
        y: room.prisoner.gateY,
        w: GAME_WIDTH - room.prisoner.gateX,
        h: room.prisoner.gateH,
      });
    }
    return solids;
  }

  private updateJackMovement(dt: number, collidePlatforms: boolean): void {
    const vec = this.getInputVector();
    const accel = 760;
    const maxSpeed = 165;
    const damping = Math.pow(0.0018, dt);

    if (Math.abs(vec.x) > 0.05) {
      this.jack.vx += vec.x * accel * dt;
      this.jack.facing = vec.x < 0 ? -1 : 1;
    } else {
      this.jack.vx *= damping;
    }

    if (Math.abs(vec.y) > 0.05) {
      this.jack.vy += vec.y * accel * dt;
    } else {
      this.jack.vy *= damping;
    }

    const sp = Math.hypot(this.jack.vx, this.jack.vy);
    if (sp > maxSpeed) {
      this.jack.vx = (this.jack.vx / sp) * maxSpeed;
      this.jack.vy = (this.jack.vy / sp) * maxSpeed;
    }

    const room = this.levels[this.currentRoomId];
    const solids = collidePlatforms && room ? this.getSolidRects(room) : [];
    const activeWaterfall = collidePlatforms && room ? this.getWaterfallUnderJack(room) : null;

    if (activeWaterfall) {
      const pull = activeWaterfall.strength ?? 155;
      // Waterfalls impede horizontal passage and pull Jack downward toward the water below
      this.jack.vx *= Math.pow(0.08, dt);
      if (this.jack.vy < 0) {
        this.jack.vy *= Math.pow(0.28, dt);
      }
      this.jack.vy = Math.min(210, this.jack.vy + pull * 2.65 * dt);

      if (this.waterfallWarnTimer <= 0) {
        this.waterfallWarnTimer = 1.6;
        soundEngine.playSfx('splash');
        this.addFloatingText(this.jack.x + this.jack.w / 2, this.jack.y - 10, 'Водоспад тягне у воду!', '#9FE3EB');
      }
      if (Math.random() < 0.75) {
        this.particles.push({
          x: this.jack.x + Math.random() * this.jack.w,
          y: this.jack.y + 4,
          vx: (Math.random() - 0.5) * 44,
          vy: 35 + Math.random() * 55,
          life: 0.42,
          maxLife: 0.42,
          size: 2.6,
          color: '#CFF5FF',
        });
      }
    }

    // Move X
    this.jack.x += this.jack.vx * dt;
    if (this.jack.x < 4) {
      this.jack.x = 4;
      this.jack.vx = 0;
    }
    if (this.jack.x + this.jack.w > GAME_WIDTH - 4) {
      this.jack.x = GAME_WIDTH - 4 - this.jack.w;
      this.jack.vx = 0;
    }
    for (const s of solids) {
      if (this.rectsOverlap(this.jack, s)) {
        if (this.jack.vx > 0) this.jack.x = s.x - this.jack.w;
        else if (this.jack.vx < 0) this.jack.x = s.x + s.w;
        this.jack.vx = 0;
      }
    }

    // Move Y
    this.jack.y += this.jack.vy * dt;
    if (this.jack.y < 4) {
      this.jack.y = 4;
      this.jack.vy = 0;
    }
    if (this.jack.y + this.jack.h > GAME_HEIGHT - 4) {
      this.jack.y = GAME_HEIGHT - 4 - this.jack.h;
      this.jack.vy = 0;
    }
    for (const s of solids) {
      if (this.rectsOverlap(this.jack, s)) {
        if (this.jack.vy > 0) this.jack.y = s.y - this.jack.h;
        else if (this.jack.vy < 0) this.jack.y = s.y + s.h;
        this.jack.vy = 0;
      }
    }

    // Check water immersion for buoyancy drag & gentle rescue margin
    const activeWater = collidePlatforms && room ? this.getWaterUnderJack(room) : null;
    if (activeWater) {
      this.jack.vx *= Math.pow(0.32, dt);
      if (vec.y >= -0.05) {
        this.jack.vy += 78 * dt;
      }
      if (!this.wasInWater) {
        soundEngine.playSfx('splash');
        this.spawnBurst(this.jack.x + this.jack.w / 2, activeWater.y + 4, '#9FE3EB', 16, 85);
        this.addFloatingText(this.jack.x + this.jack.w / 2, activeWater.y - 12, 'Вода! Злітай вгору!', '#9FE3EB');
      } else if (Math.random() < 0.45) {
        this.particles.push({
          x: this.jack.x + Math.random() * this.jack.w,
          y: this.jack.y + 6,
          vx: (Math.random() - 0.5) * 20,
          vy: -36 - Math.random() * 24,
          life: 0.45,
          maxLife: 0.45,
          size: 2.5,
          color: '#B8F2FF',
        });
      }
    }
    this.wasInWater = Boolean(activeWater);

    // Trail sparkles while flying
    if (Math.abs(this.jack.vx) > 35 && Math.random() < 0.35 && !activeWater && !activeWaterfall) {
      this.particles.push({
        x: this.jack.x + (this.jack.vx > 0 ? 2 : this.jack.w - 2),
        y: this.jack.y + 18 + (Math.random() - 0.5) * 8,
        vx: -this.jack.vx * 0.25,
        vy: (Math.random() - 0.5) * 14,
        life: 0.35,
        maxLife: 0.35,
        size: 2,
        color: '#FFE066',
      });
    }
  }

  private getWaterfallUnderJack(room: RoomDef): WaterfallDef | null {
    for (const wf of room.waterfalls ?? []) {
      if (this.rectsOverlap(this.jack, wf, -3)) {
        return wf;
      }
    }
    return null;
  }

  private getWaterUnderJack(room: RoomDef): WaterZoneDef | null {
    const jcx = this.jack.x + this.jack.w / 2;
    const jBot = this.jack.y + this.jack.h;
    for (const wz of room.waterZones ?? []) {
      if (jcx >= wz.x + 6 && jcx <= wz.x + wz.w - 6 && jBot > wz.y + 7 && this.jack.y < wz.y + wz.h) {
        return wz;
      }
    }
    return null;
  }

  private updateMonsters(dt: number): void {
    const room = this.levels[this.currentRoomId];
    const monsters = this.roomMonsters.get(this.currentRoomId) ?? [];
    const jcx = this.jack.x + this.jack.w / 2;
    const jcy = this.jack.y + this.jack.h / 2;
    const gateLocked = Boolean(room?.prisoner && !this.unlockedGates.has(room.id));
    const smoothLerp = Math.min(1, dt * 6.0);

    for (const m of monsters) {
      if (!m.alive) continue;
      m.phase += dt * 2.4;
      const mcx = m.x + m.w / 2;
      const mcy = m.y + m.h / 2;
      const flying = MONSTER_META[m.type].flying;
      const distToJack = Math.hypot(jcx - mcx, jcy - mcy);
      // Relentless pursuit: every monster hunts Jack immediately upon entering the room
      m.alert = true;

      if (flying) {
        m.lungeCooldown = Math.max(0, (m.lungeCooldown ?? 0) - dt);
        if ((m.lungeTimer ?? 0) > 0) {
          m.lungeTimer = Math.max(0, (m.lungeTimer ?? 0) - dt);
          const lungeSpeed = Math.min(108, m.speed * 1.75);
          const targetVx = (m.lungeDirX ?? 0) * lungeSpeed;
          const targetVy = (m.lungeDirY ?? 0) * lungeSpeed;
          m.vx += (targetVx - m.vx) * Math.min(1, dt * 9);
          m.vy += (targetVy - m.vy) * Math.min(1, dt * 9);
        } else if ((m.lungeCooldown ?? 0) <= 0 && distToJack >= 40 && distToJack <= 178) {
          const d = Math.max(1, distToJack);
          m.lungeDirX = (jcx - mcx) / d;
          m.lungeDirY = (jcy - mcy) / d;
          m.lungeTimer = 0.48;
          m.lungeCooldown = 2.4;
        } else {
          const dx = jcx - mcx;
          const dy = jcy - mcy;
          const dist = Math.max(1, distToJack);
          const chaseSpeed = Math.min(68, m.speed * 1.15);
          const weave = dist > 56 ? 16 : 6;
          const targetVx = (dx / dist) * chaseSpeed + Math.cos(m.phase * 1.2) * weave;
          const targetVy = (dy / dist) * chaseSpeed + Math.sin(m.phase * 1.6) * (weave * 0.75);
          m.vx += (targetVx - m.vx) * smoothLerp;
          m.vy += (targetVy - m.vy) * smoothLerp;
        }

        m.x = Math.max(8, Math.min(GAME_WIDTH - m.w - 8, m.x + m.vx * dt));
        m.y = Math.max(10, Math.min(GAME_HEIGHT - m.h - 10, m.y + m.vy * dt));
        if (gateLocked && room?.prisoner && m.x + m.w > room.prisoner.gateX && m.y + m.h > room.prisoner.gateY - 16) {
          m.x = room.prisoner.gateX - m.w;
          m.vx = -Math.abs(m.vx);
        }
        if (Math.abs(m.vx) > 3) {
          m.facing = m.vx < 0 ? -1 : 1;
        }
      } else {
        // Grounded monsters constantly pursue Jack's X along their platform [patrolMinX, patrolMaxX]
        const dx = jcx - mcx;
        const dirToJack: -1 | 1 = dx < 0 ? -1 : 1;
        const aggroMult = m.type === 'boar_head' ? 1.28 : 1.18;
        const chaseSpeed = m.speed * aggroMult;
        const atLeftEdge = m.x <= m.patrolMinX + 0.5 && dirToJack < 0;
        const atRightEdge = m.x >= m.patrolMaxX - 0.5 && dirToJack > 0;

        if (Math.abs(dx) < 3 || atLeftEdge || atRightEdge) {
          m.vx = 0;
        } else {
          m.vx = dirToJack * chaseSpeed;
        }
        m.facing = dirToJack;
        m.pauseTimer = 0;

        m.x = Math.max(m.patrolMinX, Math.min(m.patrolMaxX, m.x + m.vx * dt));
      }
    }
  }

  private updateBossAndProjectiles(dt: number): void {
    const room = this.levels[this.currentRoomId];
    // Update projectiles with brief post-hit grace so multi-projectile spreads never burst-drain instantly
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;
      if (pr.fromBoss) {
        const jcx = this.jack.x + this.jack.w / 2;
        const jcy = this.jack.y + this.jack.h / 2;
        if (Math.hypot(pr.x - jcx, pr.y - jcy) < pr.radius + 10) {
          if (this.projectileGraceTimer <= 0 && this.spawnGraceTimer <= 0) {
            this.jack.energy = Math.max(0, this.jack.energy - 4);
            this.projectileGraceTimer = 0.55;
            this.screenShake = 3.5;
            soundEngine.playSfx('hurt');
          }
          this.spawnBurst(pr.x, pr.y, '#FF4D5A', 10, 75);
          this.projectiles.splice(i, 1);
          continue;
        }
      }
      if (pr.life <= 0 || pr.x < 0 || pr.x > GAME_WIDTH || pr.y < 0 || pr.y > GAME_HEIGHT) {
        this.projectiles.splice(i, 1);
      }
    }

    if (!room?.isBossRoom || this.bossDefeated) return;

    this.boss.phase += dt * 1.6;
    const jcx = this.jack.x + this.jack.w / 2;
    const jcy = this.jack.y + this.jack.h / 2;
    const bcx = this.boss.x + this.boss.w / 2;
    const bcy = this.boss.y + this.boss.h / 2;
    const dx = jcx - bcx;
    const dy = jcy - bcy;
    const dist = Math.max(1, Math.hypot(dx, dy));

    this.boss.x += (dx / dist) * 42 * dt;
    this.boss.y += (dy / dist) * 38 * dt + Math.sin(this.boss.phase * 2) * 14 * dt;

    this.boss.attackTimer -= dt;
    if (this.boss.attackTimer <= 0) {
      this.boss.attackTimer = 1.85;
      soundEngine.playSfx('boss_attack');
      for (const spread of [-0.22, 0, 0.22]) {
        const angle = Math.atan2(dy, dx) + spread;
        this.projectiles.push({
          x: bcx,
          y: bcy,
          vx: Math.cos(angle) * 135,
          vy: Math.sin(angle) * 135,
          life: 2.6,
          radius: 5,
          color: '#FF3B4E',
          fromBoss: true,
        });
      }
    }
  }

  private updateEnergyAndState(dt: number): void {
    const room = this.levels[this.currentRoomId];
    const monsters = (this.roomMonsters.get(this.currentRoomId) ?? []).filter((m) => m.alive);

    let contactCount = 0;
    if (this.spawnGraceTimer <= 0) {
      for (const m of monsters) {
        if (this.rectsOverlap(this.jack, m, -3)) {
          contactCount++;
        }
      }
    }

    const bossContact =
      this.spawnGraceTimer <= 0 &&
      room?.isBossRoom &&
      !this.bossDefeated &&
      this.rectsOverlap(this.jack, this.boss, -8);

    // Check cauldron recharge conditions
    let nearCauldron = false;
    let enemyNearCauldron = false;
    if (room?.cauldron) {
      const ccx = room.cauldron.x + 16;
      const ccy = room.cauldron.y + 15;
      const jcx = this.jack.x + this.jack.w / 2;
      const jcy = this.jack.y + this.jack.h / 2;
      nearCauldron = Math.hypot(jcx - ccx, jcy - ccy) <= 58;

      for (const m of monsters) {
        const mcx = m.x + m.w / 2;
        const mcy = m.y + m.h / 2;
        if (Math.hypot(mcx - ccx, mcy - ccy) <= 72) {
          enemyNearCauldron = true;
          break;
        }
      }
    }

    const activeWater = this.getWaterUnderJack(room);
    const inWater = Boolean(activeWater);
    if (inWater && activeWater) {
      this.waterImmersionTime += dt;
    } else {
      this.waterImmersionTime = Math.max(0, this.waterImmersionTime - dt * 3);
    }

    const submergedDeep = Boolean(
      activeWater && (this.jack.y + this.jack.h >= activeWater.y + 30 || this.waterImmersionTime >= 2.2)
    );

    if (nearCauldron && !enemyNearCauldron && contactCount === 0 && !bossContact && !inWater) {
      const ratePerSec = 5;
      this.energyBreakdown = {
        passiveRate: 0,
        contactRate: 0,
        waterRate: 0,
        bossRate: 0,
        cauldronRate: 5,
        totalRate: ratePerSec,
        contactCount: 0,
        enemyNearCauldron: false,
        inWater: false,
      };
      this.jack.energy = Math.min(100, this.jack.energy + ratePerSec * dt);
      this.jack.state = 'EATS';
      this.sipSfxTimer -= dt;
      if (this.sipSfxTimer <= 0 && this.jack.energy < 99.5) {
        this.sipSfxTimer = 0.85;
        soundEngine.playSfx('sip');
      }
    } else {
      const passiveRate = -0.18;
      const contactRate = contactCount === 0 ? 0 : contactCount === 1 ? -1.5 : -1.5 * 2;
      const waterRate = inWater ? -18 : 0;
      const bossRoomDrain =
        room?.isBossRoom && !this.bossDefeated && !this.isVictoryConditionsMet() ? -1.2 : 0;
      const bossRate = bossRoomDrain + (bossContact ? -8 : 0);
      const ratePerSec = Math.round((passiveRate + contactRate + waterRate + bossRate) * 100) / 100;

      this.energyBreakdown = {
        passiveRate,
        contactRate,
        waterRate,
        bossRate,
        cauldronRate: 0,
        totalRate: ratePerSec,
        contactCount,
        enemyNearCauldron: nearCauldron && enemyNearCauldron,
        inWater,
      };

      this.jack.energy = Math.max(0, this.jack.energy + ratePerSec * dt);

      if (contactCount > 0 || bossContact) {
        this.hurtSfxTimer -= dt;
        if (this.hurtSfxTimer <= 0) {
          this.hurtSfxTimer = 0.55;
          soundEngine.playSfx('hurt');
          this.screenShake = Math.max(this.screenShake, bossContact ? 4 : 2);
        }
      }

      if (Math.abs(this.jack.vx) > 22) {
        this.jack.state = this.jack.vx < 0 ? 'FLY_LEFT' : 'FLY_RIGHT';
      } else {
        this.jack.state = 'IDLE';
      }
    }

    if (submergedDeep || this.jack.energy <= 0) {
      this.jack.energy = 0;
      this.defeatReason = inWater || submergedDeep ? 'drowned' : 'energy';
      this.jack.state = 'DEFEATED';
      this.phase = 'DEFEATED';
      if (this.defeatReason === 'drowned' && activeWater) {
        soundEngine.playSfx('splash');
        this.spawnBurst(this.jack.x + this.jack.w / 2, activeWater.y + 6, '#9FE3EB', 28, 115);
      }
      soundEngine.playSfx('defeat');
      this.emitHud(true);
    }
  }

  private getItemDrawScale(itemId: ItemId): number {
    return ITEM_DRAW_SCALE[itemId] ?? 1;
  }

  private getItemInteractRect(it: RuntimeItem): { x: number; y: number; w: number; h: number; cx: number; cy: number } {
    const scale = this.getItemDrawScale(it.itemId);
    const size = Math.round(32 * scale);
    const cx = it.x + 12;
    const bottomY = it.y + 24;
    return {
      x: cx - size / 2,
      y: bottomY - size - 1,
      w: size,
      h: size,
      cx,
      cy: bottomY - size / 2 - 1,
    };
  }

  private findClosestPickup(roomId: number): RuntimeItem | null {
    const items = this.roomItems.get(roomId) ?? [];
    const jcx = this.jack.x + this.jack.w / 2;
    const jcy = this.jack.y + this.jack.h / 2;
    let best: RuntimeItem | null = null;
    let bestD = Infinity;
    for (const it of items) {
      if (it.consumed) continue;
      const box = this.getItemInteractRect(it);
      const d = Math.hypot(box.cx - jcx, box.cy - jcy);
      if ((this.rectsOverlap(this.jack, box, 12) || d < 38) && d < bestD) {
        bestD = d;
        best = it;
      }
    }
    return best;
  }

  private findClosestDoor(room: RoomDef, maxDist = 44): DoorDef | null {
    const jcx = this.jack.x + this.jack.w / 2;
    const jcy = this.jack.y + this.jack.h / 2;
    let best: DoorDef | null = null;
    let bestD = maxDist;
    for (const d of room.doors) {
      const dist = Math.hypot(d.x + 22 - jcx, d.y + 26 - jcy);
      if (dist < bestD) {
        bestD = dist;
        best = d;
      }
    }
    return best;
  }

  private updateContextHint(): void {
    const room = this.levels[this.currentRoomId];
    if (!room) return;
    const jcx = this.jack.x + this.jack.w / 2;
    const jcy = this.jack.y + this.jack.h / 2;

    if (room.isBossRoom && room.asgardDoorPos && this.bossDefeated) {
      const dAsg = Math.hypot(room.asgardDoorPos.x + 22 - jcx, room.asgardDoorPos.y + 26 - jcy);
      if (dAsg < 58) {
        if (this.asgardUnlocked) {
          this.hintMessage = '[SPACE / КЛІК] Увійти в портал Асгарду!';
        } else if (this.jack.heldItem === 'shooting_star') {
          this.hintMessage = '[SPACE / КЛІК] Активувати Shooting Star — відкрити Асгард';
        } else {
          this.hintMessage = 'Потрібен Shooting Star для порталу в Асгард';
        }
        return;
      }
    }

    if (room.prisoner && !this.unlockedGates.has(room.id)) {
      const gcx = room.prisoner.gateX + room.prisoner.gateW / 2;
      const gcy = room.prisoner.gateY + room.prisoner.gateH / 2;
      if (Math.hypot(gcx - jcx, gcy - jcy) < 52) {
        const reqName = ITEM_META[room.prisoner.requiredArtifact].name;
        if (this.jack.heldItem === room.prisoner.requiredArtifact) {
          this.hintMessage = `[SPACE / ДІЯ] Відчинити браму (${reqName})`;
        } else {
          this.hintMessage = `Брама замкнена (${room.prisoner.name}). Потрібен: ${reqName}`;
        }
        return;
      }
    }

    if (room.prisoner && this.unlockedGates.has(room.id) && !this.rescuedWizardRooms.has(room.id)) {
      const wcx = room.prisoner.x + 14;
      const wcy = room.prisoner.y + 17;
      if (Math.hypot(wcx - jcx, wcy - jcy) < 68) {
        this.hintMessage = `Брама відкрита! Підійди до ${room.prisoner.name}, щоб звільнити`;
        return;
      }
    }

    const pickup = this.findClosestPickup(room.id);
    if (pickup) {
      const name = ITEM_META[pickup.itemId].name;
      this.hintMessage = this.jack.heldItem
        ? `[SPACE / ДІЯ] Замінити на: ${name}`
        : `[SPACE / ДІЯ] Підібрати: ${name}`;
      return;
    }

    const door = this.findClosestDoor(room, 60);
    if (door) {
      this.hintMessage = `Двері → ${door.label ?? `Кімната ${door.targetRoomId + 1}`} ([SPACE / КЛІК] увійти)`;
      return;
    }

    if (room.cauldron) {
      const dCaul = Math.hypot(room.cauldron.x + 16 - jcx, room.cauldron.y + 15 - jcy);
      if (dCaul <= 58) {
        this.hintMessage =
          this.jack.state === 'EATS'
            ? 'Казан швидко відновлює енергію (+5%/с)'
            : 'Ворог занадто близько біля казана!';
        return;
      }
    }

    this.hintMessage = null;
  }

  public triggerAction(): void {
    soundEngine.unlock();
    if (this.phase !== 'PLAYING' || this.editorActive) return;

    const room = this.levels[this.currentRoomId];
    if (!room) return;
    const jcx = this.jack.x + this.jack.w / 2;
    const jcy = this.jack.y + this.jack.h / 2;

    // 1. Asgard Door in defeated Boss room
    if (room.isBossRoom && room.asgardDoorPos && this.bossDefeated) {
      const dAsg = Math.hypot(room.asgardDoorPos.x + 22 - jcx, room.asgardDoorPos.y + 26 - jcy);
      if (dAsg < 58) {
        if (this.asgardUnlocked) {
          this.enterAsgard();
          return;
        }
        if (this.jack.heldItem === 'shooting_star') {
          this.jack.heldItem = null;
          this.asgardUnlocked = true;
          soundEngine.playSfx('asgard_open');
          this.spawnBurst(room.asgardDoorPos.x + 22, room.asgardDoorPos.y + 26, '#FFE066', 32, 120);
          this.addFloatingText(room.asgardDoorPos.x + 22, room.asgardDoorPos.y - 10, 'Портал Асгарду відкрито!', '#FFE066');
          this.emitHud(true);
          return;
        }
        soundEngine.playSfx('blocked');
        this.addFloatingText(jcx, this.jack.y - 10, 'Потрібен Shooting Star!', '#FF9E66');
        return;
      }
    }

    // 2A. Prisoner Gate Unlock (artifact opens gate & disappears; wizard is freed on touch afterwards)
    if (room.prisoner && !this.unlockedGates.has(room.id)) {
      const gcx = room.prisoner.gateX + room.prisoner.gateW / 2;
      const gcy = room.prisoner.gateY + room.prisoner.gateH / 2;
      if (Math.hypot(gcx - jcx, gcy - jcy) < 54) {
        if (this.jack.heldItem === room.prisoner.requiredArtifact) {
          this.unlockedGates.add(room.id);
          this.jack.heldItem = null; // Artifact consumed upon unlocking gate!
          soundEngine.playSfx('door');
          this.spawnBurst(gcx, gcy, '#FFE066', 24, 95);
          this.addFloatingText(gcx, room.prisoner.gateY - 10, 'Брама відчинена! Підійди до чаклуна!', '#FFE680');
          this.emitHud(true);
        } else {
          soundEngine.playSfx('blocked');
          const req = ITEM_META[room.prisoner.requiredArtifact].name;
          this.addFloatingText(gcx, room.prisoner.gateY - 10, `Потрібно: ${req}`, '#E5AD45');
        }
        return;
      }
    }

    // 2B. Rescue unlocked wizard if standing close and pressing Action
    if (room.prisoner && this.unlockedGates.has(room.id) && !this.rescuedWizardRooms.has(room.id)) {
      const wcx = room.prisoner.x + 14;
      const wcy = room.prisoner.y + 17;
      if (Math.hypot(wcx - jcx, wcy - jcy) < 42) {
        this.completeWizardRescue(room);
        return;
      }
    }

    // 3. Weapon vs Monster (active from the very start — no wizard-gate restriction!)
    const monsters = (this.roomMonsters.get(room.id) ?? []).filter((m) => m.alive);
    let closestMonster: RuntimeMonster | null = null;
    let closestMonDist = Infinity;
    for (const m of monsters) {
      const reach = Math.max(m.w, m.h) / 2 + 42;
      const d = Math.hypot(m.x + m.w / 2 - jcx, m.y + m.h / 2 - jcy);
      if (d < reach && d < closestMonDist) {
        closestMonDist = d;
        closestMonster = m;
      }
    }

    if (closestMonster && this.jack.heldItem && ITEM_META[this.jack.heldItem].kind === 'weapon') {
      const reqWeapon = MONSTER_META[closestMonster.type].weapon;
      if (this.jack.heldItem === reqWeapon) {
        this.slayMonsterWithHeldWeapon(closestMonster);
        return;
      } else {
        soundEngine.playSfx('blocked');
        this.addFloatingText(
          closestMonster.x + closestMonster.w / 2,
          closestMonster.y - 10,
          `Потрібно: ${MONSTER_META[closestMonster.type].weaponName}`,
          '#FF8A65'
        );
        return;
      }
    }

    // 4. Pickup / Swap item on ground
    const pickup = this.findClosestPickup(room.id);
    if (pickup) {
      const prev = this.jack.heldItem;
      this.jack.heldItem = pickup.itemId;
      if (prev) {
        // Swap: put previous item in place of picked up item
        pickup.itemId = prev;
        this.addFloatingText(this.jack.x + 12, this.jack.y - 10, `Взято: ${ITEM_META[this.jack.heldItem].name}`, '#FFE066');
      } else {
        pickup.consumed = true;
        this.addFloatingText(this.jack.x + 12, this.jack.y - 10, `Взято: ${ITEM_META[this.jack.heldItem].name}`, '#FFE066');
      }
      soundEngine.playSfx('pickup');
      this.emitHud(true);
      return;
    }

    // 5. Enter Door to another room on Space/Enter
    const door = this.findClosestDoor(room, 60);
    if (door) {
      this.enterRoom(door.targetRoomId, door.spawnX, door.spawnY, room.id);
      return;
    }

    // 6. Drop currently held item safely onto a dry platform below Jack
    if (this.jack.heldItem) {
      const droppedId = this.jack.heldItem;
      const cx = this.jack.x + this.jack.w / 2;
      let bestTop = 316;
      let foundPlat = false;
      for (const p of room.platforms) {
        if (cx >= p.x && cx <= p.x + p.w && p.y >= this.jack.y + this.jack.h - 6) {
          if (!foundPlat || p.y < bestTop) {
            bestTop = p.y;
            foundPlat = true;
          }
        }
      }
      const dropX = Math.max(20, Math.min(GAME_WIDTH - 42, Math.round(this.jack.x)));
      const dropY = Math.round(bestTop - 24);
      const hitsWater = (room.waterZones ?? []).some((wz) =>
        this.rectsOverlap({ x: dropX, y: dropY, w: 24, h: 24 }, wz, 4)
      );
      const hitsWaterfall = (room.waterfalls ?? []).some((wf) =>
        this.rectsOverlap({ x: dropX, y: dropY, w: 24, h: 24 }, wf, 4)
      );
      const insideLockedAlcove =
        Boolean(room.prisoner && !this.unlockedGates.has(room.id) && dropX + 24 >= room.prisoner.gateX - 4);

      if (!foundPlat || hitsWater || hitsWaterfall || insideLockedAlcove) {
        soundEngine.playSfx('blocked');
        this.addFloatingText(cx, this.jack.y - 10, 'Підлети до платформи, щоб покласти!', '#FF9E66');
        return;
      }

      this.jack.heldItem = null;
      const list = this.roomItems.get(room.id) ?? [];
      list.push({
        uid: `drop_${Date.now()}_${Math.random()}`,
        itemId: droppedId,
        x: dropX,
        y: dropY,
        roomId: room.id,
        consumed: false,
        bobPhase: 0,
      });
      this.roomItems.set(room.id, list);
      soundEngine.playSfx('drop');
      this.addFloatingText(this.jack.x + 12, this.jack.y - 8, `Покладено: ${ITEM_META[droppedId].name}`, '#B8C7D1');
      this.emitHud(true);
    }
  }

  public enterRoom(targetRoomId: number, spawnX: number, spawnY: number, _fromRoomId?: number): void {
    this.currentRoomId = targetRoomId;
    this.visitedRooms.add(targetRoomId);
    this.jack.x = Math.max(12, Math.min(GAME_WIDTH - 36, spawnX));
    this.jack.y = Math.max(12, Math.min(GAME_HEIGHT - 44, spawnY));
    this.jack.vx = 0;
    this.jack.vy = 0;
    this.projectiles = [];
    this.particles = [];
    this.spawnGraceTimer = 1.1;
    this.projectileGraceTimer = 0;
    this.doorCooldown = 0.25;
    this.waterImmersionTime = 0;
    this.wasInWater = false;
    this.waterfallWarnTimer = 0;
    soundEngine.playSfx('door');

    const room = this.levels[targetRoomId];

    if (room?.isBossRoom && !this.bossDefeated) {
      if (this.isVictoryConditionsMet()) {
        // Trigger Final Boss Defeat Cutscene!
        this.bossDefeated = true;
        this.phase = 'BOSS_DEFEAT_CUTSCENE';
        this.cutsceneTimer = 0;
        this.screenShake = 8;
        soundEngine.playSfx('boss_defeat');
        this.spawnBurst(this.boss.x + this.boss.w / 2, this.boss.y + this.boss.h / 2, '#FFE066', 45, 140);
      } else {
        this.boss = { x: 278, y: 94, w: 84, h: 84, vx: 0, vy: 0, attackTimer: 1.2, phase: 0 };
        this.addFloatingText(320, 82, 'Звільни всіх 8 чаклунів і 6 монстрів!', '#FF4D5A');
        soundEngine.playSfx('boss_attack');
      }
    }
    this.emitHud(true);
  }

  private enterAsgard(): void {
    this.phase = 'ASGARD';
    this.jack.x = 76;
    this.jack.y = 248;
    this.jack.vx = 0;
    this.jack.vy = 0;
    this.projectiles = [];
    this.particles = [];
    soundEngine.playSfx('door');
    this.addFloatingText(320, 140, 'Асгард! Стань на центральний п’єдестал!', '#FFE680');
    this.emitHud(true);
  }

  private rectsOverlap(
    a: { x: number; y: number; w: number; h: number },
    b: { x: number; y: number; w: number; h: number },
    pad = 0
  ): boolean {
    return (
      a.x - pad < b.x + b.w &&
      a.x + a.w + pad > b.x &&
      a.y - pad < b.y + b.h &&
      a.y + a.h + pad > b.y
    );
  }

  // ==================== 5-LAYER FANTASY RENDERING (2x HD OVER 640x360 WORLD) ====================
  private drawSpriteFit(
    ctx: CanvasRenderingContext2D,
    spr: HTMLCanvasElement,
    bx: number,
    by: number,
    bw: number,
    bh: number,
    alignBottom = false,
    flipX = false
  ): void {
    const sw = Math.max(1, spr.width);
    const sh = Math.max(1, spr.height);
    const scale = Math.min(bw / sw, bh / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    const dx = bx + (bw - dw) / 2;
    const dy = alignBottom ? by + bh - dh : by + (bh - dh) / 2;

    if (flipX) {
      ctx.save();
      ctx.translate(dx + dw, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(spr, 0, 0, dw, dh);
      ctx.restore();
    } else {
      ctx.drawImage(spr, dx, dy, dw, dh);
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'medium';
    ctx.save();
    ctx.scale(CANVAS_SCALE, CANVAS_SCALE);

    if (this.screenShake > 0) {
      const sx = (Math.random() - 0.5) * this.screenShake * 2;
      const sy = (Math.random() - 0.5) * this.screenShake * 2;
      ctx.translate(sx, sy);
    }

    if (this.phase === 'ASGARD' || this.phase === 'ASCENSION_CUTSCENE' || this.phase === 'VICTORY') {
      this.renderAsgard(ctx);
      ctx.restore();
      return;
    }

    const room = this.levels[this.currentRoomId];
    if (!room) {
      ctx.restore();
      return;
    }

    // LAYER 1: Far Background (room-specific pixel-art backdrop or atmospheric twilight forest)
    this.renderLayer1Background(ctx, room.biome, room.bgKey);

    // LAYER 2: Platforms, Volumetric Mossy Islands, Trees, Rune Stones, Water, Gates & Doors
    this.renderLayer2Architecture(ctx, room);

    // LAYER 3: Interactive Objects & Characters
    this.renderLayer3Entities(ctx, room);

    // LAYER 4: Effects, Projectiles & Lighting
    this.renderLayer4Effects(ctx, room);

    // LAYER 5: Debug Grid / Level Editor Overlay
    if (this.showGrid || this.editorActive) {
      this.renderLayer5DebugOverlay(ctx, room);
    }

    ctx.restore();
  }

  private renderLayer1Background(ctx: CanvasRenderingContext2D, biome: RoomBiome, bgKey?: RoomBgKey): void {
    const resolvedKey = bgKey ?? 'room_bg';
    const customBg = getCustomSpriteIfLoaded(resolvedKey) ?? getCustomSpriteIfLoaded('room_bg');
    if (customBg) {
      // Draw room backdrop cover-fitted cleanly to 640x360
      const scale = Math.max(GAME_WIDTH / customBg.width, GAME_HEIGHT / customBg.height);
      const dw = customBg.width * scale;
      const dh = customBg.height * scale;
      ctx.drawImage(customBg, (GAME_WIDTH - dw) / 2, (GAME_HEIGHT - dh) / 2, dw, dh);

      // Gentle biome veil (subtler on dedicated scenes so their pixel art stays rich & crisp)
      const isDedicatedScene = resolvedKey !== 'room_bg';
      const biomeVeils: Record<RoomBiome, string> = isDedicatedScene
        ? {
            forest: 'rgba(18, 28, 26, 0.06)',
            ruins: 'rgba(20, 28, 38, 0.08)',
            crypt: 'rgba(24, 18, 38, 0.14)',
            cavern: 'rgba(14, 28, 34, 0.12)',
            highlands: 'rgba(30, 18, 42, 0.1)',
          }
        : {
            forest: 'rgba(18, 28, 26, 0.16)',
            ruins: 'rgba(20, 28, 38, 0.22)',
            crypt: 'rgba(24, 18, 38, 0.28)',
            cavern: 'rgba(14, 28, 34, 0.26)',
            highlands: 'rgba(30, 18, 42, 0.26)',
          };
      ctx.fillStyle = biomeVeils[biome];
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      if (!isDedicatedScene) {
        const mistGrad = ctx.createLinearGradient(0, 230, 0, GAME_HEIGHT);
        mistGrad.addColorStop(0, 'rgba(20, 30, 36, 0)');
        mistGrad.addColorStop(1, 'rgba(16, 24, 28, 0.35)');
        ctx.fillStyle = mistGrad;
        ctx.fillRect(0, 230, GAME_WIDTH, GAME_HEIGHT - 230);
      }
      return;
    }

    const palettes: Record<
      RoomBiome,
      { skyTop: string; skyMid: string; skyBot: string; mFar: string; mNear: string; trees: string; ruin: string; ruinHi: string; mist: string }
    > = {
      forest: {
        skyTop: '#162026',
        skyMid: '#283A44',
        skyBot: '#4A6670',
        mFar: '#26363E',
        mNear: '#1E2C33',
        trees: '#172529',
        ruin: '#2F3F47',
        ruinHi: '#4E626E',
        mist: 'rgba(176, 208, 214, 0.18)',
      },
      ruins: {
        skyTop: '#181E28',
        skyMid: '#2B3747',
        skyBot: '#4E6175',
        mFar: '#2A3544',
        mNear: '#202936',
        trees: '#1A222B',
        ruin: '#354352',
        ruinHi: '#596B7D',
        mist: 'rgba(186, 204, 224, 0.17)',
      },
      crypt: {
        skyTop: '#141522',
        skyMid: '#24273D',
        skyBot: '#414466',
        mFar: '#22243A',
        mNear: '#191B2E',
        trees: '#141524',
        ruin: '#2D3047',
        ruinHi: '#4E5475',
        mist: 'rgba(166, 168, 220, 0.16)',
      },
      cavern: {
        skyTop: '#121D22',
        skyMid: '#20343D',
        skyBot: '#3A5B69',
        mFar: '#1D2F36',
        mNear: '#162429',
        trees: '#111E22',
        ruin: '#273E47',
        ruinHi: '#466775',
        mist: 'rgba(155, 214, 226, 0.18)',
      },
      highlands: {
        skyTop: '#1A1426',
        skyMid: '#312647',
        skyBot: '#574375',
        mFar: '#2D2242',
        mNear: '#211833',
        trees: '#191229',
        ruin: '#3A2E52',
        ruinHi: '#5E4D80',
        mist: 'rgba(206, 180, 232, 0.16)',
      },
    };
    const pal = palettes[biome];

    // 1. Smooth twilight sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    skyGrad.addColorStop(0, pal.skyTop);
    skyGrad.addColorStop(0.55, pal.skyMid);
    skyGrad.addColorStop(1, pal.skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // 2. Soft twilight moon & atmospheric halo
    const moonX = 500;
    const moonY = 58;
    const moonHalo = ctx.createRadialGradient(moonX, moonY, 6, moonX, moonY, 85);
    moonHalo.addColorStop(0, 'rgba(255, 244, 198, 0.42)');
    moonHalo.addColorStop(0.35, 'rgba(244, 220, 150, 0.16)');
    moonHalo.addColorStop(1, 'rgba(244, 220, 150, 0)');
    ctx.fillStyle = moonHalo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 85, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 246, 214, 0.72)';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 15, 0, Math.PI * 2);
    ctx.fill();

    // 3. Soft drifting twilight cloud wisps
    ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 195 + this.worldTime * 4) % (GAME_WIDTH + 180)) - 90;
      const cy = 44 + (i % 2) * 34;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 95, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Twinkling stars (circular soft motes, not square blocks)
    for (const s of this.stars) {
      const alpha = 0.25 + 0.45 * Math.sin(this.worldTime * 2 + s.twinkle);
      ctx.fillStyle = `rgba(248, 232, 175, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Organic curved far mountain ridge (no flat grey triangles)
    const farMtnGrad = ctx.createLinearGradient(0, 130, 0, 275);
    farMtnGrad.addColorStop(0, pal.mFar);
    farMtnGrad.addColorStop(1, pal.skyBot);
    ctx.fillStyle = farMtnGrad;
    ctx.beginPath();
    ctx.moveTo(0, 275);
    ctx.lineTo(0, 195);
    ctx.quadraticCurveTo(60, 148, 125, 182);
    ctx.quadraticCurveTo(195, 208, 265, 152);
    ctx.quadraticCurveTo(330, 118, 400, 165);
    ctx.quadraticCurveTo(475, 198, 545, 140);
    ctx.quadraticCurveTo(605, 125, GAME_WIDTH, 162);
    ctx.lineTo(GAME_WIDTH, 275);
    ctx.closePath();
    ctx.fill();

    // 6. Distant Celtic ruined abbey & watchtower on misty ridge
    ctx.save();
    ctx.fillStyle = pal.ruin;
    // Main watchtower silhouette with ruined jagged top
    ctx.beginPath();
    ctx.moveTo(384, 266);
    ctx.lineTo(384, 106);
    ctx.lineTo(395, 102);
    ctx.lineTo(398, 110);
    ctx.lineTo(412, 100);
    ctx.lineTo(426, 108);
    ctx.lineTo(432, 114);
    ctx.lineTo(434, 266);
    ctx.closePath();
    ctx.fill();

    // Side arched cloister & broken wall
    ctx.beginPath();
    ctx.moveTo(354, 266);
    ctx.lineTo(358, 168);
    ctx.quadraticCurveTo(372, 150, 386, 166);
    ctx.lineTo(386, 266);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(432, 266);
    ctx.lineTo(432, 188);
    ctx.quadraticCurveTo(448, 178, 458, 204);
    ctx.lineTo(466, 266);
    ctx.closePath();
    ctx.fill();

    // Moonlit rim edge on tower
    ctx.strokeStyle = pal.ruinHi;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(385, 264);
    ctx.lineTo(385, 108);
    ctx.lineTo(412, 101);
    ctx.stroke();

    // Gothic pointed lancet windows
    ctx.fillStyle = pal.skyMid;
    for (const [wx, wy, ww, wh] of [
      [402, 124, 12, 26],
      [400, 174, 16, 32],
      [366, 186, 10, 22],
    ]) {
      ctx.beginPath();
      ctx.moveTo(wx, wy + wh);
      ctx.lineTo(wx, wy + 8);
      ctx.quadraticCurveTo(wx + ww / 2, wy - 4, wx + ww, wy + 8);
      ctx.lineTo(wx + ww, wy + wh);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 7. Layered misty evergreen treeline silhouettes (curved organic pines)
    ctx.fillStyle = pal.trees;
    for (let x = -8; x < GAME_WIDTH + 20; x += 26) {
      const h = 48 + ((x * 29 + this.currentRoomId * 17) % 56);
      const base = 278;
      const top = base - h;
      const cx = x + 12;
      ctx.beginPath();
      ctx.moveTo(cx, top);
      ctx.quadraticCurveTo(cx + 8, top + h * 0.35, cx + 14, top + h * 0.55);
      ctx.lineTo(cx + 9, top + h * 0.55);
      ctx.quadraticCurveTo(cx + 16, top + h * 0.8, cx + 19, base);
      ctx.lineTo(cx - 19, base);
      ctx.quadraticCurveTo(cx - 16, top + h * 0.8, cx - 9, top + h * 0.55);
      ctx.lineTo(cx - 14, top + h * 0.55);
      ctx.quadraticCurveTo(cx - 8, top + h * 0.35, cx, top);
      ctx.closePath();
      ctx.fill();
    }

    // 8. Soft valley mist ribbons
    const mistShift1 = Math.sin(this.worldTime * 0.35) * 24;
    const mistShift2 = Math.cos(this.worldTime * 0.28) * 18;
    const valleyMist = ctx.createLinearGradient(0, 195, 0, GAME_HEIGHT);
    valleyMist.addColorStop(0, 'rgba(180, 210, 218, 0)');
    valleyMist.addColorStop(0.4, pal.mist);
    valleyMist.addColorStop(1, 'rgba(18, 26, 30, 0.55)');
    ctx.fillStyle = valleyMist;
    ctx.fillRect(0, 195, GAME_WIDTH, GAME_HEIGHT - 195);

    for (const [mx, my, rx, ry] of [
      [150 + mistShift1, 218, 130, 18],
      [470 - mistShift2, 236, 150, 20],
    ]) {
      const mg = ctx.createRadialGradient(mx, my, 8, mx, my, rx);
      mg.addColorStop(0, pal.mist);
      mg.addColorStop(1, 'rgba(180, 210, 218, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(mx, my, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 9. Background glowing fireflies
    for (let i = 0; i < 8; i++) {
      const fx = ((i * 107 + this.worldTime * 9) % (GAME_WIDTH - 40)) + 20;
      const fy = 148 + Math.sin(this.worldTime * 1.1 + i * 1.7) * 34 + (i % 2) * 26;
      const fg = ctx.createRadialGradient(fx, fy, 0.5, fx, fy, 7);
      fg.addColorStop(0, 'rgba(255, 232, 130, 0.78)');
      fg.addColorStop(1, 'rgba(244, 196, 78, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, fy, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private renderPlatform(ctx: CanvasRenderingContext2D, p: PlatformDef, hasCustomBg: boolean): void {
    const style = p.style ?? 'moss';
    const isFloating = p.y < 290;
    const isGroundFloor = p.y >= 290;
    const customTex = getCustomSpriteIfLoaded(style === 'stone' ? 'platform_stone' : 'platform_moss');

    // On image-backed rooms: subtle ground ledges hug painted ground art unobtrusively,
    // while elevated walkable ledges feature soft edge illumination + organic moss/stone caps for crisp readability
    if (hasCustomBg && p.visual === 'ledge' && !customTex) {
      ctx.save();
      if (p.subtle) {
        if (style === 'moss') {
          ctx.fillStyle = 'rgba(140, 212, 106, 0.24)';
          ctx.fillRect(p.x + 2, p.y, Math.max(0, p.w - 4), 2);
          for (let x = p.x + 10; x < p.x + p.w - 10; x += 24) {
            ctx.strokeStyle = 'rgba(155, 224, 118, 0.38)';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(x, p.y + 1);
            ctx.lineTo(x - 1.5, p.y - 2.5);
            ctx.moveTo(x + 3, p.y + 1);
            ctx.lineTo(x + 4.5, p.y - 2);
            ctx.stroke();
          }
        } else {
          ctx.fillStyle = 'rgba(186, 208, 222, 0.2)';
          ctx.fillRect(p.x + 2, p.y, Math.max(0, p.w - 4), 2);
          ctx.fillStyle = 'rgba(10, 14, 18, 0.22)';
          ctx.fillRect(p.x + 2, p.y + 2, Math.max(0, p.w - 4), 2);
        }
        ctx.restore();
        return;
      }

      // Illuminated, organically blended floating ledge ("смужечка" with warm/cool rim glow & tapered shadow)
      const capH = 7;
      const rimGlow = ctx.createLinearGradient(0, p.y - 6, 0, p.y + 4);
      rimGlow.addColorStop(0, 'rgba(0, 0, 0, 0)');
      rimGlow.addColorStop(1, style === 'moss' ? 'rgba(165, 232, 130, 0.26)' : 'rgba(180, 218, 240, 0.24)');
      ctx.fillStyle = rimGlow;
      ctx.beginPath();
      ctx.roundRect(p.x + 2, p.y - 5, Math.max(4, p.w - 4), 7, 3);
      ctx.fill();

      // Soft organic drop shadow fading down beneath the ledge
      const underFade = ctx.createLinearGradient(0, p.y + capH - 1, 0, p.y + capH + 8);
      underFade.addColorStop(0, 'rgba(10, 14, 18, 0.42)');
      underFade.addColorStop(1, 'rgba(10, 14, 18, 0)');
      ctx.fillStyle = underFade;
      ctx.beginPath();
      ctx.roundRect(p.x + 4, p.y + capH - 1, Math.max(4, p.w - 8), 8, 4);
      ctx.fill();

      if (style === 'moss') {
        const capGrad = ctx.createLinearGradient(0, p.y, 0, p.y + capH + 2);
        capGrad.addColorStop(0, '#A2E378');
        capGrad.addColorStop(0.45, '#5B9A45');
        capGrad.addColorStop(1, '#2B4A23');
        ctx.fillStyle = capGrad;
        ctx.beginPath();
        ctx.moveTo(p.x + 2, p.y + 1);
        ctx.lineTo(p.x + p.w - 2, p.y + 1);
        ctx.quadraticCurveTo(p.x + p.w + 1, p.y + 3, p.x + p.w - 3, p.y + capH);
        for (let x = p.x + p.w - 4; x > p.x + 4; x -= 16) {
          ctx.quadraticCurveTo(x - 8, p.y + capH + 3.5, x - 16, p.y + capH);
        }
        ctx.quadraticCurveTo(p.x - 1, p.y + 3, p.x + 2, p.y + 1);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(20, 34, 18, 0.8)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Crisp luminous top edge + delicate blades
        ctx.fillStyle = 'rgba(202, 246, 162, 0.55)';
        ctx.fillRect(p.x + 4, p.y, Math.max(0, p.w - 8), 1.4);
        for (let x = p.x + 10; x < p.x + p.w - 10; x += 20) {
          ctx.strokeStyle = 'rgba(174, 236, 134, 0.65)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(x, p.y + 1);
          ctx.lineTo(x - 1.5, p.y - 2.5);
          ctx.moveTo(x + 3, p.y + 1);
          ctx.lineTo(x + 4.5, p.y - 2);
          ctx.stroke();
        }
      } else {
        const capGrad = ctx.createLinearGradient(0, p.y, 0, p.y + capH);
        capGrad.addColorStop(0, '#96AAB8');
        capGrad.addColorStop(0.5, '#596B78');
        capGrad.addColorStop(1, '#2C363E');
        ctx.fillStyle = capGrad;
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.w, capH, 3);
        ctx.fill();
        ctx.strokeStyle = 'rgba(16, 22, 28, 0.85)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Illuminated stone rim & masonry notches
        ctx.fillStyle = 'rgba(220, 238, 250, 0.52)';
        ctx.fillRect(p.x + 3, p.y + 0.5, Math.max(0, p.w - 6), 1.5);
        ctx.strokeStyle = 'rgba(24, 32, 38, 0.68)';
        ctx.lineWidth = 1;
        for (let x = p.x + 22; x < p.x + p.w - 10; x += 26) {
          ctx.beginPath();
          ctx.moveTo(x, p.y + 2);
          ctx.lineTo(x, p.y + capH - 1);
          ctx.stroke();
        }
      }
      ctx.restore();
      return;
    }

    // If user uploaded a custom platform texture sprite, tile/render it inside natural organic contour
    if (customTex) {
      ctx.save();
      ctx.beginPath();
      if (isGroundFloor) {
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.w, p.y);
        ctx.lineTo(p.x + p.w, GAME_HEIGHT + 4);
        ctx.lineTo(p.x, GAME_HEIGHT + 4);
      } else {
        ctx.roundRect(p.x, p.y, p.w, p.h, 8);
      }
      ctx.clip();
      const pat = ctx.createPattern(customTex, 'repeat');
      if (pat) {
        ctx.fillStyle = pat;
        ctx.fillRect(p.x, p.y, p.w, isGroundFloor ? GAME_HEIGHT - p.y + 4 : p.h);
      } else {
        ctx.drawImage(customTex, p.x, p.y, p.w, isGroundFloor ? GAME_HEIGHT - p.y + 4 : p.h);
      }
      ctx.restore();
      return;
    }

    // Organic, volumetric fantasy platforms (works seamlessly over both custom artwork & procedural scenes,
    // with zero rectangular backing boxes or hard bottom borders)
    ctx.save();
    const bottomY = isGroundFloor ? GAME_HEIGHT + 4 : p.y + p.h;
    const bodyHeight = bottomY - p.y;

    if (style === 'moss') {
      // Soft atmospheric shadow beneath floating islands only (organic mist ellipse, never a rectangle)
      if (isFloating) {
        const dropShadow = ctx.createRadialGradient(
          p.x + p.w * 0.5,
          p.y + p.h + 10,
          Math.max(8, p.w * 0.12),
          p.x + p.w * 0.5,
          p.y + p.h + 10,
          Math.max(24, p.w * 0.52)
        );
        dropShadow.addColorStop(0, 'rgba(8, 12, 16, 0.36)');
        dropShadow.addColorStop(1, 'rgba(8, 12, 16, 0)');
        ctx.fillStyle = dropShadow;
        ctx.beginPath();
        ctx.ellipse(p.x + p.w * 0.5, p.y + p.h + 10, p.w * 0.5, 14, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 1. Sculpted earthen/rocky cliff body (tapered craggy underbelly for floating; seamless deep strata for ground)
      const cliffBottom = isFloating && p.w >= 72 ? p.y + p.h + 14 : bottomY;
      const earthGrad = ctx.createLinearGradient(0, p.y + 3, 0, cliffBottom);
      if (hasCustomBg) {
        earthGrad.addColorStop(0, '#5E3F2D');
        earthGrad.addColorStop(0.45, '#3B271B');
        earthGrad.addColorStop(1, isGroundFloor ? '#1A120D' : 'rgba(26, 18, 13, 0.94)');
      } else {
        earthGrad.addColorStop(0, '#6B4834');
        earthGrad.addColorStop(0.45, '#422B1E');
        earthGrad.addColorStop(1, '#1A110C');
      }

      ctx.fillStyle = earthGrad;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y + 5);
      ctx.lineTo(p.x + p.w, p.y + 5);
      if (isFloating && p.w >= 72) {
        ctx.quadraticCurveTo(p.x + p.w - 3, p.y + p.h - 1, p.x + p.w - 18, p.y + p.h + 5);
        ctx.quadraticCurveTo(p.x + p.w * 0.72, p.y + p.h + 15, p.x + p.w * 0.52, p.y + p.h + 9);
        ctx.quadraticCurveTo(p.x + p.w * 0.3, p.y + p.h + 16, p.x + 18, p.y + p.h + 5);
        ctx.quadraticCurveTo(p.x + 3, p.y + p.h - 1, p.x, p.y + 5);
      } else if (isFloating) {
        ctx.quadraticCurveTo(p.x + p.w - 2, p.y + p.h + 3, p.x + p.w * 0.5, p.y + p.h + 7);
        ctx.quadraticCurveTo(p.x + 2, p.y + p.h + 3, p.x, p.y + 5);
      } else {
        // Ground floor: organically tapers slightly inward at exposed chasm edges and continues cleanly to bottom
        ctx.lineTo(p.x + p.w, bottomY);
        ctx.lineTo(p.x, bottomY);
      }
      ctx.closePath();
      ctx.fill();

      // Crisp upper/side rock contour only (never draw a bottom horizontal outline across ground platforms)
      ctx.strokeStyle = 'rgba(18, 22, 26, 0.85)';
      ctx.lineWidth = 1.6;
      if (isFloating) {
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(p.x, bottomY);
        ctx.lineTo(p.x, p.y + 5);
        ctx.moveTo(p.x + p.w, p.y + 5);
        ctx.lineTo(p.x + p.w, bottomY);
        ctx.stroke();
      }

      // 2. Organic faceted cliff stones & soil pebbles
      const maxStoneRowY = isGroundFloor ? Math.min(GAME_HEIGHT - 12, p.y + 34) : p.y + p.h - 6;
      for (let sy = p.y + 12; sy <= maxStoneRowY; sy += 13) {
        const rowShift = ((sy - p.y) * 3) % 11;
        for (let x = p.x + 8 + rowShift; x < p.x + p.w - 14; x += 20) {
          const bw = 11 + ((x * 7 + sy) % 8);
          const bh = 6 + ((x + sy * 3) % 4);
          ctx.fillStyle = sy > p.y + 20 ? '#4B3223' : '#5E3F2D';
          ctx.beginPath();
          ctx.ellipse(x + bw / 2, sy, bw / 2, bh / 2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(158, 114, 84, 0.28)';
          ctx.beginPath();
          ctx.ellipse(x + bw / 2 - 1, sy - 1.5, bw * 0.34, bh * 0.24, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Carved Celtic monolith slabs inlaid naturally into cliff face
      for (let x = p.x + 26; x < p.x + p.w - 32; x += 82) {
        const sh = Math.min(20, Math.max(12, bodyHeight - 6));
        const sg = ctx.createLinearGradient(x, p.y + 6, x, p.y + 6 + sh);
        sg.addColorStop(0, '#6F828E');
        sg.addColorStop(1, '#344148');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.roundRect(x, p.y + 6, 22, sh, 3);
        ctx.fill();
        ctx.strokeStyle = 'rgba(22, 30, 35, 0.85)';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // Celtic diamond knot engraving
        ctx.strokeStyle = '#9FB4C2';
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.moveTo(x + 11, p.y + 9);
        ctx.lineTo(x + 16, p.y + 9 + sh * 0.32);
        ctx.lineTo(x + 11, p.y + 9 + sh * 0.64);
        ctx.lineTo(x + 6, p.y + 9 + sh * 0.32);
        ctx.closePath();
        ctx.stroke();
      }

      // 4. Gnarled hanging roots & trailing moss vines (natural curved organic tendrils)
      if (isFloating) {
        for (let x = p.x + 14; x < p.x + p.w - 16; x += 32) {
          const drop = 10 + ((x * 13) % 13);
          ctx.strokeStyle = x % 2 === 0 ? '#5C3D2B' : '#4E823C';
          ctx.lineWidth = 1.8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x, p.y + p.h - 2);
          ctx.quadraticCurveTo(x + 5, p.y + p.h + drop * 0.5, x - 2, p.y + p.h + drop);
          ctx.stroke();
        }
      } else {
        // Embedded ground roots weaving across earthen wall
        for (let x = p.x + 18; x < p.x + p.w - 28; x += 72) {
          ctx.strokeStyle = '#6B4834';
          ctx.lineWidth = 2.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x, p.y + 6);
          ctx.quadraticCurveTo(x + 10, p.y + 18, x + 22, p.y + 26);
          ctx.stroke();
        }
      }

      // 5. Lush 3-tone scalloped mossy turf crown & meadow blades
      const turfGrad = ctx.createLinearGradient(0, p.y - 2, 0, p.y + 9);
      turfGrad.addColorStop(0, '#96D971');
      turfGrad.addColorStop(0.45, '#599644');
      turfGrad.addColorStop(1, '#2D5224');
      ctx.fillStyle = turfGrad;
      ctx.beginPath();
      ctx.moveTo(p.x - 2, p.y + 3);
      ctx.quadraticCurveTo(p.x + p.w * 0.5, p.y - 2, p.x + p.w + 2, p.y + 3);
      for (let x = p.x + p.w + 2; x > p.x - 2; x -= 14) {
        ctx.quadraticCurveTo(x - 7, p.y + 11, x - 14, p.y + 5);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#1D3317';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Delicate grass tufts & golden meadow flowers
      for (let x = p.x + 6; x < p.x + p.w - 8; x += 14) {
        ctx.strokeStyle = '#9FE07A';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(x, p.y + 1);
        ctx.lineTo(x - 2, p.y - 3);
        ctx.moveTo(x + 3, p.y + 1);
        ctx.lineTo(x + 5, p.y - 2);
        ctx.stroke();
        if (x % 42 === 6) {
          ctx.fillStyle = '#FFE680';
          ctx.beginPath();
          ctx.arc(x + 2, p.y - 2, 1.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      // Carved Celtic Stone Ruin Platform (sculpted chamfered stone ledge without rectangular shadow boxes)
      const stoneBottom = isFloating ? p.y + p.h : bottomY;
      const stGrad = ctx.createLinearGradient(0, p.y, 0, stoneBottom);
      stGrad.addColorStop(0, '#788B98');
      stGrad.addColorStop(0.32, '#4D5E68');
      stGrad.addColorStop(1, '#252E35');
      ctx.fillStyle = stGrad;
      ctx.beginPath();
      ctx.moveTo(p.x + 2, p.y);
      ctx.lineTo(p.x + p.w - 2, p.y);
      if (isFloating) {
        ctx.lineTo(p.x + p.w, p.y + 5);
        ctx.quadraticCurveTo(p.x + p.w - 2, p.y + p.h + 2, p.x + p.w - 10, p.y + p.h + 3);
        ctx.quadraticCurveTo(p.x + p.w * 0.5, p.y + p.h + 6, p.x + 10, p.y + p.h + 3);
        ctx.quadraticCurveTo(p.x + 2, p.y + p.h + 2, p.x, p.y + 5);
      } else {
        ctx.lineTo(p.x + p.w, stoneBottom);
        ctx.lineTo(p.x, stoneBottom);
      }
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(18, 24, 28, 0.88)';
      ctx.lineWidth = 1.6;
      if (isFloating) {
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(p.x, stoneBottom);
        ctx.lineTo(p.x, p.y + 2);
        ctx.lineTo(p.x + p.w, p.y + 2);
        ctx.lineTo(p.x + p.w, stoneBottom);
        ctx.stroke();
      }

      // Top beveled highlight ledge
      ctx.fillStyle = 'rgba(186, 208, 222, 0.34)';
      ctx.beginPath();
      ctx.roundRect(p.x + 2, p.y + 1, p.w - 4, 3.5, 2);
      ctx.fill();

      // Weathered stone masonry joints & subtle Celtic crosshatch
      ctx.strokeStyle = 'rgba(26, 35, 41, 0.8)';
      ctx.lineWidth = 1.2;
      for (let x = p.x + 24; x < p.x + p.w - 10; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, p.y + 4);
        ctx.lineTo(x - 1, Math.min(stoneBottom - 3, p.y + p.h - 2));
        ctx.stroke();
      }

      // Soft creeping moss tufts at platform edges
      for (const mx of [p.x + 8, p.x + p.w - 18]) {
        ctx.fillStyle = '#538C40';
        ctx.beginPath();
        ctx.ellipse(mx + 5, p.y + 1.5, 8, 3, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private renderDecorations(ctx: CanvasRenderingContext2D, room: RoomDef, hasCustomBg: boolean): void {
    for (const d of room.decorations ?? []) {
      // When full custom background artwork is loaded, skip background tree/pillar stamps so they don't clash
      if (hasCustomBg && (d.kind === 'pine' || d.kind === 'oak' || d.kind === 'pillar' || d.kind === 'runestone')) {
        continue;
      }

      ctx.save();
      if (d.kind === 'pine') {
        // Tapered trunk
        ctx.fillStyle = '#42291C';
        ctx.beginPath();
        ctx.moveTo(d.x + 10, d.y);
        ctx.lineTo(d.x + 12, d.y - 32);
        ctx.lineTo(d.x + 16, d.y - 32);
        ctx.lineTo(d.x + 18, d.y);
        ctx.closePath();
        ctx.fill();

        // 4 organic curved pine bough tiers
        const tiers = [
          [d.x - 4, d.y - 14, 36, 18, '#1C3827', '#2E593D'],
          [d.x - 1, d.y - 28, 30, 17, '#224530', '#386E4B'],
          [d.x + 3, d.y - 42, 22, 16, '#295239', '#45855A'],
          [d.x + 7, d.y - 54, 14, 15, '#316144', '#58A36E'],
        ] as const;
        for (const [tx, ty, tw, th, darkC, hiC] of tiers) {
          const cx = tx + tw / 2;
          ctx.fillStyle = darkC;
          ctx.beginPath();
          ctx.moveTo(cx, ty - th);
          ctx.quadraticCurveTo(cx + tw * 0.45, ty - th * 0.25, tx + tw, ty);
          ctx.quadraticCurveTo(cx, ty + 4, tx, ty);
          ctx.quadraticCurveTo(cx - tw * 0.45, ty - th * 0.25, cx, ty - th);
          ctx.fill();

          ctx.fillStyle = hiC;
          ctx.beginPath();
          ctx.moveTo(cx, ty - th + 2);
          ctx.quadraticCurveTo(cx + tw * 0.25, ty - th * 0.3, cx + tw * 0.35, ty - 2);
          ctx.quadraticCurveTo(cx, ty + 1, cx - tw * 0.35, ty - 2);
          ctx.closePath();
          ctx.fill();
        }
      } else if (d.kind === 'oak') {
        // Gnarled Celtic oak trunk + sweeping roots
        const barkGrad = ctx.createLinearGradient(d.x + 8, d.y - 28, d.x + 24, d.y);
        barkGrad.addColorStop(0, '#785038');
        barkGrad.addColorStop(1, '#3B2418');
        ctx.fillStyle = barkGrad;
        ctx.strokeStyle = '#1E140E';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(d.x + 2, d.y);
        ctx.quadraticCurveTo(d.x + 11, d.y - 6, d.x + 11, d.y - 24);
        ctx.quadraticCurveTo(d.x + 5, d.y - 30, d.x + 3, d.y - 34);
        ctx.lineTo(d.x + 27, d.y - 34);
        ctx.quadraticCurveTo(d.x + 22, d.y - 28, d.x + 20, d.y - 24);
        ctx.quadraticCurveTo(d.x + 20, d.y - 6, d.x + 29, d.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Lush layered circular leaf clusters
        const clusters = [
          [d.x + 4, d.y - 32, 13, '#2B5931'],
          [d.x + 26, d.y - 32, 13, '#2B5931'],
          [d.x + 15, d.y - 40, 16, '#3F7D43'],
          [d.x + 8, d.y - 38, 11, '#5FA854'],
          [d.x + 21, d.y - 38, 11, '#5FA854'],
          [d.x + 15, d.y - 44, 10, '#84CC6A'],
        ] as const;
        for (const [cx, cy, r, col] of clusters) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (d.kind === 'runestone') {
        const rg = ctx.createLinearGradient(d.x, d.y - 34, d.x + 18, d.y);
        rg.addColorStop(0, '#788B96');
        rg.addColorStop(1, '#37444D');
        ctx.fillStyle = rg;
        ctx.strokeStyle = '#182026';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(d.x + 1, d.y);
        ctx.lineTo(d.x + 2, d.y - 26);
        ctx.quadraticCurveTo(d.x + 9, d.y - 36, d.x + 16, d.y - 25);
        ctx.lineTo(d.x + 17, d.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Glowing carved Celtic rune
        const runeAlpha = 0.55 + 0.4 * Math.sin(this.worldTime * 2.5 + d.x);
        ctx.strokeStyle = `rgba(255, 224, 110, ${runeAlpha.toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(d.x + 9, d.y - 24);
        ctx.lineTo(d.x + 9, d.y - 8);
        ctx.moveTo(d.x + 5, d.y - 18);
        ctx.lineTo(d.x + 13, d.y - 14);
        ctx.moveTo(d.x + 13, d.y - 18);
        ctx.lineTo(d.x + 5, d.y - 14);
        ctx.stroke();
      } else if (d.kind === 'mushroom') {
        ctx.fillStyle = '#EFE8D8';
        ctx.beginPath();
        ctx.roundRect(d.x + 3, d.y - 7, 3, 7, 1.5);
        ctx.fill();
        ctx.fillStyle = '#D96B43';
        ctx.beginPath();
        ctx.arc(d.x + 4.5, d.y - 7, 5, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#FFF2A6';
        ctx.beginPath();
        ctx.arc(d.x + 3, d.y - 9, 1, 0, Math.PI * 2);
        ctx.arc(d.x + 6, d.y - 8.5, 0.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.kind === 'pillar') {
        const pg = ctx.createLinearGradient(d.x, 0, d.x + 20, 0);
        pg.addColorStop(0, '#748794');
        pg.addColorStop(0.5, '#4C5B66');
        pg.addColorStop(1, '#2A343B');
        ctx.fillStyle = pg;
        ctx.strokeStyle = '#182026';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(d.x + 1, d.y - 56, 16, 56, 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(d.x - 2, d.y - 60, 22, 6, 3);
        ctx.fill();
        ctx.stroke();
        // Moss cap
        ctx.fillStyle = '#538C40';
        ctx.beginPath();
        ctx.ellipse(d.x + 5, d.y - 60, 6, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private renderWaterZones(ctx: CanvasRenderingContext2D, room: RoomDef): void {
    const zones = room.waterZones ?? [];
    if (zones.length === 0) return;

    for (const wz of zones) {
      ctx.save();
      if (!wz.overlayOnly) {
        // Full translucent chasm pond / river pool with animated wave crest
        const wg = ctx.createLinearGradient(0, wz.y, 0, wz.y + wz.h);
        wg.addColorStop(0, 'rgba(66, 168, 198, 0.72)');
        wg.addColorStop(0.35, 'rgba(32, 102, 134, 0.86)');
        wg.addColorStop(1, 'rgba(14, 42, 62, 0.94)');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.moveTo(wz.x, wz.y + wz.h);
        ctx.lineTo(wz.x, wz.y + 3);
        for (let wx = wz.x; wx <= wz.x + wz.w; wx += 12) {
          const wave = Math.sin(this.worldTime * 3.2 + wx * 0.08) * 2.2;
          ctx.lineTo(wx, wz.y + wave);
        }
        ctx.lineTo(wz.x + wz.w, wz.y + wz.h);
        ctx.closePath();
        ctx.fill();
      } else {
        // Subtle animated depth & shimmer tint over artwork-drawn stream so hazard zone reads clearly
        const wg = ctx.createLinearGradient(0, wz.y, 0, wz.y + wz.h);
        wg.addColorStop(0, 'rgba(90, 206, 232, 0.2)');
        wg.addColorStop(1, 'rgba(22, 82, 114, 0.34)');
        ctx.fillStyle = wg;
        ctx.fillRect(wz.x, wz.y, wz.w, wz.h);
      }

      // Animated shimmering wave crests & moonlight glints
      ctx.strokeStyle = 'rgba(205, 246, 255, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let wx = wz.x + 2; wx <= wz.x + wz.w - 2; wx += 10) {
        const wy = wz.y + Math.sin(this.worldTime * 3.4 + wx * 0.09) * 1.8;
        if (wx === wz.x + 2) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();

      // Gentle flowing ripple streaks inside water body
      ctx.strokeStyle = 'rgba(182, 238, 252, 0.42)';
      ctx.lineWidth = 1.1;
      for (let r = 0; r < 4; r++) {
        const ry = wz.y + 9 + r * Math.max(6, Math.floor((wz.h - 14) / 4));
        const span = 18 + (r % 2) * 10;
        const offset = ((this.worldTime * 26 + r * 37) % Math.max(20, wz.w - span - 8));
        const rx = wz.x + 4 + offset;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + span, ry);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private renderWaterfalls(ctx: CanvasRenderingContext2D, room: RoomDef): void {
    const falls = room.waterfalls ?? [];
    if (falls.length === 0) return;

    for (const wf of falls) {
      ctx.save();
      // Cool mist halo around the cascade
      const mist = ctx.createLinearGradient(wf.x - 6, wf.y, wf.x + wf.w + 6, wf.y);
      mist.addColorStop(0, 'rgba(130, 226, 245, 0)');
      mist.addColorStop(0.5, 'rgba(130, 226, 245, 0.18)');
      mist.addColorStop(1, 'rgba(130, 226, 245, 0)');
      ctx.fillStyle = mist;
      ctx.fillRect(wf.x - 6, wf.y, wf.w + 12, wf.h);

      // Core vertical waterfall body
      const colGrad = ctx.createLinearGradient(wf.x, wf.y, wf.x + wf.w, wf.y);
      colGrad.addColorStop(0, 'rgba(54, 162, 196, 0.35)');
      colGrad.addColorStop(0.28, 'rgba(128, 222, 245, 0.72)');
      colGrad.addColorStop(0.5, 'rgba(202, 248, 255, 0.82)');
      colGrad.addColorStop(0.75, 'rgba(116, 212, 238, 0.7)');
      colGrad.addColorStop(1, 'rgba(48, 146, 182, 0.32)');
      ctx.fillStyle = colGrad;
      ctx.beginPath();
      ctx.roundRect(wf.x + 1, wf.y, wf.w - 2, wf.h, 4);
      ctx.fill();

      // Animated fast-falling water & foam streaks
      const streakCount = Math.max(4, Math.floor(wf.w / 4));
      for (let i = 0; i < streakCount; i++) {
        const sx = wf.x + 3 + ((i + 0.5) * (wf.w - 6)) / streakCount;
        const speed = 135 + (i % 3) * 26;
        const segLen = 14 + (i % 2) * 8;
        const period = segLen + 14;
        const offset = (this.worldTime * speed + i * 19) % period;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(235, 252, 255, 0.78)' : 'rgba(170, 238, 252, 0.56)';
        ctx.lineWidth = i % 2 === 0 ? 1.5 : 1.1;
        for (let y = wf.y + offset - period; y < wf.y + wf.h - 4; y += period) {
          const y0 = Math.max(wf.y + 2, y);
          const y1 = Math.min(wf.y + wf.h - 2, y + segLen);
          if (y1 > y0) {
            ctx.beginPath();
            ctx.moveTo(sx, y0);
            ctx.lineTo(sx, y1);
            ctx.stroke();
          }
        }
      }

      // Spout foam lip at top
      ctx.fillStyle = 'rgba(226, 250, 255, 0.82)';
      ctx.beginPath();
      ctx.ellipse(wf.x + wf.w / 2, wf.y + 2, wf.w * 0.48, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Churning plunge foam & mist bubbles at bottom
      const baseY = wf.y + wf.h - 2;
      const foamGlow = ctx.createRadialGradient(
        wf.x + wf.w / 2,
        baseY,
        2,
        wf.x + wf.w / 2,
        baseY,
        wf.w * 0.9
      );
      foamGlow.addColorStop(0, 'rgba(236, 252, 255, 0.85)');
      foamGlow.addColorStop(0.5, 'rgba(165, 234, 248, 0.45)');
      foamGlow.addColorStop(1, 'rgba(165, 234, 248, 0)');
      ctx.fillStyle = foamGlow;
      ctx.beginPath();
      ctx.ellipse(wf.x + wf.w / 2, baseY, wf.w * 0.9, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let b = 0; b < 4; b++) {
        const bx = wf.x + 2 + ((Math.sin(this.worldTime * 5 + b * 2.1) * 0.5 + 0.5) * (wf.w - 4));
        const by = baseY - 2 - ((this.worldTime * 18 + b * 7) % 10);
        ctx.fillStyle = 'rgba(244, 254, 255, 0.82)';
        ctx.beginPath();
        ctx.arc(bx, by, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private renderLayer2Architecture(ctx: CanvasRenderingContext2D, room: RoomDef): void {
    const resolvedBgKey = room.bgKey ?? 'room_bg';
    const hasCustomBg = Boolean(getCustomSpriteIfLoaded(resolvedBgKey) ?? getCustomSpriteIfLoaded('room_bg'));
    this.renderDecorations(ctx, room, hasCustomBg);
    for (const p of room.platforms) {
      this.renderPlatform(ctx, p, hasCustomBg);
    }
    this.renderWaterfalls(ctx, room);
    this.renderWaterZones(ctx, room);

    // Doors with grounded stone thresholds, wide proximity opening (60px) & destination badges
    const jcx = this.jack.x + this.jack.w / 2;
    const jcy = this.jack.y + this.jack.h / 2;
    for (const d of room.doors) {
      const dist = Math.hypot(d.x + 22 - jcx, d.y + 26 - jcy);
      const isNear = dist < 60;
      const spr = getSpriteDrawable(isNear ? 'door_open' : 'door_closed');
      ctx.save();
      if (d.hidden && !isNear) {
        ctx.globalAlpha = 0.52 + 0.2 * Math.sin(this.worldTime * 3);
      }

      const plinthGrad = ctx.createLinearGradient(0, d.y + 48, 0, d.y + 55);
      plinthGrad.addColorStop(0, '#6B7E8A');
      plinthGrad.addColorStop(1, '#2A343B');
      ctx.fillStyle = plinthGrad;
      ctx.beginPath();
      ctx.roundRect(d.x - 7, d.y + 48, 58, 6, 2.5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(16, 20, 24, 0.85)';
      ctx.lineWidth = 1;
      ctx.stroke();

      const portalGlow = ctx.createRadialGradient(
        d.x + 22,
        d.y + 22,
        4,
        d.x + 22,
        d.y + 22,
        isNear ? 42 : 28
      );
      portalGlow.addColorStop(0, isNear ? 'rgba(182, 128, 255, 0.44)' : 'rgba(255, 198, 92, 0.16)');
      portalGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = portalGlow;
      ctx.beginPath();
      ctx.arc(d.x + 22, d.y + 22, isNear ? 42 : 28, 0, Math.PI * 2);
      ctx.fill();

      this.drawSpriteFit(ctx, spr, d.x - 7, d.y - 14, 58, 66, true);

      if (isNear) {
        const destLabel = `→ ${d.label ?? `Кімната ${d.targetRoomId + 1}`}`;
        ctx.font = 'bold 8.5px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        const tw = ctx.measureText(destLabel).width + 10;
        const lx = Math.max(6, Math.min(GAME_WIDTH - tw - 6, d.x + 22 - tw / 2));
        const ly = Math.max(4, d.y - 26);
        ctx.fillStyle = 'rgba(18, 24, 30, 0.88)';
        ctx.beginPath();
        ctx.roundRect(lx, ly, tw, 13, 3.5);
        ctx.fill();
        ctx.strokeStyle = '#C274E8';
        ctx.lineWidth = 0.9;
        ctx.stroke();
        ctx.fillStyle = '#F5E6FF';
        ctx.fillText(destLabel, lx + tw / 2, ly + 9.5);
      }
      ctx.restore();
    }

    // Special Asgard Door in Boss Room
    if (room.isBossRoom && room.asgardDoorPos) {
      const spr = getSpriteDrawable(this.asgardUnlocked ? 'asgard_door_open' : 'asgard_door_closed');
      ctx.save();
      if (!this.bossDefeated) ctx.globalAlpha = 0.45;

      const plinthGrad = ctx.createLinearGradient(0, room.asgardDoorPos.y + 48, 0, room.asgardDoorPos.y + 55);
      plinthGrad.addColorStop(0, '#8A8068');
      plinthGrad.addColorStop(1, '#343028');
      ctx.fillStyle = plinthGrad;
      ctx.beginPath();
      ctx.roundRect(room.asgardDoorPos.x - 7, room.asgardDoorPos.y + 48, 58, 6, 2.5);
      ctx.fill();

      if (this.bossDefeated) {
        const g = ctx.createRadialGradient(
          room.asgardDoorPos.x + 22,
          room.asgardDoorPos.y + 24,
          6,
          room.asgardDoorPos.x + 22,
          room.asgardDoorPos.y + 24,
          46
        );
        g.addColorStop(0, 'rgba(255, 224, 102, 0.42)');
        g.addColorStop(1, 'rgba(255, 224, 102, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(room.asgardDoorPos.x + 22, room.asgardDoorPos.y + 24, 46, 0, Math.PI * 2);
        ctx.fill();
      }
      this.drawSpriteFit(ctx, spr, room.asgardDoorPos.x - 7, room.asgardDoorPos.y - 14, 58, 66, true);
      ctx.restore();
    }

    // Prisoner Gate (if still locked)
    if (room.prisoner && !this.unlockedGates.has(room.id)) {
      const g = room.prisoner;
      const gateSpr = getSpriteDrawable('gate_locked');
      this.drawSpriteFit(ctx, gateSpr, g.gateX - 2, g.gateY, g.gateW + 4, g.gateH, true);
    }
  }

  private renderLayer3Entities(ctx: CanvasRenderingContext2D, room: RoomDef): void {
    // Cauldron (with subtle ambush warning aura when guarded closely by a nearby monster)
    if (room.cauldron) {
      const ccx = room.cauldron.x + 16;
      const ccy = room.cauldron.y + 15;
      const guardNear = (this.roomMonsters.get(room.id) ?? []).some(
        (m) => m.alive && Math.hypot(m.x + m.w / 2 - ccx, m.y + m.h / 2 - ccy) <= 72
      );
      if (guardNear) {
        const pulse = 0.28 + 0.14 * Math.sin(this.worldTime * 4.5);
        const wg = ctx.createRadialGradient(ccx, ccy + 6, 4, ccx, ccy + 6, 30);
        wg.addColorStop(0, `rgba(242, 95, 76, ${pulse.toFixed(2)})`);
        wg.addColorStop(1, 'rgba(242, 95, 76, 0)');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.arc(ccx, ccy + 6, 30, 0, Math.PI * 2);
        ctx.fill();
      }
      const cSpr = getSpriteDrawable('cauldron');
      this.drawSpriteFit(ctx, cSpr, room.cauldron.x - 4, room.cauldron.y - 6, 40, 36, true);
    }

    // Prisoner Wizard
    if (room.prisoner) {
      const gateOpen = this.unlockedGates.has(room.id);
      const freed = this.rescuedWizardRooms.has(room.id);
      const wSpr = getSpriteDrawable(`wizard_${room.prisoner.wizardColor}`);
      const bob = freed ? Math.sin(this.worldTime * 3) * 2 : gateOpen ? Math.sin(this.worldTime * 5) * 1.5 : 0;
      this.drawSpriteFit(ctx, wSpr, room.prisoner.x - 5, room.prisoner.y - 10 + bob, 38, 44, true);

      // Gentle golden beacon when gate is open & wizard waits for Jack's touch
      if (gateOpen && !freed) {
        const pulse = Math.sin(this.worldTime * 6) * 2.5;
        const bx = room.prisoner.x + 14;
        const by = room.prisoner.y - 14 + pulse;
        ctx.fillStyle = '#FFE066';
        ctx.beginPath();
        ctx.moveTo(bx, by + 6);
        ctx.lineTo(bx - 5, by);
        ctx.lineTo(bx + 5, by);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Ground items (32x32 base, +12% larger = 36x36 for Ancient Scroll & Golden Heart)
    const jcx = this.jack.x + this.jack.w / 2;
    const jcy = this.jack.y + this.jack.h / 2;
    const items = this.roomItems.get(room.id) ?? [];
    for (const it of items) {
      if (it.consumed) continue;
      const bob = Math.sin(this.worldTime * 3 + it.bobPhase) * 2.2;
      const spr = getSpriteDrawable(it.itemId);
      const scale = this.getItemDrawScale(it.itemId);
      const box = this.getItemInteractRect(it);
      const cx = box.cx;
      const bottomY = it.y + 24;
      const cy = box.cy + bob;
      const itemColor = ITEM_META[it.itemId].color;

      // Ground contact shadow beneath item (anchors it cleanly on grass/stone)
      ctx.fillStyle = 'rgba(6, 10, 14, 0.58)';
      ctx.beginPath();
      ctx.ellipse(cx, bottomY, 12.5 * scale - bob * 0.25, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Fast dual-layer luminous magic aura (avoids heavy per-frame gradient allocations & shadowBlur)
      ctx.fillStyle = `${itemColor}24`;
      ctx.beginPath();
      ctx.arc(cx, cy, 20 * scale, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 248, 210, 0.22)';
      ctx.beginPath();
      ctx.arc(cx, cy, 11 * scale, 0, Math.PI * 2);
      ctx.fill();

      // Crisp dark separation backing without expensive Canvas2D shadowBlur
      ctx.fillStyle = 'rgba(8, 12, 16, 0.42)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 1.5, 11.5 * scale, 10.5 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      this.drawSpriteFit(ctx, spr, box.x, box.y + bob, box.w, box.h, true);

      // Subtle orbiting magic sparkles & specular diamond glint
      for (let spIdx = 0; spIdx < 3; spIdx++) {
        const ang = this.worldTime * 2.1 + it.bobPhase + spIdx * 2.1;
        const sx = cx + Math.cos(ang) * ((14 + spIdx * 2) * scale);
        const sy = cy + Math.sin(ang * 1.3) * (12 * scale) - 2;
        const sa = 0.45 + 0.45 * Math.sin(this.worldTime * 4 + spIdx * 1.7);
        ctx.fillStyle = spIdx === 0 ? `rgba(255, 250, 200, ${sa.toFixed(2)})` : `${itemColor}`;
        ctx.globalAlpha = sa;
        ctx.beginPath();
        ctx.arc(sx, sy, spIdx === 0 ? 1.6 : 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const glintPulse = 0.45 + 0.55 * Math.abs(Math.sin(this.worldTime * 3.8 + it.bobPhase));
      const gx = cx + 12 * scale;
      const gy = cy - 12 * scale;
      const gs = 3.2 * glintPulse;
      ctx.save();
      ctx.fillStyle = `rgba(255, 252, 220, ${(0.88 * glintPulse).toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(gx, gy - gs);
      ctx.lineTo(gx + gs * 0.35, gy - gs * 0.35);
      ctx.lineTo(gx + gs, gy);
      ctx.lineTo(gx + gs * 0.35, gy + gs * 0.35);
      ctx.lineTo(gx, gy + gs);
      ctx.lineTo(gx - gs * 0.35, gy + gs * 0.35);
      ctx.lineTo(gx - gs, gy);
      ctx.lineTo(gx - gs * 0.35, gy - gs * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Short item name badge above the item when Jack is nearby
      const distToJack = Math.hypot(cx - jcx, cy - jcy);
      if (this.rectsOverlap(this.jack, box, 24) || distToJack < 62) {
        const label = ITEM_META[it.itemId].name;
        ctx.save();
        ctx.font = 'bold 9px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        const tw = ctx.measureText(label).width;
        const pw = tw + 10;
        const px = Math.max(6, Math.min(GAME_WIDTH - pw - 6, cx - pw / 2));
        const py = Math.max(6, box.y - 16 + bob);
        ctx.fillStyle = 'rgba(18, 24, 30, 0.9)';
        ctx.beginPath();
        ctx.roundRect(px, py, pw, 14, 4);
        ctx.fill();
        ctx.strokeStyle = itemColor;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#FFF6CC';
        ctx.fillText(label, px + pw / 2, py + 10);
        ctx.restore();
      }
    }

    // Monsters (balanced 85%-130% of Jack's height per MONSTER_META)
    const monsters = this.roomMonsters.get(room.id) ?? [];
    for (const m of monsters) {
      if (!m.alive) continue;
      const meta = MONSTER_META[m.type];
      const spr = getSpriteDrawable(m.type);
      const isFlying = meta.flying;
      const bob = isFlying ? Math.sin(m.phase * 1.6) * 2.8 : 0;

      // Proportional ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(m.x + m.w / 2, m.y + m.h + 1, m.w * 0.42, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Aggro / lunge telegraph rim aura
      if (m.alert || (m.lungeTimer ?? 0) > 0) {
        const isLunging = (m.lungeTimer ?? 0) > 0;
        const auraR = Math.max(meta.drawW, meta.drawH) * 0.65;
        const ag = ctx.createRadialGradient(
          m.x + m.w / 2,
          m.y + m.h / 2 + bob,
          4,
          m.x + m.w / 2,
          m.y + m.h / 2 + bob,
          auraR
        );
        ag.addColorStop(0, `${meta.accent}${isLunging ? '66' : '3D'}`);
        ag.addColorStop(1, `${meta.accent}00`);
        ctx.fillStyle = ag;
        ctx.beginPath();
        ctx.arc(m.x + m.w / 2, m.y + m.h / 2 + bob, auraR, 0, Math.PI * 2);
        ctx.fill();
      }

      const drawX = m.x + (m.w - meta.drawW) / 2;
      if (isFlying) {
        const drawY = m.y + (m.h - meta.drawH) / 2 + bob;
        this.drawSpriteFit(ctx, spr, drawX, drawY, meta.drawW, meta.drawH, false, m.facing === -1);
      } else {
        const drawY = m.y + m.h - meta.drawH;
        this.drawSpriteFit(ctx, spr, drawX, drawY, meta.drawW, meta.drawH, true, m.facing === -1);
      }
    }

    // Final Boss (~2.35x Jack's height = 112x94px); also stays visible dissolving during defeat cutscene
    if (room.isBossRoom && (!this.bossDefeated || this.phase === 'BOSS_DEFEAT_CUTSCENE')) {
      const bSpr = getSpriteDrawable('final_boss');
      const isDissolving = this.phase === 'BOSS_DEFEAT_CUTSCENE';
      const bob = isDissolving ? 0 : Math.sin(this.boss.phase * 2) * 3.5;
      const jitterX = isDissolving ? Math.sin(this.cutsceneTimer * 48) * 3.5 : 0;
      const bossAlpha = isDissolving ? Math.max(0, 1 - this.cutsceneTimer / 2.7) : 1;
      const bcx = this.boss.x + this.boss.w / 2;
      const bcy = this.boss.y + this.boss.h / 2 + bob;

      ctx.save();
      ctx.globalAlpha = bossAlpha;
      const bg = ctx.createRadialGradient(bcx, bcy, 12, bcx, bcy, 66);
      bg.addColorStop(0, isDissolving ? 'rgba(255, 224, 102, 0.48)' : 'rgba(255, 59, 78, 0.36)');
      bg.addColorStop(1, 'rgba(255, 59, 78, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bcx, bcy, 66, 0, Math.PI * 2);
      ctx.fill();

      this.drawSpriteFit(ctx, bSpr, this.boss.x - 14 + jitterX, this.boss.y - 5 + bob, 112, 94, false);
      ctx.restore();
    }

    // Wizard Jack
    const jackKey =
      this.jack.state === 'FLY_LEFT'
        ? 'jack_fly_left'
        : this.jack.state === 'FLY_RIGHT'
        ? 'jack_fly_right'
        : this.jack.state === 'EATS'
        ? 'jack_eats'
        : this.jack.state === 'DEFEATED'
        ? 'jack_defeated'
        : 'jack_idle';

    const jSpr = getSpriteDrawable(jackKey);
    const jBob = this.jack.state === 'IDLE' ? Math.sin(this.jack.bobTime * 3.5) * 2 : 0;

    // Subtle shadow beneath Jack
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(this.jack.x + this.jack.w / 2, this.jack.y + this.jack.h + 1, 11, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (this.jack.state === 'DEFEATED') {
      this.drawSpriteFit(ctx, jSpr, this.jack.x - 10, this.jack.y - 2, 46, 30, true);
    } else if (this.jack.state === 'FLY_LEFT' || this.jack.state === 'FLY_RIGHT') {
      this.drawSpriteFit(ctx, jSpr, this.jack.x - 10, this.jack.y - 4 + jBob, 44, 36, false);
    } else if (this.jack.state === 'EATS') {
      this.drawSpriteFit(ctx, jSpr, this.jack.x - 10, this.jack.y - 12 + jBob, 44, 40, true);
    } else {
      this.drawSpriteFit(ctx, jSpr, this.jack.x - 7, this.jack.y - 12 + jBob, 38, 40, true);
    }

    // Held item floating cleanly above Jack (25x25px, or 28x28px for Scroll & Golden Heart)
    if (this.jack.heldItem && this.jack.state !== 'DEFEATED') {
      const hSpr = getSpriteDrawable(this.jack.heldItem);
      const hSize = Math.round(25 * this.getItemDrawScale(this.jack.heldItem));
      const hcx = this.jack.x + 12;
      const hcy = this.jack.y + jBob - hSize / 2 - 7;
      ctx.fillStyle = 'rgba(10, 14, 20, 0.45)';
      ctx.beginPath();
      ctx.arc(hcx, hcy + 1, hSize * 0.48, 0, Math.PI * 2);
      ctx.fill();
      this.drawSpriteFit(
        ctx,
        hSpr,
        hcx - hSize / 2,
        this.jack.y + jBob - hSize - 7,
        hSize,
        hSize,
        false
      );
    }
  }

  private renderLayer4Effects(ctx: CanvasRenderingContext2D, room: RoomDef): void {
    // Ambient golden forest motes (lightweight layered orbs without per-frame gradient allocations)
    for (let i = 0; i < 8; i++) {
      const mx = ((i * 89 + this.worldTime * 14) % (GAME_WIDTH - 40)) + 20;
      const my = 120 + Math.sin(this.worldTime * 1.3 + i * 2) * 65 + (i % 3) * 35;
      ctx.fillStyle = 'rgba(244, 196, 78, 0.22)';
      ctx.beginPath();
      ctx.arc(mx, my, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 244, 180, 0.72)';
      ctx.beginPath();
      ctx.arc(mx, my, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cauldron steam & sparkles
    if (room.cauldron) {
      const cx = room.cauldron.x + 16;
      const cy = room.cauldron.y;
      for (let i = 0; i < 3; i++) {
        const t = (this.worldTime * 0.9 + i * 0.33) % 1;
        ctx.fillStyle = `rgba(255, 228, 122, ${(1 - t).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(cx + Math.sin(t * 6 + i) * 5, cy - t * 20, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Projectiles (smooth glowing fireballs)
    for (const pr of this.projectiles) {
      const pg = ctx.createRadialGradient(pr.x, pr.y, 1, pr.x, pr.y, pr.radius * 2);
      pg.addColorStop(0, '#FFF8BA');
      pg.addColorStop(0.5, pr.color);
      pg.addColorStop(1, 'rgba(255, 59, 78, 0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.radius * 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Particles
    for (const p of this.particles) {
      const a = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Floating texts
    ctx.font = 'bold 10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    for (const ft of this.floatingTexts) {
      const a = Math.max(0, Math.min(1, ft.life / ft.maxLife));
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(14, 18, 24, 0.92)';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;
  }

  private renderLayer5DebugOverlay(ctx: CanvasRenderingContext2D, room: RoomDef): void {
    ctx.strokeStyle = 'rgba(159, 227, 235, 0.18)';
    ctx.lineWidth = 0.75;
    for (let x = 0; x <= GAME_WIDTH; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, GAME_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y <= GAME_HEIGHT; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(GAME_WIDTH, y);
      ctx.stroke();
    }

    ctx.font = '8px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(244, 196, 78, 0.75)';
    for (let x = 0; x < GAME_WIDTH; x += 64) {
      ctx.fillText(`${x}`, x + 2, 9);
    }
    for (let y = 32; y < GAME_HEIGHT; y += 64) {
      ctx.fillText(`${y}`, 2, y + 9);
    }

    ctx.strokeStyle = '#62C466';
    for (const p of room.platforms) {
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    }
    ctx.strokeStyle = '#4DB6F5';
    for (const wz of room.waterZones ?? []) {
      ctx.strokeRect(wz.x, wz.y, wz.w, wz.h);
      ctx.fillStyle = '#9FE3EB';
      ctx.fillText('WATER', wz.x + 4, wz.y + 10);
    }
    ctx.strokeStyle = '#7CE8FF';
    for (const wf of room.waterfalls ?? []) {
      ctx.strokeRect(wf.x, wf.y, wf.w, wf.h);
      ctx.fillStyle = '#CFF5FF';
      ctx.fillText('WF', wf.x + 3, wf.y + 10);
    }
    ctx.strokeStyle = '#C274E8';
    for (const d of room.doors) {
      ctx.strokeRect(d.x, d.y, 44, 52);
      ctx.fillStyle = '#E8C4FF';
      ctx.fillText(`→R${d.targetRoomId}`, d.x + 2, d.y - 3);
    }
    ctx.strokeStyle = '#FF5252';
    for (const m of this.roomMonsters.get(room.id) ?? []) {
      if (m.alive) ctx.strokeRect(m.x, m.y, m.w, m.h);
    }
    ctx.strokeStyle = '#FFE066';
    ctx.strokeRect(this.jack.x, this.jack.y, this.jack.w, this.jack.h);
  }

  private renderAsgard(ctx: CanvasRenderingContext2D): void {
    const customAsgard = getCustomSpriteIfLoaded('asgard_bg');
    if (customAsgard) {
      const scale = Math.max(GAME_WIDTH / customAsgard.width, GAME_HEIGHT / customAsgard.height);
      const dw = customAsgard.width * scale;
      const dh = customAsgard.height * scale;
      ctx.drawImage(customAsgard, (GAME_WIDTH - dw) / 2, (GAME_HEIGHT - dh) / 2, dw, dh);
    } else {
      // Smooth celestial twilight gradient sky of Asgard
      const sky = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
      sky.addColorStop(0, '#16112E');
      sky.addColorStop(0.5, '#34245C');
      sky.addColorStop(1, '#704B96');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      // Radiant ascending sky beam
      const beamAlpha = this.phase === 'ASCENSION_CUTSCENE' ? 0.36 : 0.18;
      const beam = ctx.createLinearGradient(256, 0, 384, 0);
      beam.addColorStop(0, 'rgba(255, 224, 102, 0)');
      beam.addColorStop(0.5, `rgba(255, 224, 102, ${beamAlpha})`);
      beam.addColorStop(1, 'rgba(255, 224, 102, 0)');
      ctx.fillStyle = beam;
      ctx.fillRect(230, 0, 180, GAME_HEIGHT);

      // Soft circular stars
      for (const s of this.stars) {
        ctx.fillStyle = 'rgba(255, 236, 150, 0.85)';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Golden celestial cloud terrace
    const cloudGrad = ctx.createLinearGradient(0, 310, 0, GAME_HEIGHT);
    cloudGrad.addColorStop(0, '#FFE08A');
    cloudGrad.addColorStop(0.25, '#D4B2FA');
    cloudGrad.addColorStop(1, '#4C3370');
    ctx.fillStyle = cloudGrad;
    ctx.beginPath();
    ctx.moveTo(0, GAME_HEIGHT);
    ctx.lineTo(0, 322);
    for (let x = 0; x <= GAME_WIDTH; x += 64) {
      ctx.quadraticCurveTo(x + 32, 308, x + 64, 322);
    }
    ctx.lineTo(GAME_WIDTH, GAME_HEIGHT);
    ctx.closePath();
    ctx.fill();

    // 8 stone pillars (4 left, 4 right) + 8 Rescued Wizards
    const pillarXs = [54, 112, 170, 228, 384, 442, 500, 558];
    const ascY = this.phase === 'ASCENSION_CUTSCENE' || this.phase === 'VICTORY' ? -this.ascensionOffset : 0;

    pillarXs.forEach((pxX, i) => {
      const pg = ctx.createLinearGradient(pxX, 256, pxX + 28, 316);
      pg.addColorStop(0, '#7E72A3');
      pg.addColorStop(1, '#393252');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.roundRect(pxX, 260, 28, 56, 3);
      ctx.fill();
      ctx.fillStyle = '#F4C44E';
      ctx.beginPath();
      ctx.roundRect(pxX - 3, 256, 34, 6, 3);
      ctx.fill();

      const wColor = ALL_WIZARD_COLORS[i];
      const spr = getSpriteDrawable(`wizard_${wColor}`);
      const bob = Math.sin(this.worldTime * 3 + i) * 2;
      this.drawSpriteFit(ctx, spr, pxX - 4, 214 + bob + ascY, 36, 42, true);
    });

    // Central Golden Pedestal
    const pedG = ctx.createLinearGradient(280, 266, 360, 316);
    pedG.addColorStop(0, '#FFE680');
    pedG.addColorStop(0.3, '#C98F22');
    pedG.addColorStop(1, '#614311');
    ctx.fillStyle = pedG;
    ctx.beginPath();
    ctx.roundRect(284, 272, 72, 44, 5);
    ctx.fill();
    ctx.fillStyle = '#FFF29C';
    ctx.beginPath();
    ctx.roundRect(276, 266, 88, 9, 4);
    ctx.fill();

    // Wizard Jack
    const jackKey =
      this.jack.state === 'FLY_LEFT'
        ? 'jack_fly_left'
        : this.jack.state === 'FLY_RIGHT'
        ? 'jack_fly_right'
        : 'jack_idle';
    const jSpr = getSpriteDrawable(jackKey);
    const drawY =
      this.phase === 'ASCENSION_CUTSCENE' || this.phase === 'VICTORY'
        ? 226 + ascY
        : this.jack.y - 10;
    const drawX =
      this.phase === 'ASCENSION_CUTSCENE' || this.phase === 'VICTORY'
        ? 301
        : this.jack.x - 7;
    this.drawSpriteFit(ctx, jSpr, drawX, drawY, 38, 40, true);

    // Particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Editor canvas click interaction
  public handleEditorClick(canvasX: number, canvasY: number): void {
    if (!this.editorActive) return;
    const room = this.levels[this.currentRoomId];
    if (!room) return;
    const sx = Math.round(canvasX / 16) * 16;
    const sy = Math.round(canvasY / 16) * 16;

    if (this.editorTool === 'add_platform') {
      room.platforms.push({ x: sx, y: sy, w: 96, h: 24, style: 'moss' });
      this.addFloatingText(sx + 48, sy - 6, '+Платформа', '#78E08F');
    } else if (this.editorTool === 'move_cauldron') {
      room.cauldron = { x: sx - 16, y: sy - 28 };
      this.addFloatingText(sx, sy - 10, 'Казан переміщено', '#FFE066');
    } else if (this.editorTool === 'add_monster') {
      const uid = `m_ed_${Date.now()}`;
      const meta = MONSTER_META[this.editorPlaceMonsterType];
      const isGround = !meta.flying;
      const mon: RuntimeMonster = {
        uid,
        type: this.editorPlaceMonsterType,
        x: sx - Math.round(meta.w / 2),
        y: sy - Math.round(meta.h / 2),
        w: meta.w,
        h: meta.h,
        vx: 44,
        vy: 0,
        facing: 1,
        patrolMinX: Math.max(16, sx - 70),
        patrolMaxX: Math.min(GAME_WIDTH - meta.w - 16, sx + 70),
        homeX: sx - Math.round(meta.w / 2),
        homeY: sy - Math.round(meta.h / 2),
        alert: false,
        lungeTimer: 0,
        lungeCooldown: 1.0,
        pauseTimer: 0,
        speed: 44,
        phase: 0,
        alive: true,
      };
      if (isGround) mon.patrolMinX = Math.max(16, sx - 60);
      room.monsters.push({
        uid,
        type: this.editorPlaceMonsterType,
        x: mon.x,
        y: mon.y,
        patrolMinX: mon.patrolMinX,
        patrolMaxX: mon.patrolMaxX,
        speed: mon.speed,
      });
      const list = this.roomMonsters.get(room.id) ?? [];
      list.push(mon);
      this.roomMonsters.set(room.id, list);
      this.addFloatingText(sx, sy - 10, `+${meta.name}`, '#FF8A65');
    } else if (this.editorTool === 'add_item') {
      const uid = `it_ed_${Date.now()}`;
      room.items.push({ uid, itemId: this.editorPlaceItemId, x: sx - 11, y: sy - 11 });
      const list = this.roomItems.get(room.id) ?? [];
      list.push({
        uid,
        itemId: this.editorPlaceItemId,
        x: sx - 11,
        y: sy - 11,
        roomId: room.id,
        consumed: false,
        bobPhase: 0,
      });
      this.roomItems.set(room.id, list);
      this.addFloatingText(sx, sy - 10, `+${ITEM_META[this.editorPlaceItemId].name}`, '#FFE066');
    } else if (this.editorTool === 'delete') {
      // Remove closest item, monster, or platform at click
      const items = this.roomItems.get(room.id) ?? [];
      const itIdx = items.findIndex((it) => {
        if (it.consumed) return false;
        const box = this.getItemInteractRect(it);
        return Math.hypot(box.cx - canvasX, box.cy - canvasY) < 22;
      });
      if (itIdx >= 0) {
        const uid = items[itIdx].uid;
        items.splice(itIdx, 1);
        room.items = room.items.filter((i) => i.uid !== uid);
        this.addFloatingText(canvasX, canvasY, 'Предмет видалено', '#FF6B6B');
        return;
      }
      const mons = this.roomMonsters.get(room.id) ?? [];
      const mIdx = mons.findIndex((m) => m.alive && Math.hypot(m.x + m.w / 2 - canvasX, m.y + m.h / 2 - canvasY) < 26);
      if (mIdx >= 0) {
        const uid = mons[mIdx].uid;
        mons.splice(mIdx, 1);
        room.monsters = room.monsters.filter((m) => m.uid !== uid);
        this.addFloatingText(canvasX, canvasY, 'Монстра видалено', '#FF6B6B');
        return;
      }
      const pIdx = room.platforms.findIndex(
        (p) => canvasX >= p.x && canvasX <= p.x + p.w && canvasY >= p.y && canvasY <= p.y + p.h
      );
      if (pIdx >= 0 && room.platforms.length > 1) {
        room.platforms.splice(pIdx, 1);
        this.addFloatingText(canvasX, canvasY, 'Платформу видалено', '#FF6B6B');
      }
    }
  }
}
