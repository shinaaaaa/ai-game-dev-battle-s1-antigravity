import {
  COLLECTION_ITEMS,
  computeTotalCollectionBonusPct,
  UPGRADE_MAP,
} from '../data';
import type { OfflineRewardSummary, PersistedSaveData } from '../types/contracts';

export const OFFLINE_MIN_ELAPSED_SECONDS = 30;
export const OFFLINE_MAX_ELAPSED_SECONDS = 86_400;
export const OFFLINE_BONUS_COLLECTION_MIN_SECONDS = 600;

const MAX_SAFE_COIN_VALUE = 1e300;
const PASSIVE_COLLECTION_EFFICIENCY = 0.35;

/**
 * Deterministic selection of a bonus Collection item (`'col-01'` .. `'col-24'`)
 * for idle sessions >= 10 minutes (`600s`). Longer idle sessions unlock access to higher rarities.
 */
function pickOfflineBonusCollectionId(
  lastActiveTimestamp: number,
  elapsedSeconds: number,
): string {
  const maxEligibleRarity =
    elapsedSeconds >= 28_800
      ? 5
      : elapsedSeconds >= 7_200
        ? 4
        : elapsedSeconds >= 1_800
          ? 3
          : 2;

  const eligibleItems = COLLECTION_ITEMS.filter(
    (item) => item.rarity <= maxEligibleRarity,
  );
  const pool = eligibleItems.length > 0 ? eligibleItems : COLLECTION_ITEMS;

  // Deterministic integer hash from timestamp & elapsed seconds
  const seed =
    (Math.abs(Math.trunc(lastActiveTimestamp / 1000)) * 2654435761 +
      elapsedSeconds * 40503) >>>
    0;

  return pool[seed % pool.length].id;
}

/**
 * Computes passive offline Sugar Coin earnings upon returning to the game (`F-13`, `E-03`, `E-04`, `F-35`).
 *
 * - Returns `null` (0 coins) if `nowMs <= save.lastActiveTimestamp`, `NaN`, or `elapsedSeconds < 30` (`E-04`).
 * - Clamps `elapsedSeconds` to `[0, 86_400]`.
 * - Scales smoothly with `coinValue`, `autoDropSpeed`, `multiDrop`, and passive collection bonuses.
 * - Strictly zero ad-doubler fields.
 */
export function calculateOfflineReward(
  save: PersistedSaveData,
  nowMs: number,
): OfflineRewardSummary | null {
  if (
    !Number.isFinite(nowMs) ||
    !Number.isFinite(save.lastActiveTimestamp) ||
    nowMs <= save.lastActiveTimestamp
  ) {
    return null;
  }

  const rawElapsedSeconds = Math.floor((nowMs - save.lastActiveTimestamp) / 1000);
  const elapsedSeconds = Math.max(
    0,
    Math.min(rawElapsedSeconds, OFFLINE_MAX_ELAPSED_SECONDS),
  );

  if (elapsedSeconds < OFFLINE_MIN_ELAPSED_SECONDS) {
    return null;
  }

  const coinValueMult = UPGRADE_MAP.coinValue.computeEffect(
    save.upgrades.coinValue ?? 0,
  );
  const autoDropPerSec = UPGRADE_MAP.autoDropSpeed.computeEffect(
    save.upgrades.autoDropSpeed ?? 0,
  );
  const multiDropCount = UPGRADE_MAP.multiDrop.computeEffect(
    save.upgrades.multiDrop ?? 0,
  );
  const collectionBonusMult =
    1 + computeTotalCollectionBonusPct(save.collectedCounts) / 100;

  const rawEarned =
    elapsedSeconds *
    autoDropPerSec *
    multiDropCount *
    coinValueMult *
    collectionBonusMult *
    PASSIVE_COLLECTION_EFFICIENCY;

  const earnedSugarCoins = !Number.isFinite(rawEarned)
    ? MAX_SAFE_COIN_VALUE
    : Math.min(MAX_SAFE_COIN_VALUE, Math.max(1, Math.floor(rawEarned)));

  const bonusCollectionId =
    elapsedSeconds >= OFFLINE_BONUS_COLLECTION_MIN_SECONDS
      ? pickOfflineBonusCollectionId(save.lastActiveTimestamp, elapsedSeconds)
      : null;

  return {
    elapsedSeconds,
    earnedSugarCoins,
    bonusCollectionId,
  };
}
