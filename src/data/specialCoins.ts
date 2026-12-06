import type { SpecialCoinSpec } from '../types/contracts';

/**
 * 10 unique Special Coins (`F-22`) covering all 7 `SpecialCoinEffectType` values:
 * `'coin_burst'`, `'fever_charge'`, `'spawn_sweet_tower'`, `'spawn_capsule'`,
 * `'wand_starlight_wave'`, `'coin_rain'`, and `'value_buff'`.
 */
export const SPECIAL_COINS: readonly SpecialCoinSpec[] = [
  {
    id: 'sc-01',
    index: 1,
    nameJa: '星屑シュガーメダル',
    iconAsset: 'assets/icons/sc-01.png',
    colorHex: '#ffb3de',
    emissiveHex: '#ff6ec7',
    baseMultiplier: 5,
    effectType: 'coin_burst',
    effectMagnitude: 15,
    spawnWeight: 24,
    surfaceFlavorJa:
      'ピンク色の星紋様が刻印された看板メダル。トレイに落ちるとパチパチ弾けるキャンディみたいにボーナス枚数が飛び出します！',
    deepTruthFlavorJa:
      '日々の小さな不安を圧縮精製した高純度シュガー結晶。砕ける瞬間に優しい甘い粒子を周囲へ拡散し、夢のほころびを素早く繕います。',
  },
  {
    id: 'sc-02',
    index: 2,
    nameJa: '三日月まどろみコイン',
    iconAsset: 'assets/icons/sc-02.png',
    colorHex: '#c4b5fd',
    emissiveHex: '#8b5cf6',
    baseMultiplier: 3,
    effectType: 'fever_charge',
    effectMagnitude: 25,
    spawnWeight: 20,
    surfaceFlavorJa:
      'ラベンダー色の夜空を閉じ込めた三日月コイン。集めるとフィーバーゲージがぐんぐん満ちて、工房のお祭りが近づきます。',
    deepTruthFlavorJa:
      'レム睡眠の波を穏やかに整える波長調整メダル。匣庭の守護壁（サイドウォール）を起動するための清らかな星明かりを蓄えています。',
  },
  {
    id: 'sc-03',
    index: 3,
    nameJa: 'ストロベリータワーコイン',
    iconAsset: 'assets/icons/sc-03.png',
    colorHex: '#fda4af',
    emissiveHex: '#f43f5e',
    baseMultiplier: 4,
    effectType: 'spawn_sweet_tower',
    effectMagnitude: 1,
    spawnWeight: 12,
    surfaceFlavorJa:
      '苺ホイップの王冠が描かれた甘い香りのコイン。獲得するとステージ上にふわふわの3Dスイーツタワーが召喚されます！',
    deepTruthFlavorJa:
      '散らばった幸福な記憶片をひとつに束ね、甘い塔として具現化させる凝集触媒。崩れ落ちるたびに温かい思い出が胸へ還ります。',
  },
  {
    id: 'sc-04',
    index: 4,
    nameJa: '夢封じカプセルコイン',
    iconAsset: 'assets/icons/sc-04.png',
    colorHex: '#93c5fd',
    emissiveHex: '#3b82f6',
    baseMultiplier: 4,
    effectType: 'spawn_capsule',
    effectMagnitude: 1,
    spawnWeight: 12,
    surfaceFlavorJa:
      '透き通るソーダガラス模様の不思議なコイン。手前に落とすと、コレクションアイテム入りのドリームカプセルがコロンと現れます。',
    deepTruthFlavorJa:
      '深層意識の底に沈んでいた大切な記憶の遺物を、傷つけないよう糖衣カプセルで掬い上げるサルベージ信号コインです。',
  },
  {
    id: 'sc-05',
    index: 5,
    nameJa: '星杖ウェーブコイン',
    iconAsset: 'assets/icons/sc-05.png',
    colorHex: '#99f6e4',
    emissiveHex: '#14b8a6',
    baseMultiplier: 3,
    effectType: 'wand_starlight_wave',
    effectMagnitude: 1.25,
    spawnWeight: 10,
    surfaceFlavorJa:
      '魔法ステッキの羽根飾りが彫られたミント色コイン。獲得した瞬間にキラキラの星波が広がり、盤面のコインを前へ後押しします！',
    deepTruthFlavorJa:
      '停滞した夢の気流を一気に前向きな流れへと押し出す脈動インパルス。ルルが振るステッキの祈りを増幅する共鳴紋が刻まれています。',
  },
  {
    id: 'sc-06',
    index: 6,
    nameJa: 'ミルキーウェイ流星コイン',
    iconAsset: 'assets/icons/sc-06.png',
    colorHex: '#fde047',
    emissiveHex: '#eab308',
    baseMultiplier: 6,
    effectType: 'coin_rain',
    effectMagnitude: 12,
    spawnWeight: 8,
    surfaceFlavorJa:
      '天の川の金砂を練り込んだ眩しいスターコイン。獲得すると上空からシュガーコインの流星雨が降り注ぎます！',
    deepTruthFlavorJa:
      '夜空の濾過層に溜まった清浄な夢結晶を一斉に解放するシャワーバルブ。降り注ぐ金の粒が、冷え切った夢路を優しく温めます。',
  },
  {
    id: 'sc-07',
    index: 7,
    nameJa: 'ユニコーンの涙結晶コイン',
    iconAsset: 'assets/icons/sc-07.png',
    colorHex: '#e9d5ff',
    emissiveHex: '#c084fc',
    baseMultiplier: 8,
    effectType: 'value_buff',
    effectMagnitude: 2.0,
    spawnWeight: 6,
    surfaceFlavorJa:
      '虹色のオーロラ光を宿す気高いユニコーンメダル。しばらくのあいだ、獲得するすべてのコイン価値を2倍に祝福します！',
    deepTruthFlavorJa:
      '眠る人の痛みを代わりに引き受けた夢守りが、そっと拭った一粒の雫。その優しさが盤面全体の結晶純度を飛躍的に高めます。',
  },
  {
    id: 'sc-08',
    index: 8,
    nameJa: '悪夢濾過プリズムコイン',
    iconAsset: 'assets/icons/sc-08.png',
    colorHex: '#a5f3fc',
    emissiveHex: '#06b6d4',
    baseMultiplier: 10,
    effectType: 'fever_charge',
    effectMagnitude: 45,
    spawnWeight: 4,
    surfaceFlavorJa:
      '多面カットの氷砂糖みたいに澄み切ったシアン色メダル。フィーバーゲージを一気に大きくチャージする頼もしい切り札です。',
    deepTruthFlavorJa:
      '濃密な黒星砂（悪夢塊）を瞬時に分光・浄化した際に生まれる高出力プリズム核。匣庭の防護壁を即座に展開する力を秘めています。',
  },
  {
    id: 'sc-09',
    index: 9,
    nameJa: '虹色マカロンジャックポットコイン',
    iconAsset: 'assets/icons/sc-09.png',
    colorHex: '#f9a8d4',
    emissiveHex: '#ec4899',
    baseMultiplier: 15,
    effectType: 'coin_burst',
    effectMagnitude: 40,
    spawnWeight: 3,
    surfaceFlavorJa:
      '七色のクリームが縁取る特大ご褒美メダル！手前に落ちた瞬間、目が回るような大量シュガーコインの祝福が溢れ出します！',
    deepTruthFlavorJa:
      '幼い日の誕生日ケーキや遊園地の記憶など、ひときわ眩しい幸福の断片が凝縮された特級結晶。ひと粒で幾晩もの闇を照らします。',
  },
  {
    id: 'sc-10',
    index: 10,
    nameJa: '暁の揺籃ステラコイン',
    iconAsset: 'assets/icons/sc-10.png',
    colorHex: '#fed7aa',
    emissiveHex: '#f97316',
    baseMultiplier: 25,
    effectType: 'value_buff',
    effectMagnitude: 3.0,
    spawnWeight: 1,
    surfaceFlavorJa:
      '朝焼けの金と桜色が溶け合う伝説のステラコイン。獲得すると工房中が温かい光に満ちて、しばらくコイン価値が3倍に跳ね上がります！',
    deepTruthFlavorJa:
      '長い夢の終わりと「穏やかな朝の到来」を告げる最高純度の希望結晶。カーテンの隙間から差し込む本物の朝陽と同じ温度をしています。',
  },
];

export const SPECIAL_COIN_MAP: Readonly<Record<string, SpecialCoinSpec>> = Object.freeze(
  Object.fromEntries(SPECIAL_COINS.map((coin) => [coin.id, coin])),
);

/**
 * Selects a `SpecialCoinSpec` weighted by `spawnWeight`.
 */
export function pickWeightedSpecialCoin(
  rng: () => number = Math.random,
): SpecialCoinSpec {
  const totalWeight = SPECIAL_COINS.reduce((acc, c) => acc + c.spawnWeight, 0);
  const rawRoll = rng();
  const clampedRoll = Number.isFinite(rawRoll)
    ? Math.min(Math.max(rawRoll, 0), 0.999999999)
    : 0;
  let threshold = clampedRoll * totalWeight;

  for (const coin of SPECIAL_COINS) {
    threshold -= coin.spawnWeight;
    if (threshold <= 0) {
      return coin;
    }
  }
  return SPECIAL_COINS[0];
}
