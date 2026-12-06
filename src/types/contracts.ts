export type LuluExpression =
  | 'normal'
  | 'smile'
  | 'surprised'
  | 'shy'
  | 'jitome'
  | 'excited'
  | 'gentle';

export type LuluOutfitId =
  | 'pastel-lolita-dealer'
  | 'magical-starlight-dress'
  | 'aurora-cradle-gown';

export type CabinetSkinId =
  | 'pastel-confectionery'
  | 'moonlight-observatory'
  | 'dawn-prism-cradle';

export type BackgroundStagePhase = 1 | 2 | 3 | 4;

export type UpgradeId =
  | 'coinValue'
  | 'specialRate'
  | 'pusherSpeedRange'
  | 'multiDrop'
  | 'autoDropSpeed'
  | 'feverDuration';

export type StorageBackendType = 'indexeddb' | 'localstorage' | 'memory';

export type DialogueTrigger =
  | 'title_call'
  | 'tap_greeting'
  | 'big_win'
  | 'sweet_tower_collapse'
  | 'fever_start'
  | 'outfit_change'
  | 'offline_return'
  | 'diary_milestone';

export interface UpgradeSpec {
  readonly id: UpgradeId;
  readonly nameJa: string;
  readonly descriptionJa: string;
  readonly icon: string;
  readonly baseCost: number;
  readonly costGrowthFactor: number;
  readonly maxLevel: number | null;
  computeEffect(level: number): number;
  formatEffectJa(level: number): string;
}

export interface CollectionItem {
  readonly id: string; // 'col-01' .. 'col-24'+ (>= 24)
  readonly index: number;
  readonly nameJa: string;
  readonly category: 'sweets' | 'starlight' | 'unicorn' | 'apparatus';
  readonly rarity: 1 | 2 | 3 | 4 | 5;
  readonly iconAsset: string; // Relative path passed to assetUrl()
  readonly surfaceFlavorJa: string;
  readonly deepTruthFlavorJa: string;
  readonly passiveCoinBonusPct: number;
  readonly acquisitionHintJa: string;
}

export type SpecialCoinEffectType =
  | 'coin_burst'
  | 'fever_charge'
  | 'spawn_sweet_tower'
  | 'spawn_capsule'
  | 'wand_starlight_wave'
  | 'coin_rain'
  | 'value_buff';

export interface SpecialCoinSpec {
  readonly id: string; // 'sc-01' .. 'sc-10'+ (>= 10)
  readonly index: number;
  readonly nameJa: string;
  readonly iconAsset: string; // Relative path passed to assetUrl()
  readonly colorHex: string;
  readonly emissiveHex: string;
  readonly baseMultiplier: number;
  readonly effectType: SpecialCoinEffectType;
  readonly effectMagnitude: number;
  readonly spawnWeight: number;
  readonly surfaceFlavorJa: string;
  readonly deepTruthFlavorJa: string;
}

export interface DiaryUnlockCondition {
  readonly type:
    | 'lifetime_coins'
    | 'collection_count'
    | 'special_coin_types'
    | 'fever_count'
    | 'sweet_tower_count'
    | 'total_upgrade_levels';
  readonly threshold: number;
  readonly descriptionJa: string;
}

export interface DiaryEntry {
  readonly id: string; // 'diary-01' .. 'diary-12' (== 12)
  readonly chapterNumber: number; // 1 .. 12
  readonly titleJa: string;
  readonly unlockCondition: DiaryUnlockCondition;
  readonly bodyJa: string;
  readonly luluNoteJa: string;
}

export interface ChannelAudioSetting {
  enabled: boolean;
  volume: number; // 0.0 .. 1.0
}

export interface AudioSettings {
  bgm: ChannelAudioSetting;
  se: ChannelAudioSetting;
  voice: ChannelAudioSetting;
}

export interface PersistedSaveData {
  schemaVersion: 1;
  sugarCoins: number;
  lifetimeCoins: number;
  totalDroppedCoins: number;
  totalFeverCount: number;
  totalSweetTowersCollected: number;
  feverGauge: number; // 0 .. 100
  autoDropEnabled: boolean;
  upgrades: Record<UpgradeId, number>;
  collectedCounts: Record<string, number>;
  specialCoinCounts: Record<string, number>;
  unlockedDiaryIds: string[];
  readDiaryIds: string[];
  unlockedOutfits: LuluOutfitId[];
  currentOutfit: LuluOutfitId;
  unlockedCabinetSkins: CabinetSkinId[];
  currentCabinetSkin: CabinetSkinId;
  audioSettings: AudioSettings;
  debugModeEnabled: boolean;
  lastActiveTimestamp: number;
}

export interface OfflineRewardSummary {
  elapsedSeconds: number;
  earnedSugarCoins: number;
  bonusCollectionId: string | null;
}

export interface GameState extends PersistedSaveData {
  hasStartedFromTitle: boolean;
  isHydrated: boolean;
  storageBackend: StorageBackendType;
  isFever: boolean;
  feverRemainingSeconds: number;
  activeCoinBodies: number;
  activeSweetBodies: number;
  currentExpression: LuluExpression;
  activeDialogueText: string;
  isLuluSpeaking: boolean;
  pendingOfflineReward: OfflineRewardSummary | null;

  getBackgroundStagePhase(): BackgroundStagePhase;
  startGame(): void;
  recordCoinDropped(count: number): void;
  awardCollectedCoin(baseMultiplier: number, specialCoinId?: string): number;
  awardCollectionItem(collectionId: string): void;
  chargeFever(delta: number): void;
  triggerFever(force?: boolean): void;
  tickRuntimeTimers(dtSeconds: number): void;
  purchaseUpgrade(id: UpgradeId): boolean;
  setAutoDrop(enabled: boolean): void;
  equipOutfit(id: LuluOutfitId): boolean;
  unlockCosmeticWithCoins(kind: 'outfit' | 'skin', id: string): boolean;
  equipCabinetSkin(id: CabinetSkinId): boolean;
  markDiaryRead(diaryId: string): void;
  updateAudioChannel(
    channel: keyof AudioSettings,
    patch: Partial<ChannelAudioSetting>,
  ): void;
  claimOfflineReward(): void;
  exportSaveJson(): string;
  importSaveJson(rawJson: string): { ok: true } | { ok: false; errorJa: string };

  setDebugMode(enabled: boolean): void;
  debugAddCoins(amount: number): void;
  debugUnlockAll(): void;
  debugResetProgress(): Promise<void>;
}

export interface PhysicsStepCallbacks {
  onCoinCollected(payload: {
    denominationMultiplier: number;
    specialCoinId?: string;
    worldPos: { x: number; y: number; z: number };
  }): void;
  onSweetItemCollected(payload: {
    collectionId: string;
    jackpotMultiplier: number;
    worldPos: { x: number; y: number; z: number };
  }): void;
  onCoinGutterLost(): void;
  onCoinClink(intensity: number): void;
  onEntityCountsChanged(activeCoins: number, activeSweets: number): void;
}

export interface PhysicsEngineConfig {
  pusherSpeedLevel: number;
  pusherRangeLevel: number;
  multiDropCount: number;
  specialCoinRateLevel: number;
  sideWallsActive: boolean;
  backgroundStagePhase: BackgroundStagePhase;
  cabinetSkin: CabinetSkinId;
}

export interface PhysicsEngineAPI {
  init(canvas: HTMLCanvasElement, callbacks: PhysicsStepCallbacks): Promise<void>;
  updateConfig(config: Partial<PhysicsEngineConfig>): void;
  dropCoinsAtNormalizedX(normalizedX: number): number;
  castMagicWand(): void;
  spawnSweetTower(forcedCollectionId?: string): void;
  spawnSpecialCoin(specialCoinId?: string): void;
  resetTableToInitialSeed(): void;
  resize(width: number, height: number): void;
  getMetrics(): {
    activeCoinBodies: number;
    activeSweetBodies: number;
    sideWallsActive: boolean;
  };
  dispose(): void;
}

export type SfxId =
  | 'coin_drop'
  | 'coin_clink'
  | 'coin_win'
  | 'special_win'
  | 'sweet_collapse'
  | 'magic_wand'
  | 'fever_start'
  | 'upgrade_buy'
  | 'unlock_chime'
  | 'ui_tap';

export interface AudioEngineAPI {
  initManifest(): Promise<void>;
  unlockAudio(): Promise<boolean>;
  applySettings(settings: AudioSettings): void;
  setBgmMode(mode: 'none' | 'normal' | 'fever'): void;
  playSfx(id: SfxId, pitchVariance?: number): void;
  playVoiceLine(params: {
    voiceId: string;
    emotion: LuluExpression;
    durationHintMs?: number;
    onAmplitude?: (normalizedAmp: number) => void;
    onEnded?: () => void;
  }): void;
  stopVoice(): void;
  dispose(): void;
}

export interface GameDebugStateSnapshot {
  sugarCoins: number;
  lifetimeCoins: number;
  isFever: boolean;
  sideWallsActive: boolean;
  activeCoinBodies: number;
  activeSweetBodies: number;
  backgroundStagePhase: BackgroundStagePhase;
  currentOutfit: LuluOutfitId;
  currentCabinetSkin: CabinetSkinId;
  currentExpression: LuluExpression;
  unlockedCollectionIds: string[];
  unlockedSpecialCoinIds: string[];
  unlockedDiaryIds: string[];
  upgrades: Record<UpgradeId, number>;
  audioSettings: AudioSettings;
  storageBackend: StorageBackendType;
}

export interface GameDebugBridge {
  getStateSnapshot(): GameDebugStateSnapshot;
  dropCoin(normalizedX?: number): void;
  useMagicWand(): void;
  addCoins(amount: number): void;
  forceFever(): void;
  spawnSweets(): void;
  unlockAll(): void;
  simulateOffline(seconds: number): void;
  resetProgress(): Promise<void>;
}

declare global {
  interface Window {
    __GAME_DEBUG__?: GameDebugBridge;
  }
}
