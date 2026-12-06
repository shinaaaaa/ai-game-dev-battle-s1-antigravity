import type { CabinetSkinId, LuluOutfitId } from '../types/contracts';

export interface LuluOutfitSpec {
  readonly id: LuluOutfitId;
  readonly nameJa: string;
  readonly costCoins: number;
  readonly milestoneDiaryCount: number;
  readonly unlockConditionJa: string;
  readonly flavorJa: string;
  readonly previewAsset: string;
  readonly ribbonAccentHex: string;
  readonly dressPrimaryHex: string;
}

export interface CabinetSkinSpec {
  readonly id: CabinetSkinId;
  readonly nameJa: string;
  readonly costCoins: number;
  readonly milestoneDiaryCount: number;
  readonly unlockConditionJa: string;
  readonly flavorJa: string;
  readonly primaryHex: string;
  readonly secondaryHex: string;
  readonly accentHex: string;
  readonly trimMetalHex: string;
}

/**
 * All 3 Lulu Meltier Dress-Up Outfits (`F-17`, `F-35`).
 * 100% earnable via gameplay Sugar Coins or observation diary progression.
 */
export const LULU_OUTFITS: readonly LuluOutfitSpec[] = [
  {
    id: 'pastel-lolita-dealer',
    nameJa: 'パステルロリータ・ディーラー',
    costCoins: 0,
    milestoneDiaryCount: 0,
    unlockConditionJa: '初期解放済み',
    flavorJa:
      'いちごミルク色のフリルエプロンに星ボタンのベストを合わせた、星屑菓子工房の看板ディーラー衣装。ユニコーン角カチューシャのリボンが一番きれいに映えるお気に入りです。',
    previewAsset: 'assets/characters/lulu/pastel-lolita-dealer/base.png',
    ribbonAccentHex: '#ff85c0',
    dressPrimaryHex: '#ffe4f2',
  },
  {
    id: 'magical-starlight-dress',
    nameJa: '魔法少女スターライトドレス',
    costCoins: 2_500,
    milestoneDiaryCount: 4,
    unlockConditionJa: '2,500 シュガーコインで交換（または観察記録4篇解放）',
    flavorJa:
      '夜空のオーガンジーと流星リボンを幾重にも重ねた変身ドレス！裾が揺れるたび金平糖みたいな光の粒がこぼれて、悪夢の黒砂も一瞬で跳ね返しますっ♪',
    previewAsset: 'assets/characters/lulu/magical-starlight-dress/base.png',
    ribbonAccentHex: '#a78bfa',
    dressPrimaryHex: '#ede9fe',
  },
  {
    id: 'aurora-cradle-gown',
    nameJa: 'オーロラ揺籃ドレス',
    costCoins: 45_000,
    milestoneDiaryCount: 10,
    unlockConditionJa: '45,000 シュガーコインで交換（または観察記録10篇解放）',
    flavorJa:
      '夜明け前のオーロラと朝焼けの絹糸で織り上げられた、星喰いユニコーンの正装ガウン。眠る人を穏やかな朝へ送り出す日にだけ纏う、祈りと祝福の衣装です。',
    previewAsset: 'assets/characters/lulu/aurora-cradle-gown/base.png',
    ribbonAccentHex: '#fbbf24',
    dressPrimaryHex: '#fef3c7',
  },
];

export const LULU_OUTFIT_MAP: Record<LuluOutfitId, LuluOutfitSpec> = {
  'pastel-lolita-dealer': LULU_OUTFITS[0],
  'magical-starlight-dress': LULU_OUTFITS[1],
  'aurora-cradle-gown': LULU_OUTFITS[2],
};

export const ALL_OUTFIT_IDS: readonly LuluOutfitId[] = [
  'pastel-lolita-dealer',
  'magical-starlight-dress',
  'aurora-cradle-gown',
];

/**
 * All 3 3D/UI Cabinet Skins (`F-17`, `F-35`), complete with 3D PBR/toon hex palettes.
 * 100% earnable via gameplay Sugar Coins or observation diary progression.
 */
export const CABINET_SKINS: readonly CabinetSkinSpec[] = [
  {
    id: 'pastel-confectionery',
    nameJa: '星屑菓子工房パステル',
    costCoins: 0,
    milestoneDiaryCount: 0,
    unlockConditionJa: '初期解放済み',
    flavorJa:
      'ストロベリーピンクとミルクラベンダーで彩られた定番の菓子工房プッシャー筐体。甘い香りに包まれながらノンストレスでコインを落とせます。',
    primaryHex: '#ffd6eb',
    secondaryHex: '#e9d5ff',
    accentHex: '#9ee7ff',
    trimMetalHex: '#f7d27c',
  },
  {
    id: 'moonlight-observatory',
    nameJa: '月影の天文台',
    costCoins: 4_000,
    milestoneDiaryCount: 5,
    unlockConditionJa: '4,000 シュガーコインで交換（または観察記録5篇解放）',
    flavorJa:
      '静謐なミッドナイトブルーと銀砂糖の星座盤をあしらった天体観測モデル。夢の波形を静かに見つめたい夜にぴったりの澄んだ輝きです。',
    primaryHex: '#c7d2fe',
    secondaryHex: '#ddd6fe',
    accentHex: '#7dd3fc',
    trimMetalHex: '#e2e8f0',
  },
  {
    id: 'dawn-prism-cradle',
    nameJa: '暁プリズムの匣庭',
    costCoins: 60_000,
    milestoneDiaryCount: 11,
    unlockConditionJa: '60,000 シュガーコインで交換（または観察記録11篇解放）',
    flavorJa:
      '朝焼けのコーラルピーチとシャンパンゴールドが溶け合う祝祭モデル。目覚めの朝を待つ揺籃を温かい陽だまり色で満たします。',
    primaryHex: '#fed7aa',
    secondaryHex: '#fbcfe8',
    accentHex: '#fef08a',
    trimMetalHex: '#fbbf24',
  },
];

export const CABINET_SKIN_MAP: Record<CabinetSkinId, CabinetSkinSpec> = {
  'pastel-confectionery': CABINET_SKINS[0],
  'moonlight-observatory': CABINET_SKINS[1],
  'dawn-prism-cradle': CABINET_SKINS[2],
};

export const ALL_CABINET_SKIN_IDS: readonly CabinetSkinId[] = [
  'pastel-confectionery',
  'moonlight-observatory',
  'dawn-prism-cradle',
];
