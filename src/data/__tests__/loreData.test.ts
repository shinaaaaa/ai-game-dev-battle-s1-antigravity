import { afterEach, describe, expect, it, vi } from 'vitest';
import { assetUrl } from '../../utils/assetUrl';
import {
  ALL_CABINET_SKIN_IDS,
  ALL_DIALOGUE_TRIGGERS,
  ALL_LULU_EXPRESSIONS,
  ALL_OUTFIT_IDS,
  ALL_UPGRADE_IDS,
  CABINET_SKINS,
  COLLECTION_ITEMS,
  computeBackgroundStagePhase,
  computeTotalCollectionBonusPct,
  DIARY_ENTRIES,
  evaluateUnlockedDiaryIds,
  getUpgradeCost,
  LEGAL_NOTICE,
  LULU_DIALOGUES,
  LULU_OUTFITS,
  LULU_PROFILE,
  pickLuluDialogue,
  pickWeightedSpecialCoin,
  SPECIAL_COINS,
  UPGRADE_MAP,
  UPGRADE_SPECS,
} from '../index';
import type {
  DiaryUnlockCondition,
  SpecialCoinEffectType,
} from '../../types/contracts';

describe('M2 Two-Layer Yumekawa Lore & Game Data Integrity', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('defines 24 balanced Collection Compendium items with two-layer flavor text and subpath-safe icon paths (F-21, F-46)', () => {
    vi.stubEnv('BASE_URL', '/ai-game-dev-battle-s1-antigravity/');

    expect(COLLECTION_ITEMS.length).toBe(24);

    const seenIds = new Set<string>();
    const seenNames = new Set<string>();
    const categoryCounts: Record<string, number> = {
      sweets: 0,
      starlight: 0,
      unicorn: 0,
      apparatus: 0,
    };
    const raritySet = new Set<number>();

    COLLECTION_ITEMS.forEach((item, idx) => {
      const expectedId = `col-${String(idx + 1).padStart(2, '0')}`;
      expect(item.id).toBe(expectedId);
      expect(item.index).toBe(idx + 1);
      expect(seenIds.has(item.id)).toBe(false);
      seenIds.add(item.id);

      expect(item.nameJa.trim().length).toBeGreaterThan(2);
      expect(seenNames.has(item.nameJa)).toBe(false);
      seenNames.add(item.nameJa);

      categoryCounts[item.category] += 1;
      raritySet.add(item.rarity);

      expect(item.surfaceFlavorJa.trim().length).toBeGreaterThan(25);
      expect(item.deepTruthFlavorJa.trim().length).toBeGreaterThan(25);
      expect(item.surfaceFlavorJa).not.toBe(item.deepTruthFlavorJa);
      expect(item.acquisitionHintJa.trim().length).toBeGreaterThan(5);
      expect(item.passiveCoinBonusPct).toBeGreaterThan(0);

      // Canonical relative path check
      expect(item.iconAsset).toBe(`assets/icons/${expectedId}.png`);
      expect(item.iconAsset.startsWith('/')).toBe(false);
      expect(item.iconAsset.startsWith('./')).toBe(false);
      expect(item.iconAsset.startsWith('data:')).toBe(false);

      const resolved = assetUrl(item.iconAsset);
      expect(resolved).toBe(
        `/ai-game-dev-battle-s1-antigravity/assets/icons/${expectedId}.png`,
      );
      expect(resolved.includes('//')).toBe(false);
    });

    expect(categoryCounts).toEqual({
      sweets: 6,
      starlight: 6,
      unicorn: 6,
      apparatus: 6,
    });
    expect(Array.from(raritySet).sort()).toEqual([1, 2, 3, 4, 5]);

    // Passive bonus calculation & duplicate stack cap
    expect(computeTotalCollectionBonusPct({})).toBe(0);
    expect(computeTotalCollectionBonusPct({ 'col-01': 1 })).toBe(3);
    expect(computeTotalCollectionBonusPct({ 'col-01': 3 })).toBeCloseTo(3.9, 5);
    expect(computeTotalCollectionBonusPct({ 'col-01': 50 })).toBeCloseTo(7.5, 5);
  });

  it('defines 10 Special Coins covering all 7 SpecialCoinEffectType values with valid hex colors and subpath icons (F-22)', () => {
    vi.stubEnv('BASE_URL', '/ai-game-dev-battle-s1-antigravity/');

    expect(SPECIAL_COINS.length).toBe(10);

    const allRequiredEffects: readonly SpecialCoinEffectType[] = [
      'coin_burst',
      'fever_charge',
      'spawn_sweet_tower',
      'spawn_capsule',
      'wand_starlight_wave',
      'coin_rain',
      'value_buff',
    ];
    const coveredEffects = new Set<SpecialCoinEffectType>();
    const hexRegex = /^#[0-9a-fA-F]{6}$/;

    SPECIAL_COINS.forEach((coin, idx) => {
      const expectedId = `sc-${String(idx + 1).padStart(2, '0')}`;
      expect(coin.id).toBe(expectedId);
      expect(coin.index).toBe(idx + 1);
      expect(coin.nameJa.trim().length).toBeGreaterThan(3);
      expect(coin.iconAsset).toBe(`assets/icons/${expectedId}.png`);
      expect(assetUrl(coin.iconAsset)).toBe(
        `/ai-game-dev-battle-s1-antigravity/assets/icons/${expectedId}.png`,
      );

      expect(coin.colorHex).toMatch(hexRegex);
      expect(coin.emissiveHex).toMatch(hexRegex);
      expect(coin.baseMultiplier).toBeGreaterThanOrEqual(3);
      expect(coin.effectMagnitude).toBeGreaterThan(0);
      expect(coin.spawnWeight).toBeGreaterThan(0);
      expect(coin.surfaceFlavorJa.trim().length).toBeGreaterThan(20);
      expect(coin.deepTruthFlavorJa.trim().length).toBeGreaterThan(20);

      coveredEffects.add(coin.effectType);
    });

    for (const effect of allRequiredEffects) {
      expect(coveredEffects.has(effect)).toBe(true);
    }

    expect(pickWeightedSpecialCoin(() => 0).id).toBe('sc-01');
    expect(pickWeightedSpecialCoin(() => 0.999999).id).toBe('sc-10');
    expect(pickWeightedSpecialCoin(() => Number.NaN).id).toBe('sc-01');
  });

  it('defines exact 12 observation diary entries across all 6 non-time-gated unlock condition types + Lulu profile (F-24)', () => {
    expect(DIARY_ENTRIES.length).toBe(12);

    const requiredConditionTypes: readonly DiaryUnlockCondition['type'][] = [
      'lifetime_coins',
      'collection_count',
      'special_coin_types',
      'fever_count',
      'sweet_tower_count',
      'total_upgrade_levels',
    ];
    const seenConditionTypes = new Set<DiaryUnlockCondition['type']>();

    DIARY_ENTRIES.forEach((entry, idx) => {
      const expectedId = `diary-${String(idx + 1).padStart(2, '0')}`;
      expect(entry.id).toBe(expectedId);
      expect(entry.chapterNumber).toBe(idx + 1);
      expect(entry.titleJa).toContain(`第${idx + 1}記録`);
      expect(entry.unlockCondition.threshold).toBeGreaterThan(0);
      expect(entry.unlockCondition.descriptionJa.trim().length).toBeGreaterThan(5);
      expect(entry.bodyJa.trim().length).toBeGreaterThan(50);
      expect(entry.luluNoteJa.trim().length).toBeGreaterThan(25);
      seenConditionTypes.add(entry.unlockCondition.type);
    });

    // Early mystery hook: diary-01 unlocks at 100 lifetime coins
    expect(DIARY_ENTRIES[0].unlockCondition).toMatchObject({
      type: 'lifetime_coins',
      threshold: 100,
    });

    for (const condType of requiredConditionTypes) {
      expect(seenConditionTypes.has(condType)).toBe(true);
    }

    expect(LULU_PROFILE.nameJa).toBe('ルル・メルティエ');
    expect(LULU_PROFILE.nameEn).toBe('Lulu Meltier');
    expect(Object.keys(LULU_PROFILE.phaseAnnotations)).toEqual(['1', '2', '3', '4']);

    expect(computeBackgroundStagePhase(0)).toBe(1);
    expect(computeBackgroundStagePhase(2)).toBe(1);
    expect(computeBackgroundStagePhase(3)).toBe(2);
    expect(computeBackgroundStagePhase(5)).toBe(2);
    expect(computeBackgroundStagePhase(6)).toBe(3);
    expect(computeBackgroundStagePhase(9)).toBe(3);
    expect(computeBackgroundStagePhase(10)).toBe(4);
    expect(computeBackgroundStagePhase(12)).toBe(4);

    const unlockedAt100Coins = evaluateUnlockedDiaryIds({
      lifetimeCoins: 100,
      collectedCounts: {},
      specialCoinCounts: {},
      totalFeverCount: 0,
      totalSweetTowersCollected: 0,
      upgrades: {
        coinValue: 0,
        specialRate: 0,
        pusherSpeedRange: 0,
        multiDrop: 0,
        autoDropSpeed: 0,
        feverDuration: 0,
      },
    });
    expect(unlockedAt100Coins).toEqual(['diary-01']);
  });

  it('defines all 6 inflation UpgradeSpecs with safe finite scaling at high levels (F-14)', () => {
    expect(UPGRADE_SPECS.length).toBe(6);
    expect(UPGRADE_SPECS.map((u) => u.id)).toEqual(ALL_UPGRADE_IDS);

    expect(UPGRADE_MAP.coinValue.maxLevel).toBeNull();
    expect(UPGRADE_MAP.coinValue.computeEffect(0)).toBe(1);
    expect(UPGRADE_MAP.coinValue.computeEffect(5)).toBeGreaterThan(
      UPGRADE_MAP.coinValue.computeEffect(1),
    );
    expect(Number.isFinite(UPGRADE_MAP.coinValue.computeEffect(2500))).toBe(true);
    expect(Number.isFinite(getUpgradeCost('coinValue', 2500))).toBe(true);

    expect(UPGRADE_MAP.multiDrop.computeEffect(0)).toBe(1);
    expect(UPGRADE_MAP.multiDrop.computeEffect(9)).toBe(10);
    expect(UPGRADE_MAP.multiDrop.computeEffect(99)).toBe(10);

    expect(UPGRADE_MAP.autoDropSpeed.computeEffect(0)).toBeCloseTo(1.2, 2);
    expect(UPGRADE_MAP.autoDropSpeed.computeEffect(20)).toBeCloseTo(8.0, 2);

    expect(UPGRADE_MAP.feverDuration.computeEffect(0)).toBeCloseTo(12.0, 1);
    expect(UPGRADE_MAP.feverDuration.computeEffect(15)).toBeGreaterThanOrEqual(30);

    for (const spec of UPGRADE_SPECS) {
      const label = spec.formatEffectJa(1);
      expect(label.length).toBeGreaterThan(2);
      expect(label).not.toContain('NaN');
      expect(label).not.toContain('Infinity');
      expect(getUpgradeCost(spec.id, 1)).toBeGreaterThan(getUpgradeCost(spec.id, 0));
    }
  });

  it('defines 3 Lulu outfits, 3 cabinet skins, all 8 dialogue triggers, and all 7 expressions (F-16, F-17, F-19)', () => {
    expect(LULU_OUTFITS.map((o) => o.id)).toEqual(ALL_OUTFIT_IDS);
    expect(LULU_OUTFITS[0].costCoins).toBe(0);
    expect(CABINET_SKINS.map((s) => s.id)).toEqual(ALL_CABINET_SKIN_IDS);
    expect(CABINET_SKINS[0].costCoins).toBe(0);

    for (const skin of CABINET_SKINS) {
      expect(skin.primaryHex).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(skin.secondaryHex).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(skin.accentHex).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(skin.trimMetalHex).toMatch(/^#[0-9a-fA-F]{6}$/);
    }

    const triggersCovered = new Set(LULU_DIALOGUES.map((d) => d.trigger));
    const expressionsCovered = new Set(LULU_DIALOGUES.map((d) => d.expression));
    const voiceIds = new Set<string>();

    for (const line of LULU_DIALOGUES) {
      expect(line.voiceId).toMatch(/^v_[a-z0-9_]+$/);
      expect(voiceIds.has(line.voiceId)).toBe(false);
      voiceIds.add(line.voiceId);
      expect(line.textJa.trim().length).toBeGreaterThan(10);
      expect(line.durationHintMs).toBeGreaterThanOrEqual(2000);
    }

    expect(Array.from(triggersCovered).sort()).toEqual(
      [...ALL_DIALOGUE_TRIGGERS].sort(),
    );
    expect(Array.from(expressionsCovered).sort()).toEqual(
      [...ALL_LULU_EXPRESSIONS].sort(),
    );

    const firstTap = pickLuluDialogue('tap_greeting', 1);
    const secondTap = pickLuluDialogue('tap_greeting', 1, firstTap.voiceId);
    expect(secondTap.voiceId).not.toBe(firstTap.voiceId);

    const diaryPhase4 = pickLuluDialogue('diary_milestone', 4);
    expect(diaryPhase4.voiceId).toBe('v_diary_p4');
  });

  it('contains compliant AI + speech synthesis attribution, full AS-IS disclaimer, and strictly ZERO ad fields (F-35, F-43, F-44)', () => {
    expect(LEGAL_NOTICE.aiDetailedBodyJa).toContain('AI');
    expect(LEGAL_NOTICE.aiDetailedBodyJa).toContain('Style-Bert-VITS2');
    expect(LEGAL_NOTICE.aiDetailedBodyJa).toContain('音声合成');
    expect(LEGAL_NOTICE.disclaimerDetailedBodyJa).toContain('現状有姿');
    expect(LEGAL_NOTICE.disclaimerDetailedBodyJa).toContain('AS-IS');
    expect(LEGAL_NOTICE.disclaimerDetailedBodyJa).toContain('データの消失');
    expect(LEGAL_NOTICE.disclaimerDetailedBodyJa).toContain('一切の責任を負いません');

    const serializedDataDump = JSON.stringify({
      COLLECTION_ITEMS,
      SPECIAL_COINS,
      DIARY_ENTRIES,
      LULU_PROFILE,
      LULU_OUTFITS,
      CABINET_SKINS,
      LULU_DIALOGUES,
      LEGAL_NOTICE,
    });

    const forbiddenAdTerms = [
      'rewardedAd',
      'watchAd',
      'adLocked',
      'interstitial',
      '動画広告',
      '広告視聴',
      '広告を見',
    ];
    for (const term of forbiddenAdTerms) {
      expect(serializedDataDump).not.toContain(term);
    }
  });
});
