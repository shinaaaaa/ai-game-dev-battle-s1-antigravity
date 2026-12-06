export type NumberNotation = 'compact' | 'jp';

export interface FormatNumberOptions {
  notation?: NumberNotation;
  decimals?: number;
}

interface ScaleTier {
  readonly threshold: number;
  readonly suffix: string;
}

const COMPACT_TIERS: readonly ScaleTier[] = [
  { threshold: 1e3, suffix: 'K' },
  { threshold: 1e6, suffix: 'M' },
  { threshold: 1e9, suffix: 'B' },
  { threshold: 1e12, suffix: 'T' },
  { threshold: 1e15, suffix: 'Qa' },
  { threshold: 1e18, suffix: 'Qi' },
  { threshold: 1e21, suffix: 'Sx' },
  { threshold: 1e24, suffix: 'Sp' },
  { threshold: 1e27, suffix: 'Oc' },
  { threshold: 1e30, suffix: 'No' },
  { threshold: 1e33, suffix: 'Dc' },
];

const JP_TIERS: readonly ScaleTier[] = [
  { threshold: 1e4, suffix: '万' },
  { threshold: 1e8, suffix: '億' },
  { threshold: 1e12, suffix: '兆' },
  { threshold: 1e16, suffix: '京' },
  { threshold: 1e20, suffix: '垓' },
];

function clampDecimals(decimals: number | undefined): number {
  if (decimals === undefined || Number.isNaN(decimals)) {
    return 2;
  }
  return Math.min(Math.max(Math.trunc(decimals), 0), 6);
}

/**
 * Formats Sugar Coin and inflation numbers cleanly for compact HUD display
 * without ever emitting raw `'NaN'` or `'Infinity'`.
 */
export function formatNumber(
  value: number,
  options?: FormatNumberOptions,
): string {
  if (Number.isNaN(value)) {
    return '0';
  }

  const notation: NumberNotation = options?.notation ?? 'compact';
  const decimals = clampDecimals(options?.decimals);

  if (!Number.isFinite(value)) {
    const sign = value < 0 ? '-' : '';
    return notation === 'jp' ? `${sign}9999.99京+` : `${sign}999.99Qi+`;
  }

  if (value === 0) {
    return '0';
  }

  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  const tiers = notation === 'jp' ? JP_TIERS : COMPACT_TIERS;
  const baseStep = notation === 'jp' ? 10_000 : 1_000;
  const factor = 10 ** decimals;

  if (abs < baseStep) {
    const roundedSmall = Math.round(abs * factor) / factor;
    if (roundedSmall >= baseStep) {
      const firstTier = tiers[0];
      return `${sign}${(1).toFixed(decimals)}${firstTier.suffix}`;
    }
    if (roundedSmall === 0) {
      return '0';
    }
    if (notation === 'jp') {
      if (Number.isInteger(roundedSmall)) {
        return `${sign}${roundedSmall.toLocaleString('en-US')}`;
      }
      const [intPart, fracPart] = String(roundedSmall).split('.');
      const formattedInt = Number(intPart).toLocaleString('en-US');
      return fracPart ? `${sign}${formattedInt}.${fracPart}` : `${sign}${formattedInt}`;
    }
    return Number.isInteger(roundedSmall)
      ? `${sign}${roundedSmall}`
      : `${sign}${roundedSmall}`;
  }

  let tierIndex = 0;
  for (let i = tiers.length - 1; i >= 0; i -= 1) {
    if (abs >= tiers[i].threshold) {
      tierIndex = i;
      break;
    }
  }

  let scaled = abs / tiers[tierIndex].threshold;
  let roundedScaled = Math.round(scaled * factor) / factor;

  if (roundedScaled >= baseStep && tierIndex + 1 < tiers.length) {
    tierIndex += 1;
    scaled = abs / tiers[tierIndex].threshold;
    roundedScaled = Math.round(scaled * factor) / factor;
  }

  if (tierIndex === tiers.length - 1 && roundedScaled >= baseStep) {
    const maxCap = notation === 'jp' ? '9999.99' : '999.99';
    return `${sign}${maxCap}${tiers[tierIndex].suffix}+`;
  }

  return `${sign}${roundedScaled.toFixed(decimals)}${tiers[tierIndex].suffix}`;
}
