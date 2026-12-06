import { create } from 'zustand';
import {
  ALL_CABINET_SKIN_IDS,
  ALL_OUTFIT_IDS,
  CABINET_SKIN_MAP,
  COLLECTION_ITEMS,
  COLLECTION_MAP,
  computeBackgroundStagePhase,
  computeTotalCollectionBonusPct,
  DIARY_ENTRIES,
  DIARY_MAP,
  evaluateUnlockedDiaryIds,
  getUpgradeCost,
  LULU_OUTFIT_MAP,
  pickLuluDialogue,
  SPECIAL_COIN_MAP,
  SPECIAL_COINS,
  UPGRADE_MAP,
} from '../data';
import type {
  AudioSettings,
  BackgroundStagePhase,
  CabinetSkinId,
  ChannelAudioSetting,
  DialogueTrigger,
  GameDebugStateSnapshot,
  GameState,
  LuluExpression,
  LuluOutfitId,
  PersistedSaveData,
  StorageBackendType,
  UpgradeId,
} from '../types/contracts';
import { calculateOfflineReward } from './offlineProgress';
import {
  cancelPendingSave,
  clearAllPersistedStorage,
  createInitialSaveData,
  loadPersistedSave,
  savePersistedDataNow,
  scheduleDebouncedSave,
  validateAndParseSaveJson,
} from './storageAdapter';

const MAX_SAFE_COIN_VALUE = 1e300;
const VALUE_BUFF_DURATION_SECONDS = 15;
const BIG_WIN_MULTIPLIER_THRESHOLD = 10;

export interface GameStoreHelpers {
  readonly activeVoiceId: string;
  readonly activeValueBuffMultiplier: number;
  readonly valueBuffRemainingSeconds: number;
  setEntityCounts(activeCoins: number, activeSweets: number): void;
  setLuluDialogue(
    trigger: DialogueTrigger,
    overrideTextJa?: string,
    overrideExpression?: LuluExpression,
  ): string;
  stopLuluSpeaking(): void;
  simulateOfflineSeconds(seconds: number): void;
  getDebugSnapshot(sideWallsOverride?: boolean): GameDebugStateSnapshot;
}

export type ExtendedGameState = GameState & GameStoreHelpers;

let speakingTimerSeconds = 0;

function clampCoins(value: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return Math.min(value, MAX_SAFE_COIN_VALUE);
}

function extractPersistedSaveData(state: GameState): PersistedSaveData {
  return {
    schemaVersion: 1,
    sugarCoins: state.sugarCoins,
    lifetimeCoins: state.lifetimeCoins,
    totalDroppedCoins: state.totalDroppedCoins,
    totalFeverCount: state.totalFeverCount,
    totalSweetTowersCollected: state.totalSweetTowersCollected,
    feverGauge: state.feverGauge,
    autoDropEnabled: state.autoDropEnabled,
    upgrades: { ...state.upgrades },
    collectedCounts: { ...state.collectedCounts },
    specialCoinCounts: { ...state.specialCoinCounts },
    unlockedDiaryIds: [...state.unlockedDiaryIds],
    readDiaryIds: [...state.readDiaryIds],
    unlockedOutfits: [...state.unlockedOutfits],
    currentOutfit: state.currentOutfit,
    unlockedCabinetSkins: [...state.unlockedCabinetSkins],
    currentCabinetSkin: state.currentCabinetSkin,
    audioSettings: {
      bgm: { ...state.audioSettings.bgm },
      se: { ...state.audioSettings.se },
      voice: { ...state.audioSettings.voice },
    },
    debugModeEnabled: state.debugModeEnabled,
    lastActiveTimestamp: state.lastActiveTimestamp,
  };
}

function syncMilestoneCosmetics(
  unlockedDiaryCount: number,
  currentOutfits: readonly LuluOutfitId[],
  currentSkins: readonly CabinetSkinId[],
): {
  unlockedOutfits: LuluOutfitId[];
  unlockedCabinetSkins: CabinetSkinId[];
} {
  const outfitSet = new Set<LuluOutfitId>(currentOutfits);
  outfitSet.add('pastel-lolita-dealer');
  for (const id of ALL_OUTFIT_IDS) {
    const spec = LULU_OUTFIT_MAP[id];
    if (spec.milestoneDiaryCount > 0 && unlockedDiaryCount >= spec.milestoneDiaryCount) {
      outfitSet.add(id);
    }
  }

  const skinSet = new Set<CabinetSkinId>(currentSkins);
  skinSet.add('pastel-confectionery');
  for (const id of ALL_CABINET_SKIN_IDS) {
    const spec = CABINET_SKIN_MAP[id];
    if (spec.milestoneDiaryCount > 0 && unlockedDiaryCount >= spec.milestoneDiaryCount) {
      skinSet.add(id);
    }
  }

  return {
    unlockedOutfits: Array.from(outfitSet),
    unlockedCabinetSkins: Array.from(skinSet),
  };
}

const initialSave = createInitialSaveData();
const initialGreeting = pickLuluDialogue('title_call', 1);

export const useGameStore = create<ExtendedGameState>()((set, get) => {
  const queueSave = () => {
    scheduleDebouncedSave(
      () => extractPersistedSaveData(get()),
      200,
      (backend: StorageBackendType) => {
        if (get().storageBackend !== backend) {
          set({ storageBackend: backend });
        }
      },
    );
  };

  return {
    ...initialSave,
    hasStartedFromTitle: false,
    isHydrated: false,
    storageBackend: 'indexeddb',
    isFever: false,
    feverRemainingSeconds: 0,
    activeCoinBodies: 0,
    activeSweetBodies: 0,
    currentExpression: initialGreeting.expression,
    activeDialogueText: initialGreeting.textJa,
    isLuluSpeaking: false,
    pendingOfflineReward: null,

    activeVoiceId: initialGreeting.voiceId,
    activeValueBuffMultiplier: 1,
    valueBuffRemainingSeconds: 0,

    getBackgroundStagePhase(): BackgroundStagePhase {
      return computeBackgroundStagePhase(get().unlockedDiaryIds.length);
    },

    startGame(): void {
      const phase = get().getBackgroundStagePhase();
      const line = pickLuluDialogue('title_call', phase, get().activeVoiceId);
      speakingTimerSeconds = line.durationHintMs / 1000;
      set({
        hasStartedFromTitle: true,
        currentExpression: line.expression,
        activeDialogueText: line.textJa,
        activeVoiceId: line.voiceId,
        isLuluSpeaking: true,
        lastActiveTimestamp: Date.now(),
      });
      queueSave();
    },

    recordCoinDropped(count: number): void {
      // Zero-Lock Coin Drop (F-10, E-01): NEVER deducts sugarCoins and NEVER blocks when sugarCoins === 0
      if (!Number.isFinite(count) || count <= 0) {
        return;
      }
      const dropped = Math.max(1, Math.floor(count));
      set((state) => ({
        totalDroppedCoins: clampCoins(state.totalDroppedCoins + dropped),
        lastActiveTimestamp: Date.now(),
      }));
      queueSave();
    },

    awardCollectedCoin(baseMultiplier: number, specialCoinId?: string): number {
      const state = get();
      const safeBase =
        Number.isFinite(baseMultiplier) && baseMultiplier > 0 ? baseMultiplier : 1;
      const specialSpec =
        specialCoinId && Object.prototype.hasOwnProperty.call(SPECIAL_COIN_MAP, specialCoinId)
          ? SPECIAL_COIN_MAP[specialCoinId]
          : undefined;

      let nextValueBuffMult = state.activeValueBuffMultiplier;
      let nextValueBuffSeconds = state.valueBuffRemainingSeconds;

      if (specialSpec?.effectType === 'value_buff') {
        nextValueBuffMult = Math.max(nextValueBuffMult, specialSpec.effectMagnitude);
        nextValueBuffSeconds = VALUE_BUFF_DURATION_SECONDS;
      }

      const coinValueUpgrade = UPGRADE_MAP.coinValue.computeEffect(
        state.upgrades.coinValue,
      );
      const collectionBonusFactor =
        1 + computeTotalCollectionBonusPct(state.collectedCounts) / 100;

      const effectiveMultiplier =
        safeBase * (specialSpec ? specialSpec.baseMultiplier : 1);
      let rawPayout =
        effectiveMultiplier *
        coinValueUpgrade *
        collectionBonusFactor *
        nextValueBuffMult;

      if (specialSpec?.effectType === 'coin_burst') {
        rawPayout +=
          specialSpec.effectMagnitude *
          coinValueUpgrade *
          collectionBonusFactor *
          nextValueBuffMult;
      }

      const payout = !Number.isFinite(rawPayout)
        ? MAX_SAFE_COIN_VALUE
        : Math.min(MAX_SAFE_COIN_VALUE, Math.max(1, Math.round(rawPayout)));

      const nextSugarCoins = clampCoins(state.sugarCoins + payout);
      const nextLifetimeCoins = clampCoins(state.lifetimeCoins + payout);

      const nextSpecialCoinCounts = specialSpec
        ? {
            ...state.specialCoinCounts,
            [specialSpec.id]: (state.specialCoinCounts[specialSpec.id] ?? 0) + 1,
          }
        : state.specialCoinCounts;

      let nextFeverGauge = state.feverGauge;
      let nextIsFever = state.isFever;
      let nextFeverRemaining = state.feverRemainingSeconds;
      let nextTotalFeverCount = state.totalFeverCount;

      if (specialSpec?.effectType === 'fever_charge') {
        nextFeverGauge = Math.min(
          100,
          Math.max(0, nextFeverGauge + specialSpec.effectMagnitude),
        );
        if (nextFeverGauge >= 100 && !nextIsFever) {
          nextIsFever = true;
          nextFeverRemaining = UPGRADE_MAP.feverDuration.computeEffect(
            state.upgrades.feverDuration,
          );
          nextFeverGauge = 0;
          nextTotalFeverCount += 1;
        }
      }

      const nextUnlockedDiaries = evaluateUnlockedDiaryIds({
        lifetimeCoins: nextLifetimeCoins,
        collectedCounts: state.collectedCounts,
        specialCoinCounts: nextSpecialCoinCounts,
        totalFeverCount: nextTotalFeverCount,
        totalSweetTowersCollected: state.totalSweetTowersCollected,
        upgrades: state.upgrades,
        existingUnlockedDiaryIds: state.unlockedDiaryIds,
      });

      const diaryJustUnlocked =
        nextUnlockedDiaries.length > state.unlockedDiaryIds.length;
      const nextPhase = computeBackgroundStagePhase(nextUnlockedDiaries.length);
      const cosmetics = syncMilestoneCosmetics(
        nextUnlockedDiaries.length,
        state.unlockedOutfits,
        state.unlockedCabinetSkins,
      );

      let nextExpression = state.currentExpression;
      let nextDialogue = state.activeDialogueText;
      let nextVoiceId = state.activeVoiceId;
      let nextSpeaking = state.isLuluSpeaking;

      if (diaryJustUnlocked) {
        const line = pickLuluDialogue('diary_milestone', nextPhase, state.activeVoiceId);
        nextExpression = line.expression;
        nextDialogue = line.textJa;
        nextVoiceId = line.voiceId;
        nextSpeaking = true;
        speakingTimerSeconds = line.durationHintMs / 1000;
      } else if (nextIsFever && !state.isFever) {
        const line = pickLuluDialogue('fever_start', nextPhase, state.activeVoiceId);
        nextExpression = line.expression;
        nextDialogue = line.textJa;
        nextVoiceId = line.voiceId;
        nextSpeaking = true;
        speakingTimerSeconds = line.durationHintMs / 1000;
      } else if (specialSpec || effectiveMultiplier >= BIG_WIN_MULTIPLIER_THRESHOLD) {
        const line = pickLuluDialogue('big_win', nextPhase, state.activeVoiceId);
        nextExpression = line.expression;
        nextDialogue = line.textJa;
        nextVoiceId = line.voiceId;
        nextSpeaking = true;
        speakingTimerSeconds = line.durationHintMs / 1000;
      }

      set({
        sugarCoins: nextSugarCoins,
        lifetimeCoins: nextLifetimeCoins,
        specialCoinCounts: nextSpecialCoinCounts,
        feverGauge: nextFeverGauge,
        isFever: nextIsFever,
        feverRemainingSeconds: nextFeverRemaining,
        totalFeverCount: nextTotalFeverCount,
        unlockedDiaryIds: nextUnlockedDiaries,
        unlockedOutfits: cosmetics.unlockedOutfits,
        unlockedCabinetSkins: cosmetics.unlockedCabinetSkins,
        activeValueBuffMultiplier: nextValueBuffMult,
        valueBuffRemainingSeconds: nextValueBuffSeconds,
        currentExpression: nextExpression,
        activeDialogueText: nextDialogue,
        activeVoiceId: nextVoiceId,
        isLuluSpeaking: nextSpeaking,
        lastActiveTimestamp: Date.now(),
      });

      queueSave();
      return payout;
    },

    awardCollectionItem(collectionId: string): void {
      if (!Object.prototype.hasOwnProperty.call(COLLECTION_MAP, collectionId)) {
        return;
      }
      const state = get();
      const nextCollectedCounts = {
        ...state.collectedCounts,
        [collectionId]: (state.collectedCounts[collectionId] ?? 0) + 1,
      };
      const nextSweetTowerCount = state.totalSweetTowersCollected + 1;

      const nextUnlockedDiaries = evaluateUnlockedDiaryIds({
        lifetimeCoins: state.lifetimeCoins,
        collectedCounts: nextCollectedCounts,
        specialCoinCounts: state.specialCoinCounts,
        totalFeverCount: state.totalFeverCount,
        totalSweetTowersCollected: nextSweetTowerCount,
        upgrades: state.upgrades,
        existingUnlockedDiaryIds: state.unlockedDiaryIds,
      });

      const diaryJustUnlocked =
        nextUnlockedDiaries.length > state.unlockedDiaryIds.length;
      const nextPhase = computeBackgroundStagePhase(nextUnlockedDiaries.length);
      const cosmetics = syncMilestoneCosmetics(
        nextUnlockedDiaries.length,
        state.unlockedOutfits,
        state.unlockedCabinetSkins,
      );

      const trigger: DialogueTrigger = diaryJustUnlocked
        ? 'diary_milestone'
        : 'sweet_tower_collapse';
      const line = pickLuluDialogue(trigger, nextPhase, state.activeVoiceId);
      speakingTimerSeconds = line.durationHintMs / 1000;

      set({
        collectedCounts: nextCollectedCounts,
        totalSweetTowersCollected: nextSweetTowerCount,
        unlockedDiaryIds: nextUnlockedDiaries,
        unlockedOutfits: cosmetics.unlockedOutfits,
        unlockedCabinetSkins: cosmetics.unlockedCabinetSkins,
        currentExpression: line.expression,
        activeDialogueText: line.textJa,
        activeVoiceId: line.voiceId,
        isLuluSpeaking: true,
        lastActiveTimestamp: Date.now(),
      });
      queueSave();
    },

    chargeFever(delta: number): void {
      if (!Number.isFinite(delta) || delta <= 0) {
        return;
      }
      const state = get();
      const nextGauge = Math.min(100, Math.max(0, state.feverGauge + delta));
      if (nextGauge >= 100 && !state.isFever) {
        set({ feverGauge: 100 });
        get().triggerFever(false);
        return;
      }
      set({
        feverGauge: nextGauge,
        lastActiveTimestamp: Date.now(),
      });
      queueSave();
    },

    triggerFever(force: boolean = false): void {
      const state = get();
      if (!force && state.feverGauge < 100) {
        return;
      }

      const fullDuration = UPGRADE_MAP.feverDuration.computeEffect(
        state.upgrades.feverDuration,
      );
      // Cleanly reset/extend duration if already in Fever (E-09)
      const nextRemaining = state.isFever
        ? Math.max(state.feverRemainingSeconds, fullDuration)
        : fullDuration;
      const nextFeverCount = state.totalFeverCount + 1;

      const nextUnlockedDiaries = evaluateUnlockedDiaryIds({
        lifetimeCoins: state.lifetimeCoins,
        collectedCounts: state.collectedCounts,
        specialCoinCounts: state.specialCoinCounts,
        totalFeverCount: nextFeverCount,
        totalSweetTowersCollected: state.totalSweetTowersCollected,
        upgrades: state.upgrades,
        existingUnlockedDiaryIds: state.unlockedDiaryIds,
      });

      const nextPhase = computeBackgroundStagePhase(nextUnlockedDiaries.length);
      const cosmetics = syncMilestoneCosmetics(
        nextUnlockedDiaries.length,
        state.unlockedOutfits,
        state.unlockedCabinetSkins,
      );
      const line = pickLuluDialogue('fever_start', nextPhase, state.activeVoiceId);
      speakingTimerSeconds = line.durationHintMs / 1000;

      set({
        isFever: true,
        feverRemainingSeconds: nextRemaining,
        feverGauge: 0,
        totalFeverCount: nextFeverCount,
        unlockedDiaryIds: nextUnlockedDiaries,
        unlockedOutfits: cosmetics.unlockedOutfits,
        unlockedCabinetSkins: cosmetics.unlockedCabinetSkins,
        currentExpression: line.expression,
        activeDialogueText: line.textJa,
        activeVoiceId: line.voiceId,
        isLuluSpeaking: true,
        lastActiveTimestamp: Date.now(),
      });
      queueSave();
    },

    tickRuntimeTimers(dtSeconds: number): void {
      if (!Number.isFinite(dtSeconds) || dtSeconds <= 0) {
        return;
      }
      const clampedDt = Math.min(dtSeconds, 10);
      const state = get();

      let nextIsFever = state.isFever;
      let nextFeverRemaining = state.feverRemainingSeconds;
      if (state.isFever) {
        nextFeverRemaining = Math.max(0, state.feverRemainingSeconds - clampedDt);
        if (nextFeverRemaining <= 0) {
          nextIsFever = false;
          nextFeverRemaining = 0;
        }
      }

      let nextBuffMult = state.activeValueBuffMultiplier;
      let nextBuffSeconds = state.valueBuffRemainingSeconds;
      if (state.valueBuffRemainingSeconds > 0) {
        nextBuffSeconds = Math.max(0, state.valueBuffRemainingSeconds - clampedDt);
        if (nextBuffSeconds <= 0) {
          nextBuffMult = 1;
          nextBuffSeconds = 0;
        }
      }

      let nextSpeaking = state.isLuluSpeaking;
      if (speakingTimerSeconds > 0) {
        speakingTimerSeconds = Math.max(0, speakingTimerSeconds - clampedDt);
        if (speakingTimerSeconds <= 0) {
          nextSpeaking = false;
        }
      }

      set({
        isFever: nextIsFever,
        feverRemainingSeconds: nextFeverRemaining,
        activeValueBuffMultiplier: nextBuffMult,
        valueBuffRemainingSeconds: nextBuffSeconds,
        isLuluSpeaking: nextSpeaking,
        lastActiveTimestamp: Date.now(),
      });
    },

    purchaseUpgrade(id: UpgradeId): boolean {
      const spec = UPGRADE_MAP[id];
      if (!spec) {
        return false;
      }
      const state = get();
      const currentLevel = state.upgrades[id] ?? 0;
      if (spec.maxLevel !== null && currentLevel >= spec.maxLevel) {
        return false;
      }

      const cost = getUpgradeCost(id, currentLevel);
      if (state.sugarCoins < cost) {
        return false;
      }

      const nextUpgrades: Record<UpgradeId, number> = {
        ...state.upgrades,
        [id]: currentLevel + 1,
      };

      const nextUnlockedDiaries = evaluateUnlockedDiaryIds({
        lifetimeCoins: state.lifetimeCoins,
        collectedCounts: state.collectedCounts,
        specialCoinCounts: state.specialCoinCounts,
        totalFeverCount: state.totalFeverCount,
        totalSweetTowersCollected: state.totalSweetTowersCollected,
        upgrades: nextUpgrades,
        existingUnlockedDiaryIds: state.unlockedDiaryIds,
      });

      const diaryJustUnlocked =
        nextUnlockedDiaries.length > state.unlockedDiaryIds.length;
      const nextPhase = computeBackgroundStagePhase(nextUnlockedDiaries.length);
      const cosmetics = syncMilestoneCosmetics(
        nextUnlockedDiaries.length,
        state.unlockedOutfits,
        state.unlockedCabinetSkins,
      );

      let nextExpression = state.currentExpression;
      let nextDialogue = state.activeDialogueText;
      let nextVoiceId = state.activeVoiceId;
      let nextSpeaking = state.isLuluSpeaking;

      if (diaryJustUnlocked) {
        const line = pickLuluDialogue('diary_milestone', nextPhase, state.activeVoiceId);
        nextExpression = line.expression;
        nextDialogue = line.textJa;
        nextVoiceId = line.voiceId;
        nextSpeaking = true;
        speakingTimerSeconds = line.durationHintMs / 1000;
      }

      set({
        sugarCoins: Math.max(0, state.sugarCoins - cost),
        upgrades: nextUpgrades,
        unlockedDiaryIds: nextUnlockedDiaries,
        unlockedOutfits: cosmetics.unlockedOutfits,
        unlockedCabinetSkins: cosmetics.unlockedCabinetSkins,
        currentExpression: nextExpression,
        activeDialogueText: nextDialogue,
        activeVoiceId: nextVoiceId,
        isLuluSpeaking: nextSpeaking,
        lastActiveTimestamp: Date.now(),
      });
      queueSave();
      return true;
    },

    setAutoDrop(enabled: boolean): void {
      set({
        autoDropEnabled: Boolean(enabled),
        lastActiveTimestamp: Date.now(),
      });
      queueSave();
    },

    equipOutfit(id: LuluOutfitId): boolean {
      const state = get();
      if (
        !Object.prototype.hasOwnProperty.call(LULU_OUTFIT_MAP, id) ||
        !state.unlockedOutfits.includes(id)
      ) {
        return false;
      }

      const phase = state.getBackgroundStagePhase();
      const line = pickLuluDialogue('outfit_change', phase, state.activeVoiceId);
      speakingTimerSeconds = line.durationHintMs / 1000;

      set({
        currentOutfit: id,
        currentExpression: line.expression,
        activeDialogueText: line.textJa,
        activeVoiceId: line.voiceId,
        isLuluSpeaking: true,
        lastActiveTimestamp: Date.now(),
      });
      queueSave();
      return true;
    },

    unlockCosmeticWithCoins(kind: 'outfit' | 'skin', id: string): boolean {
      const state = get();
      if (kind === 'outfit') {
        if (!Object.prototype.hasOwnProperty.call(LULU_OUTFIT_MAP, id)) {
          return false;
        }
        const outfitId = id as LuluOutfitId;
        if (state.unlockedOutfits.includes(outfitId)) {
          return true;
        }
        const spec = LULU_OUTFIT_MAP[outfitId];
        if (state.sugarCoins < spec.costCoins) {
          return false;
        }
        set({
          sugarCoins: Math.max(0, state.sugarCoins - spec.costCoins),
          unlockedOutfits: [...state.unlockedOutfits, outfitId],
          lastActiveTimestamp: Date.now(),
        });
        queueSave();
        return true;
      }

      if (kind === 'skin') {
        if (!Object.prototype.hasOwnProperty.call(CABINET_SKIN_MAP, id)) {
          return false;
        }
        const skinId = id as CabinetSkinId;
        if (state.unlockedCabinetSkins.includes(skinId)) {
          return true;
        }
        const spec = CABINET_SKIN_MAP[skinId];
        if (state.sugarCoins < spec.costCoins) {
          return false;
        }
        set({
          sugarCoins: Math.max(0, state.sugarCoins - spec.costCoins),
          unlockedCabinetSkins: [...state.unlockedCabinetSkins, skinId],
          lastActiveTimestamp: Date.now(),
        });
        queueSave();
        return true;
      }

      return false;
    },

    equipCabinetSkin(id: CabinetSkinId): boolean {
      const state = get();
      if (
        !Object.prototype.hasOwnProperty.call(CABINET_SKIN_MAP, id) ||
        !state.unlockedCabinetSkins.includes(id)
      ) {
        return false;
      }
      set({
        currentCabinetSkin: id,
        lastActiveTimestamp: Date.now(),
      });
      queueSave();
      return true;
    },

    markDiaryRead(diaryId: string): void {
      if (!Object.prototype.hasOwnProperty.call(DIARY_MAP, diaryId)) {
        return;
      }
      const state = get();
      if (
        !state.unlockedDiaryIds.includes(diaryId) ||
        state.readDiaryIds.includes(diaryId)
      ) {
        return;
      }
      set({
        readDiaryIds: [...state.readDiaryIds, diaryId],
        lastActiveTimestamp: Date.now(),
      });
      queueSave();
    },

    updateAudioChannel(
      channel: keyof AudioSettings,
      patch: Partial<ChannelAudioSetting>,
    ): void {
      const state = get();
      const prevChannel = state.audioSettings[channel];
      if (!prevChannel) {
        return;
      }

      // Muting enabled: false preserves the numeric volume slider value (F-27)
      const nextEnabled =
        typeof patch.enabled === 'boolean' ? patch.enabled : prevChannel.enabled;
      const nextVolume =
        typeof patch.volume === 'number' && Number.isFinite(patch.volume)
          ? Math.min(1, Math.max(0, patch.volume))
          : prevChannel.volume;

      set({
        audioSettings: {
          ...state.audioSettings,
          [channel]: {
            enabled: nextEnabled,
            volume: nextVolume,
          },
        },
        lastActiveTimestamp: Date.now(),
      });
      queueSave();
    },

    claimOfflineReward(): void {
      const state = get();
      const pending = state.pendingOfflineReward;
      if (!pending) {
        return;
      }

      const nextSugarCoins = clampCoins(state.sugarCoins + pending.earnedSugarCoins);
      const nextLifetimeCoins = clampCoins(
        state.lifetimeCoins + pending.earnedSugarCoins,
      );

      const nextCollectedCounts =
        pending.bonusCollectionId &&
        Object.prototype.hasOwnProperty.call(COLLECTION_MAP, pending.bonusCollectionId)
          ? {
              ...state.collectedCounts,
              [pending.bonusCollectionId]:
                (state.collectedCounts[pending.bonusCollectionId] ?? 0) + 1,
            }
          : state.collectedCounts;

      const nextUnlockedDiaries = evaluateUnlockedDiaryIds({
        lifetimeCoins: nextLifetimeCoins,
        collectedCounts: nextCollectedCounts,
        specialCoinCounts: state.specialCoinCounts,
        totalFeverCount: state.totalFeverCount,
        totalSweetTowersCollected: state.totalSweetTowersCollected,
        upgrades: state.upgrades,
        existingUnlockedDiaryIds: state.unlockedDiaryIds,
      });

      const nextPhase = computeBackgroundStagePhase(nextUnlockedDiaries.length);
      const cosmetics = syncMilestoneCosmetics(
        nextUnlockedDiaries.length,
        state.unlockedOutfits,
        state.unlockedCabinetSkins,
      );
      const line = pickLuluDialogue('offline_return', nextPhase, state.activeVoiceId);
      speakingTimerSeconds = line.durationHintMs / 1000;

      set({
        sugarCoins: nextSugarCoins,
        lifetimeCoins: nextLifetimeCoins,
        collectedCounts: nextCollectedCounts,
        unlockedDiaryIds: nextUnlockedDiaries,
        unlockedOutfits: cosmetics.unlockedOutfits,
        unlockedCabinetSkins: cosmetics.unlockedCabinetSkins,
        pendingOfflineReward: null,
        currentExpression: line.expression,
        activeDialogueText: line.textJa,
        activeVoiceId: line.voiceId,
        isLuluSpeaking: true,
        lastActiveTimestamp: Date.now(),
      });
      queueSave();
    },

    exportSaveJson(): string {
      const snapshot = extractPersistedSaveData(get());
      return JSON.stringify(snapshot, null, 2);
    },

    importSaveJson(rawJson: string): { ok: true } | { ok: false; errorJa: string } {
      const validation = validateAndParseSaveJson(rawJson);
      if (!validation.ok) {
        // Leave existing state completely untouched on invalid JSON (E-13)
        return { ok: false, errorJa: validation.errorJa };
      }

      const imported = validation.data;
      const evaluatedDiaries = evaluateUnlockedDiaryIds({
        lifetimeCoins: imported.lifetimeCoins,
        collectedCounts: imported.collectedCounts,
        specialCoinCounts: imported.specialCoinCounts,
        totalFeverCount: imported.totalFeverCount,
        totalSweetTowersCollected: imported.totalSweetTowersCollected,
        upgrades: imported.upgrades,
        existingUnlockedDiaryIds: imported.unlockedDiaryIds,
      });
      const cosmetics = syncMilestoneCosmetics(
        evaluatedDiaries.length,
        imported.unlockedOutfits,
        imported.unlockedCabinetSkins,
      );
      const nextPhase = computeBackgroundStagePhase(evaluatedDiaries.length);
      const greeting = pickLuluDialogue('title_call', nextPhase);

      const mergedSave: PersistedSaveData = {
        ...imported,
        unlockedDiaryIds: evaluatedDiaries,
        unlockedOutfits: cosmetics.unlockedOutfits,
        unlockedCabinetSkins: cosmetics.unlockedCabinetSkins,
      };

      cancelPendingSave();
      set({
        ...mergedSave,
        isFever: false,
        feverRemainingSeconds: 0,
        activeValueBuffMultiplier: 1,
        valueBuffRemainingSeconds: 0,
        pendingOfflineReward: null,
        currentExpression: greeting.expression,
        activeDialogueText: greeting.textJa,
        activeVoiceId: greeting.voiceId,
        isLuluSpeaking: false,
      });

      void savePersistedDataNow(mergedSave).then((backend) => {
        if (get().storageBackend !== backend) {
          set({ storageBackend: backend });
        }
      });

      return { ok: true };
    },

    setDebugMode(enabled: boolean): void {
      set({
        debugModeEnabled: Boolean(enabled),
        lastActiveTimestamp: Date.now(),
      });
      queueSave();
    },

    debugAddCoins(amount: number): void {
      if (!Number.isFinite(amount) || amount <= 0) {
        return;
      }
      const state = get();
      const nextSugarCoins = clampCoins(state.sugarCoins + amount);
      const nextLifetimeCoins = clampCoins(state.lifetimeCoins + amount);

      const nextUnlockedDiaries = evaluateUnlockedDiaryIds({
        lifetimeCoins: nextLifetimeCoins,
        collectedCounts: state.collectedCounts,
        specialCoinCounts: state.specialCoinCounts,
        totalFeverCount: state.totalFeverCount,
        totalSweetTowersCollected: state.totalSweetTowersCollected,
        upgrades: state.upgrades,
        existingUnlockedDiaryIds: state.unlockedDiaryIds,
      });

      const cosmetics = syncMilestoneCosmetics(
        nextUnlockedDiaries.length,
        state.unlockedOutfits,
        state.unlockedCabinetSkins,
      );

      set({
        sugarCoins: nextSugarCoins,
        lifetimeCoins: nextLifetimeCoins,
        unlockedDiaryIds: nextUnlockedDiaries,
        unlockedOutfits: cosmetics.unlockedOutfits,
        unlockedCabinetSkins: cosmetics.unlockedCabinetSkins,
        lastActiveTimestamp: Date.now(),
      });
      queueSave();
    },

    debugUnlockAll(): void {
      const state = get();

      const nextCollectedCounts: Record<string, number> = {
        ...state.collectedCounts,
      };
      for (const item of COLLECTION_ITEMS) {
        nextCollectedCounts[item.id] = Math.max(nextCollectedCounts[item.id] ?? 0, 1);
      }

      const nextSpecialCoinCounts: Record<string, number> = {
        ...state.specialCoinCounts,
      };
      for (const coin of SPECIAL_COINS) {
        nextSpecialCoinCounts[coin.id] = Math.max(
          nextSpecialCoinCounts[coin.id] ?? 0,
          1,
        );
      }

      const allDiaryIds = DIARY_ENTRIES.map((entry) => entry.id);
      const line = pickLuluDialogue('diary_milestone', 4, state.activeVoiceId);
      speakingTimerSeconds = line.durationHintMs / 1000;

      set({
        collectedCounts: nextCollectedCounts,
        specialCoinCounts: nextSpecialCoinCounts,
        unlockedDiaryIds: allDiaryIds,
        unlockedOutfits: [...ALL_OUTFIT_IDS],
        unlockedCabinetSkins: [...ALL_CABINET_SKIN_IDS],
        currentExpression: line.expression,
        activeDialogueText: line.textJa,
        activeVoiceId: line.voiceId,
        isLuluSpeaking: true,
        lastActiveTimestamp: Date.now(),
      });
      queueSave();
    },

    async debugResetProgress(): Promise<void> {
      // E-14: Cancel pending save timers & bump epoch BEFORE clearing storage
      cancelPendingSave();
      const backend = await clearAllPersistedStorage();
      const freshSave = createInitialSaveData(Date.now());
      const freshLine = pickLuluDialogue('title_call', 1);
      speakingTimerSeconds = 0;

      set({
        ...freshSave,
        isHydrated: true,
        storageBackend: backend,
        isFever: false,
        feverRemainingSeconds: 0,
        activeCoinBodies: 0,
        activeSweetBodies: 0,
        activeValueBuffMultiplier: 1,
        valueBuffRemainingSeconds: 0,
        currentExpression: freshLine.expression,
        activeDialogueText: freshLine.textJa,
        activeVoiceId: freshLine.voiceId,
        isLuluSpeaking: false,
        pendingOfflineReward: null,
      });
    },

    // === Additional helper actions for M3 (Physics) & M5 (UI / Debug Bridge) ===
    setEntityCounts(activeCoins: number, activeSweets: number): void {
      set({
        activeCoinBodies: Math.max(0, Math.floor(activeCoins || 0)),
        activeSweetBodies: Math.max(0, Math.floor(activeSweets || 0)),
      });
    },

    setLuluDialogue(
      trigger: DialogueTrigger,
      overrideTextJa?: string,
      overrideExpression?: LuluExpression,
    ): string {
      const state = get();
      const phase = state.getBackgroundStagePhase();
      const line = pickLuluDialogue(trigger, phase, state.activeVoiceId);
      speakingTimerSeconds = line.durationHintMs / 1000;
      set({
        currentExpression: overrideExpression ?? line.expression,
        activeDialogueText: overrideTextJa ?? line.textJa,
        activeVoiceId: line.voiceId,
        isLuluSpeaking: true,
      });
      return line.voiceId;
    },

    stopLuluSpeaking(): void {
      speakingTimerSeconds = 0;
      set({ isLuluSpeaking: false });
    },

    simulateOfflineSeconds(seconds: number): void {
      if (!Number.isFinite(seconds) || seconds <= 0) {
        return;
      }
      const nowMs = Date.now();
      const simulatedSave: PersistedSaveData = {
        ...extractPersistedSaveData(get()),
        lastActiveTimestamp: nowMs - Math.floor(seconds * 1000),
      };
      const reward = calculateOfflineReward(simulatedSave, nowMs);
      if (!reward) {
        return;
      }
      const phase = get().getBackgroundStagePhase();
      const line = pickLuluDialogue('offline_return', phase, get().activeVoiceId);
      speakingTimerSeconds = line.durationHintMs / 1000;
      set({
        pendingOfflineReward: reward,
        currentExpression: line.expression,
        activeDialogueText: line.textJa,
        activeVoiceId: line.voiceId,
        isLuluSpeaking: true,
      });
    },

    getDebugSnapshot(sideWallsOverride?: boolean): GameDebugStateSnapshot {
      const state = get();
      return {
        sugarCoins: state.sugarCoins,
        lifetimeCoins: state.lifetimeCoins,
        isFever: state.isFever,
        sideWallsActive: sideWallsOverride ?? state.isFever,
        activeCoinBodies: state.activeCoinBodies,
        activeSweetBodies: state.activeSweetBodies,
        backgroundStagePhase: state.getBackgroundStagePhase(),
        currentOutfit: state.currentOutfit,
        currentCabinetSkin: state.currentCabinetSkin,
        currentExpression: state.currentExpression,
        unlockedCollectionIds: Object.keys(state.collectedCounts).filter(
          (id) => (state.collectedCounts[id] ?? 0) > 0,
        ),
        unlockedSpecialCoinIds: Object.keys(state.specialCoinCounts).filter(
          (id) => (state.specialCoinCounts[id] ?? 0) > 0,
        ),
        unlockedDiaryIds: [...state.unlockedDiaryIds],
        upgrades: { ...state.upgrades },
        audioSettings: {
          bgm: { ...state.audioSettings.bgm },
          se: { ...state.audioSettings.se },
          voice: { ...state.audioSettings.voice },
        },
        storageBackend: state.storageBackend,
      };
    },
  };
});

/**
 * Hydrates `useGameStore` from IndexedDB / `localStorage` / memory on app boot,
 * computing any eligible `pendingOfflineReward` (`F-13`, `F-33`, `E-04`, `E-12`).
 */
export async function hydrateGameStore(nowMs: number = Date.now()): Promise<void> {
  const { data, backend } = await loadPersistedSave();

  if (!data) {
    useGameStore.setState({
      isHydrated: true,
      storageBackend: backend,
      lastActiveTimestamp: nowMs,
    });
    return;
  }

  const evaluatedDiaries = evaluateUnlockedDiaryIds({
    lifetimeCoins: data.lifetimeCoins,
    collectedCounts: data.collectedCounts,
    specialCoinCounts: data.specialCoinCounts,
    totalFeverCount: data.totalFeverCount,
    totalSweetTowersCollected: data.totalSweetTowersCollected,
    upgrades: data.upgrades,
    existingUnlockedDiaryIds: data.unlockedDiaryIds,
  });

  const cosmetics = syncMilestoneCosmetics(
    evaluatedDiaries.length,
    data.unlockedOutfits,
    data.unlockedCabinetSkins,
  );
  const offlineReward = calculateOfflineReward(data, nowMs);
  const phase = computeBackgroundStagePhase(evaluatedDiaries.length);
  const greeting = pickLuluDialogue(
    offlineReward ? 'offline_return' : 'title_call',
    phase,
  );

  useGameStore.setState({
    ...data,
    unlockedDiaryIds: evaluatedDiaries,
    unlockedOutfits: cosmetics.unlockedOutfits,
    unlockedCabinetSkins: cosmetics.unlockedCabinetSkins,
    isHydrated: true,
    storageBackend: backend,
    isFever: false,
    feverRemainingSeconds: 0,
    activeValueBuffMultiplier: 1,
    valueBuffRemainingSeconds: 0,
    pendingOfflineReward: offlineReward,
    currentExpression: greeting.expression,
    activeDialogueText: greeting.textJa,
    activeVoiceId: greeting.voiceId,
    isLuluSpeaking: false,
    lastActiveTimestamp: nowMs,
  });
}
