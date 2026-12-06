import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getUpgradeCost } from '../../data';
import {
  calculateOfflineReward,
  cancelPendingSave,
  clearAllPersistedStorage,
  createInitialSaveData,
  flushPendingSave,
  hydrateGameStore,
  loadPersistedSave,
  LOCAL_STORAGE_KEY,
  OFFLINE_MAX_ELAPSED_SECONDS,
  useGameStore,
  validateAndParseSaveJson,
} from '../index';

describe('M2 Zustand GameStore, Persistence Adapter & Offline Engine', () => {
  beforeEach(async () => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    await useGameStore.getState().debugResetProgress();
  });

  afterEach(async () => {
    cancelPendingSave();
    vi.useRealTimers();
    vi.restoreAllMocks();
    await clearAllPersistedStorage();
  });

  it('E-01 Zero-Lock Coin Drop: allows 50 rapid consecutive coin drops when sugarCoins === 0 without blocking or negative balance', () => {
    const store = useGameStore.getState();
    store.debugAddCoins(15);
    expect(useGameStore.getState().sugarCoins).toBe(15);

    // Spend exact 15 coins on Lv 0 -> Lv 1 coinValue (cost = 15) so wallet hits 0
    const bought = useGameStore.getState().purchaseUpgrade('coinValue');
    expect(bought).toBe(true);
    expect(useGameStore.getState().sugarCoins).toBe(0);

    for (let i = 0; i < 50; i += 1) {
      useGameStore.getState().recordCoinDropped(1);
    }

    const after = useGameStore.getState();
    expect(after.sugarCoins).toBe(0);
    expect(after.totalDroppedCoins).toBe(50);
  });

  it('scales coin payouts with upgrades, passive collection bonuses, value_buff, coin_burst, and fever_charge', () => {
    // Base Lv0 payout with 0 collections = 1
    const basePayout = useGameStore.getState().awardCollectedCoin(1);
    expect(basePayout).toBe(1);
    expect(useGameStore.getState().sugarCoins).toBe(1);

    // Unlock col-06 (+20% passive bonus) and upgrade coinValue twice
    useGameStore.getState().debugAddCoins(500);
    expect(useGameStore.getState().purchaseUpgrade('coinValue')).toBe(true);
    expect(useGameStore.getState().purchaseUpgrade('coinValue')).toBe(true);
    useGameStore.getState().awardCollectionItem('col-06');

    const upgradedPayout = useGameStore.getState().awardCollectedCoin(1);
    expect(upgradedPayout).toBeGreaterThan(3);

    // sc-07 applies 2.0x value_buff for 15s
    useGameStore.getState().awardCollectedCoin(1, 'sc-07');
    expect(useGameStore.getState().activeValueBuffMultiplier).toBe(2);
    const buffedPayout = useGameStore.getState().awardCollectedCoin(1);
    expect(buffedPayout).toBeGreaterThanOrEqual(upgradedPayout * 2 - 1);

    // Tick 16 seconds (in 2 safe chunks since tickRuntimeTimers clamps dt <= 10s) -> buff expires
    useGameStore.getState().tickRuntimeTimers(10);
    useGameStore.getState().tickRuntimeTimers(6);
    expect(useGameStore.getState().activeValueBuffMultiplier).toBe(1);

    // sc-08 charges Fever by +45; three sc-08 coins cross 100 and auto-trigger Fever
    useGameStore.getState().awardCollectedCoin(1, 'sc-08');
    expect(useGameStore.getState().feverGauge).toBe(45);
    useGameStore.getState().awardCollectedCoin(1, 'sc-08');
    expect(useGameStore.getState().feverGauge).toBe(90);
    useGameStore.getState().awardCollectedCoin(1, 'sc-08');
    expect(useGameStore.getState().isFever).toBe(true);
    expect(useGameStore.getState().feverGauge).toBe(0);
    expect(useGameStore.getState().totalFeverCount).toBe(1);
  });

  it('unlocks diaries across all 6 milestone types and advances getBackgroundStagePhase() 1 -> 2 -> 3 -> 4 (F-23, F-24, E-09)', () => {
    expect(useGameStore.getState().getBackgroundStagePhase()).toBe(1);
    expect(useGameStore.getState().unlockedDiaryIds).toEqual([]);

    // 1. lifetime_coins >= 100 -> diary-01
    useGameStore.getState().debugAddCoins(1_000);
    expect(useGameStore.getState().unlockedDiaryIds).toContain('diary-01');
    expect(useGameStore.getState().getBackgroundStagePhase()).toBe(1);

    // 2. total_upgrade_levels >= 2 -> diary-02
    expect(useGameStore.getState().purchaseUpgrade('coinValue')).toBe(true);
    expect(useGameStore.getState().purchaseUpgrade('specialRate')).toBe(true);
    expect(useGameStore.getState().unlockedDiaryIds).toContain('diary-02');

    // 3. special_coin_types >= 2 -> diary-03 (3 unlocked diaries -> Stage Phase 2!)
    useGameStore.getState().awardCollectedCoin(1, 'sc-01');
    useGameStore.getState().awardCollectedCoin(1, 'sc-02');
    expect(useGameStore.getState().unlockedDiaryIds).toContain('diary-03');
    expect(useGameStore.getState().getBackgroundStagePhase()).toBe(2);

    // 4. fever_count >= 1 -> diary-04 (also test E-09 re-trigger during active Fever)
    useGameStore.getState().chargeFever(100);
    expect(useGameStore.getState().isFever).toBe(true);
    useGameStore.getState().tickRuntimeTimers(5);
    expect(useGameStore.getState().feverRemainingSeconds).toBeCloseTo(7, 2);
    useGameStore.getState().triggerFever(true);
    expect(useGameStore.getState().feverRemainingSeconds).toBeCloseTo(12, 2);
    expect(useGameStore.getState().unlockedDiaryIds).toContain('diary-04');

    // 5. sweet_tower_count >= 1 & collection_count >= 4 -> diary-05 & diary-06 (6 diaries -> Stage Phase 3!)
    useGameStore.getState().awardCollectionItem('col-01');
    useGameStore.getState().awardCollectionItem('col-02');
    useGameStore.getState().awardCollectionItem('col-03');
    useGameStore.getState().awardCollectionItem('col-04');
    expect(useGameStore.getState().unlockedDiaryIds).toEqual(
      expect.arrayContaining(['diary-05', 'diary-06']),
    );
    expect(useGameStore.getState().getBackgroundStagePhase()).toBe(3);

    // Mark diary read
    useGameStore.getState().markDiaryRead('diary-01');
    expect(useGameStore.getState().readDiaryIds).toEqual(['diary-01']);

    // Unlock all -> 12/12 diaries -> Stage Phase 4!
    useGameStore.getState().debugUnlockAll();
    expect(useGameStore.getState().unlockedDiaryIds.length).toBe(12);
    expect(useGameStore.getState().getBackgroundStagePhase()).toBe(4);
    expect(Object.keys(useGameStore.getState().collectedCounts).length).toBe(24);
    expect(Object.keys(useGameStore.getState().specialCoinCounts).length).toBe(10);
  });

  it('preserves numeric volume slider when muting an audio channel (F-27) and supports coin cosmetic unlocks (F-17)', () => {
    useGameStore.getState().updateAudioChannel('voice', { volume: 0.42 });
    useGameStore.getState().updateAudioChannel('voice', { enabled: false });

    expect(useGameStore.getState().audioSettings.voice).toEqual({
      enabled: false,
      volume: 0.42,
    });

    // Insufficient coins -> cannot unlock outfit
    expect(
      useGameStore
        .getState()
        .unlockCosmeticWithCoins('outfit', 'magical-starlight-dress'),
    ).toBe(false);
    expect(useGameStore.getState().equipOutfit('magical-starlight-dress')).toBe(false);

    // Add coins -> unlock and equip outfit & cabinet skin
    useGameStore.getState().debugAddCoins(10_000);
    expect(
      useGameStore
        .getState()
        .unlockCosmeticWithCoins('outfit', 'magical-starlight-dress'),
    ).toBe(true);
    expect(useGameStore.getState().equipOutfit('magical-starlight-dress')).toBe(true);
    expect(useGameStore.getState().currentOutfit).toBe('magical-starlight-dress');

    expect(
      useGameStore.getState().unlockCosmeticWithCoins('skin', 'moonlight-observatory'),
    ).toBe(true);
    expect(useGameStore.getState().equipCabinetSkin('moonlight-observatory')).toBe(
      true,
    );
    expect(useGameStore.getState().currentCabinetSkin).toBe('moonlight-observatory');
  });

  it('persists to IndexedDB and seamlessly falls back to localStorage and memory when SecurityError is thrown (F-33, E-12)', async () => {
    // 1. Primary IndexedDB round-trip
    useGameStore.getState().debugAddCoins(4_321);
    useGameStore.getState().setAutoDrop(true);
    const idbBackend = await flushPendingSave();
    expect(idbBackend).toBe('indexeddb');

    // Reset only in-memory Zustand state (without clearing IDB) and re-hydrate
    useGameStore.setState({ sugarCoins: 0, autoDropEnabled: false, isHydrated: false });
    await hydrateGameStore();
    expect(useGameStore.getState().storageBackend).toBe('indexeddb');
    expect(useGameStore.getState().sugarCoins).toBe(4_321);
    expect(useGameStore.getState().autoDropEnabled).toBe(true);

    const idbOpenSpy = vi.spyOn(globalThis.indexedDB, 'open').mockImplementation(() => {
      throw new DOMException('IndexedDB blocked in private iframe', 'SecurityError');
    });

    try {
      // 2. Fallback to localStorage when indexedDB.open throws SecurityError (E-12)
      useGameStore.getState().debugAddCoins(1_000);
      const lsBackend = await flushPendingSave();
      expect(lsBackend).toBe('localstorage');
      expect(globalThis.localStorage.getItem(LOCAL_STORAGE_KEY)).not.toBeNull();

      useGameStore.setState({ sugarCoins: 0, isHydrated: false });
      await hydrateGameStore();
      expect(useGameStore.getState().storageBackend).toBe('localstorage');
      expect(useGameStore.getState().sugarCoins).toBe(5_321);

      // 3. Fallback to in-memory when BOTH indexedDB and localStorage throw SecurityError
      vi.stubGlobal('localStorage', {
        getItem() {
          throw new DOMException('localStorage disabled', 'SecurityError');
        },
        setItem() {
          throw new DOMException('localStorage disabled', 'SecurityError');
        },
        removeItem() {
          throw new DOMException('localStorage disabled', 'SecurityError');
        },
      });

      useGameStore.getState().debugAddCoins(679);
      const memBackend = await flushPendingSave();
      expect(memBackend).toBe('memory');

      useGameStore.setState({ sugarCoins: 0, isHydrated: false });
      await hydrateGameStore();
      expect(useGameStore.getState().storageBackend).toBe('memory');
      expect(useGameStore.getState().sugarCoins).toBe(6_000);
    } finally {
      vi.unstubAllGlobals();
      idbOpenSpy.mockRestore();
    }
  });

  it('validates JSON Save Export/Import and leaves existing state untouched on malformed or polluted payloads (F-34, E-13)', () => {
    useGameStore.getState().debugAddCoins(7_777);
    useGameStore.getState().purchaseUpgrade('coinValue');
    const exportedJson = useGameStore.getState().exportSaveJson();

    // Mutate to different state, then import valid snapshot -> restores 7777 - 15 = 7762
    useGameStore.getState().debugAddCoins(50_000);
    const importOk = useGameStore.getState().importSaveJson(exportedJson);
    expect(importOk).toEqual({ ok: true });
    expect(useGameStore.getState().sugarCoins).toBe(7_777 - getUpgradeCost('coinValue', 0));
    expect(useGameStore.getState().upgrades.coinValue).toBe(1);

    const expectedCoinsBeforeBadImports = useGameStore.getState().sugarCoins;
    const validParsed = JSON.parse(exportedJson) as Record<string, unknown>;

    const invalidPayloads: string[] = [
      '',
      '{broken json',
      JSON.stringify({ ...validParsed, schemaVersion: 2 }),
      JSON.stringify({ ...validParsed, sugarCoins: -100 }),
      JSON.stringify({ ...validParsed, lifetimeCoins: -1 }),
      '{"schemaVersion":1,"sugarCoins":NaN}',
      '{"schemaVersion":1,"__proto__":{"polluted":true}}',
      '{"schemaVersion":1,"\\u005f\\u005fproto\\u005f\\u005f":{"polluted":true}}',
      JSON.stringify({
        ...validParsed,
        upgrades: { ...(validParsed.upgrades as object), constructor: 1 },
      }),
      JSON.stringify({
        ...validParsed,
        currentOutfit: 'non-existent-outfit',
      }),
      JSON.stringify({
        ...validParsed,
        upgrades: 'not-an-object',
      }),
      JSON.stringify({
        ...validParsed,
        audioSettings: null,
      }),
    ];

    for (const badJson of invalidPayloads) {
      const parseCheck = validateAndParseSaveJson(badJson);
      expect(parseCheck.ok).toBe(false);

      const res = useGameStore.getState().importSaveJson(badJson);
      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(res.errorJa.length).toBeGreaterThan(4);
      }

      // Existing state MUST remain 100% untouched
      expect(useGameStore.getState().sugarCoins).toBe(expectedCoinsBeforeBadImports);
      expect(useGameStore.getState().upgrades.coinValue).toBe(1);
    }

    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it('computes passive offline rewards and clamps backward system clock Δt = -600s to null / 0 coins (F-13, E-04)', () => {
    const baseTime = 1_700_000_000_000;
    const baseSave = createInitialSaveData(baseTime);

    // E-04: Backward clock (-600s), zero elapsed, NaN, and < 30s all return null
    expect(calculateOfflineReward(baseSave, baseTime - 600_000)).toBeNull();
    expect(calculateOfflineReward(baseSave, baseTime)).toBeNull();
    expect(calculateOfflineReward(baseSave, Number.NaN)).toBeNull();
    expect(calculateOfflineReward(baseSave, baseTime + 29_000)).toBeNull();

    // 120s idle -> positive coins, no bonus collection item (< 600s)
    const shortIdle = calculateOfflineReward(baseSave, baseTime + 120_000);
    expect(shortIdle).not.toBeNull();
    expect(shortIdle?.elapsedSeconds).toBe(120);
    expect(shortIdle?.earnedSugarCoins).toBeGreaterThan(0);
    expect(shortIdle?.bonusCollectionId).toBeNull();

    // Upgraded save earns significantly more over the same 120s
    const upgradedSave = {
      ...baseSave,
      upgrades: {
        ...baseSave.upgrades,
        coinValue: 5,
        autoDropSpeed: 5,
        multiDrop: 3,
      },
    };
    const upgradedIdle = calculateOfflineReward(upgradedSave, baseTime + 120_000);
    expect(upgradedIdle!.earnedSugarCoins).toBeGreaterThan(
      shortIdle!.earnedSugarCoins * 10,
    );

    // 1,800s (30 min) idle -> grants deterministic bonus collection item & clamps <= 86,400s
    const longIdle = calculateOfflineReward(upgradedSave, baseTime + 1_800_000);
    expect(longIdle?.bonusCollectionId).toMatch(/^col-\d{2}$/);
    expect(Object.keys(longIdle!)).toEqual([
      'elapsedSeconds',
      'earnedSugarCoins',
      'bonusCollectionId',
    ]);

    const cappedIdle = calculateOfflineReward(upgradedSave, baseTime + 500_000_000);
    expect(cappedIdle?.elapsedSeconds).toBe(OFFLINE_MAX_ELAPSED_SECONDS);

    // Claiming offline reward via store adds coins & collection item cleanly
    useGameStore.getState().simulateOfflineSeconds(1_200);
    const pending = useGameStore.getState().pendingOfflineReward;
    expect(pending).not.toBeNull();
    useGameStore.getState().claimOfflineReward();
    expect(useGameStore.getState().pendingOfflineReward).toBeNull();
    expect(useGameStore.getState().sugarCoins).toBe(pending!.earnedSugarCoins);
    expect(
      useGameStore.getState().collectedCounts[pending!.bonusCollectionId!],
    ).toBe(1);
  });

  it('E-14 debugResetProgress() race test: cancels pending debounced save so wiped IndexedDB & localStorage remain empty after timers advance', async () => {
    // First persist an initial save so IndexedDB & localStorage are non-empty before reset
    useGameStore.getState().debugAddCoins(12_345);
    await flushPendingSave();
    globalThis.localStorage.setItem(
      LOCAL_STORAGE_KEY,
      useGameStore.getState().exportSaveJson(),
    );
    expect((await loadPersistedSave()).data).not.toBeNull();

    // Enable fake timers (shouldAdvanceTime lets fake-indexeddb's 0ms internal tasks resolve)
    vi.useFakeTimers({ shouldAdvanceTime: true });

    // Mutate store -> queues 200ms debounced save timer
    useGameStore.getState().debugAddCoins(888_888);
    useGameStore.getState().purchaseUpgrade('coinValue');
    expect(useGameStore.getState().sugarCoins).toBeGreaterThan(800_000);

    // Immediately reset BEFORE the 200ms debounce fires
    await useGameStore.getState().debugResetProgress();
    expect(useGameStore.getState().sugarCoins).toBe(0);
    expect(useGameStore.getState().lifetimeCoins).toBe(0);

    // Advance timers well past the 200ms debounce window
    await vi.advanceTimersByTimeAsync(1_000);

    // Both localStorage and IndexedDB MUST remain completely empty!
    expect(globalThis.localStorage.getItem(LOCAL_STORAGE_KEY)).toBeNull();
    const persisted = await loadPersistedSave();
    expect(persisted.data).toBeNull();

    // Re-hydrating confirms old coins NEVER come back
    await hydrateGameStore();
    expect(useGameStore.getState().sugarCoins).toBe(0);
    expect(useGameStore.getState().lifetimeCoins).toBe(0);
    expect(useGameStore.getState().upgrades.coinValue).toBe(0);
  });
});
