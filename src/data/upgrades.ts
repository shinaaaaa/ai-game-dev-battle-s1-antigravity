import type { UpgradeId, UpgradeSpec } from '../types/contracts';
import { formatNumber } from '../utils/formatNumber';

const MAX_FINITE_NUMBER = 1e295;

function clampLevel(level: number, maxLevel: number | null): number {
  if (!Number.isFinite(level) || level <= 0) {
    return 0;
  }
  const truncated = Math.floor(level);
  if (maxLevel === null) {
    return truncated;
  }
  return Math.min(truncated, maxLevel);
}

/**
 * All 6 Inflation Upgrade Specifications (`F-14`).
 */
export const UPGRADE_SPECS: readonly UpgradeSpec[] = [
  {
    id: 'coinValue',
    nameJa: '星砂糖の結晶純度',
    descriptionJa:
      '濾過クリスタルの糖度を高め、獲得シュガーコインの基本価値をインフレ増幅させます（上限なし）。',
    icon: 'sparkles',
    baseCost: 15,
    costGrowthFactor: 1.55,
    maxLevel: null,
    computeEffect(level: number): number {
      const lv = clampLevel(level, null);
      if (lv === 0) {
        return 1;
      }
      // Exponential-polynomial inflation curve kept strictly finite up to 1e250
      const linearTerm = 1 + lv * 0.65;
      const expPower = Math.min(lv, 1800);
      const raw = linearTerm * 1.32 ** expPower;
      if (!Number.isFinite(raw) || raw > 1e250) {
        return 1e250;
      }
      return Math.round(raw * 100) / 100;
    },
    formatEffectJa(level: number): string {
      const effect = this.computeEffect(level);
      return `コイン価値 ×${formatNumber(effect)}`;
    },
  },
  {
    id: 'specialRate',
    nameJa: '流星プリズム出現率',
    descriptionJa:
      '特殊コインやスイーツタワーが盤面へ出現する確率を引き上げます。',
    icon: 'star',
    baseCost: 40,
    costGrowthFactor: 1.65,
    maxLevel: 25,
    computeEffect(level: number): number {
      const lv = clampLevel(level, 25);
      // 4.0% base up to 39.0% at Lv 25
      return Math.round((0.04 + lv * 0.014) * 1000) / 1000;
    },
    formatEffectJa(level: number): string {
      const pct = this.computeEffect(level) * 100;
      return `特殊出現率 ${pct.toFixed(1)}%`;
    },
  },
  {
    id: 'pusherSpeedRange',
    nameJa: '揺籃プッシャー駆動力',
    descriptionJa:
      '上段プッシャーの往復スピードとストローク範囲を強化し、コインの押し出し効率を高めます。',
    icon: 'gauge',
    baseCost: 50,
    costGrowthFactor: 1.7,
    maxLevel: 20,
    computeEffect(level: number): number {
      const lv = clampLevel(level, 20);
      // Safe physics multiplier: 1.00x at Lv 0 -> 2.20x at Lv 20
      return Math.round((1 + lv * 0.06) * 100) / 100;
    },
    formatEffectJa(level: number): string {
      const mult = this.computeEffect(level);
      return `駆動効率 ×${mult.toFixed(2)}`;
    },
  },
  {
    id: 'multiDrop',
    nameJa: 'ツインクル同時投入',
    descriptionJa:
      '1回のタップ・スワイプで同時に投入されるシュガーコインの枚数を増やします。',
    icon: 'layers',
    baseCost: 120,
    costGrowthFactor: 2.35,
    maxLevel: 9,
    computeEffect(level: number): number {
      const lv = clampLevel(level, 9);
      // 1 coin at Lv 0 -> 10 simultaneous coins at Lv 9
      return 1 + lv;
    },
    formatEffectJa(level: number): string {
      const count = this.computeEffect(level);
      return `同時投入 ${count}枚`;
    },
  },
  {
    id: 'autoDropSpeed',
    nameJa: '星時計の自動投入機',
    descriptionJa:
      'オートドロップON時の自動コイン連射速度とオフライン放置効率を引き上げます。',
    icon: 'clock',
    baseCost: 60,
    costGrowthFactor: 1.6,
    maxLevel: 20,
    computeEffect(level: number): number {
      const lv = clampLevel(level, 20);
      // 1.20 drops/sec at Lv 0 -> 8.00 drops/sec at Lv 20
      return Math.round((1.2 + lv * 0.34) * 100) / 100;
    },
    formatEffectJa(level: number): string {
      const rate = this.computeEffect(level);
      return `毎秒 ${rate.toFixed(2)}回 自動投入`;
    },
  },
  {
    id: 'feverDuration',
    nameJa: '夢色の祝祭タイマー',
    descriptionJa:
      'サイドウォール展開＆コイン連射が続くフィーバーモードの持続時間を延長します。',
    icon: 'flame',
    baseCost: 90,
    costGrowthFactor: 1.75,
    maxLevel: 15,
    computeEffect(level: number): number {
      const lv = clampLevel(level, 15);
      // 12.0s at Lv 0 -> 33.0s at Lv 15
      return Math.round((12 + lv * 1.4) * 10) / 10;
    },
    formatEffectJa(level: number): string {
      const seconds = this.computeEffect(level);
      return `持続 ${seconds.toFixed(1)}秒`;
    },
  },
];

export const UPGRADE_MAP: Record<UpgradeId, UpgradeSpec> = {
  coinValue: UPGRADE_SPECS[0],
  specialRate: UPGRADE_SPECS[1],
  pusherSpeedRange: UPGRADE_SPECS[2],
  multiDrop: UPGRADE_SPECS[3],
  autoDropSpeed: UPGRADE_SPECS[4],
  feverDuration: UPGRADE_SPECS[5],
};

export const ALL_UPGRADE_IDS: readonly UpgradeId[] = [
  'coinValue',
  'specialRate',
  'pusherSpeedRange',
  'multiDrop',
  'autoDropSpeed',
  'feverDuration',
];

/**
 * Computes the Sugar Coin cost for purchasing the next level (`currentLevel -> currentLevel + 1`)
 * of `id`, clamped safely below `Infinity` so high-level uncapped upgrades never produce `NaN`/`Infinity`.
 */
export function getUpgradeCost(id: UpgradeId, currentLevel: number): number {
  const spec = UPGRADE_MAP[id];
  const safeLevel = clampLevel(currentLevel, spec.maxLevel);
  const rawCost = spec.baseCost * spec.costGrowthFactor ** Math.min(safeLevel, 1400);
  if (!Number.isFinite(rawCost) || rawCost > MAX_FINITE_NUMBER) {
    return MAX_FINITE_NUMBER;
  }
  return Math.max(1, Math.floor(rawCost));
}
