import type { CollectionItem } from '../types/contracts';

/**
 * 24 unique yumekawa × bittersweet salvation Collection Compendium items (`F-21`).
 * Balanced across 4 categories (`sweets`: 6, `starlight`: 6, `unicorn`: 6, `apparatus`: 6)
 * and rarities `1..5`.
 *
 * All `iconAsset` paths are canonical relative strings (`assets/icons/col-XX.png`)
 * so `assetUrl()` resolves them cleanly under GitHub Pages subpaths.
 */
export const COLLECTION_ITEMS: readonly CollectionItem[] = [
  // === Category 1: sweets (6 items, col-01 .. col-06) ===
  {
    id: 'col-01',
    index: 1,
    nameJa: '星屑マカロン・ロゼ',
    category: 'sweets',
    rarity: 1,
    iconAsset: 'assets/icons/col-01.png',
    surfaceFlavorJa:
      '摘みたて苺と星砂糖のメレンゲで焼き上げた、工房いちばん人気のふかふかマカロン。かじると小さな流れ星みたいに甘酸っぱい香りが弾けます。',
    deepTruthFlavorJa:
      '浅い眠りのなかでこぼれた「小さな寂しさ」を丸く包み込んだ初期濾過結晶。トゲトゲしていたはずの溜息は、すべて桃色のクリームへ中和されています。',
    passiveCoinBonusPct: 3,
    acquisitionHintJa: 'スイーツタワーの崩壊またはカプセル獲得で入手',
  },
  {
    id: 'col-02',
    index: 2,
    nameJa: '三日月シュガーサブレ',
    category: 'sweets',
    rarity: 1,
    iconAsset: 'assets/icons/col-02.png',
    surfaceFlavorJa:
      '発酵バターの香りに包まれた三日月型のサクサク焼き菓子。表面にまぶされた銀色のざらめが、ランプの光を優しく反射します。',
    deepTruthFlavorJa:
      '夜更けに何度も寝返りを打つ「眠れない焦り」を焼き固めた安定化プレート。欠けた月のかたちは、まだ満ちきらない微睡みの波形そのものです。',
    passiveCoinBonusPct: 3,
    acquisitionHintJa: 'プッシャー手前へのスイーツドロップで入手',
  },
  {
    id: 'col-03',
    index: 3,
    nameJa: '綿雲メレンゲパフェ',
    category: 'sweets',
    rarity: 2,
    iconAsset: 'assets/icons/col-03.png',
    surfaceFlavorJa:
      'ふわふわの雲みたいなコットンキャンディとバニラアイスを重ねた特製パフェ。ルルがつまみ食いして鼻先にクリームをつける常習犯です。',
    deepTruthFlavorJa:
      '冷たい消毒液の匂いの記憶を覆い隠すために調合された多層緩衝スイーツ。甘いバニラの香気層が、無機質な白い部屋の残像を遠ざけます。',
    passiveCoinBonusPct: 5,
    acquisitionHintJa: 'スイーツタワーの崩壊報酬で入手',
  },
  {
    id: 'col-04',
    index: 4,
    nameJa: '銀河ジュレの琥珀糖',
    category: 'sweets',
    rarity: 3,
    iconAsset: 'assets/icons/col-04.png',
    surfaceFlavorJa:
      '外はシャリッと薄氷のよう、中はぷるぷるの星雲ジュレを閉じ込めた宝石菓子。光にかざすと紫と水色のグラデーションが揺らめきます。',
    deepTruthFlavorJa:
      '言葉にできなかった「置いていかれる不安」を糖衣膜で封じた結晶標本。固い殻の内側で、震えていた感情が静かな夜空の色へと澄んでいきます。',
    passiveCoinBonusPct: 8,
    acquisitionHintJa: '中位以上のスイーツタワーまたは放置報酬で入手',
  },
  {
    id: 'col-05',
    index: 5,
    nameJa: '夢見心地のミルフィーユ塔',
    category: 'sweets',
    rarity: 4,
    iconAsset: 'assets/icons/col-05.png',
    surfaceFlavorJa:
      '何百層ものパイ生地とカスタードに金平糖を散りばめた贅沢なケーキタワー。崩さずに切り分けるには魔法のナイフが必要です。',
    deepTruthFlavorJa:
      '幾晩も積み重なった長い眠りの日付を、一枚ずつ甘いパイ層へと置換した時間記録体。どの層をめくっても、苦い記憶が再燃しないよう処理されています。',
    passiveCoinBonusPct: 12,
    acquisitionHintJa: '大型スイーツタワー崩壊時に低確率で入手',
  },
  {
    id: 'col-06',
    index: 6,
    nameJa: '暁プリズムの祝祭タルト',
    category: 'sweets',
    rarity: 5,
    iconAsset: 'assets/icons/col-06.png',
    surfaceFlavorJa:
      '七色の果実シロップと朝焼け色の砂糖細工で飾られた、工房最高峰のスペシャリテ。ひと口ごとに温かい陽だまりの味が広がります。',
    deepTruthFlavorJa:
      'もっとも深い夜の底を通り抜けた証として結実する「目覚め前夜」の祝福結晶。暗い悪夢の澱が完全に濾過されたときだけ、この茜色の輝きが宿ります。',
    passiveCoinBonusPct: 20,
    acquisitionHintJa: 'フィーバー中のスイーツ獲得または高難度ドロップで入手',
  },

  // === Category 2: starlight (6 items, col-07 .. col-12) ===
  {
    id: 'col-07',
    index: 7,
    nameJa: '流星群の金平糖瓶',
    category: 'starlight',
    rarity: 1,
    iconAsset: 'assets/icons/col-07.png',
    surfaceFlavorJa:
      'パステルカラーの金平糖がぎっしり詰まった小瓶。振るとシャラシャラと星が触れ合うみたいな涼やかな音が響きます。',
    deepTruthFlavorJa:
      '夢の表層に降り注ぐ細かなノイズ粒子を捕捉し、角のある砂糖粒へと無害化した初期回収ボトル。小さな突起ひとつひとつが浄化済みの棘です。',
    passiveCoinBonusPct: 3,
    acquisitionHintJa: '通常プレイのスイーツ・カプセル落下で入手',
  },
  {
    id: 'col-08',
    index: 8,
    nameJa: '宵闇シロップの砂時計',
    category: 'starlight',
    rarity: 2,
    iconAsset: 'assets/icons/col-08.png',
    surfaceFlavorJa:
      'ラベンダー蜂蜜とブルーベリーの濃厚シロップがゆっくり滴るガラスの砂時計。パンケーキにかけると夜空の模様が描けます。',
    deepTruthFlavorJa:
      '眠る人の体感時間を穏やかに引き延ばし、急激な悪夢の奔流をせき止める粘性緩衝器。落ちる雫が甘いほど、夜の痛みはゆっくり薄まります。',
    passiveCoinBonusPct: 5,
    acquisitionHintJa: 'スイーツタワーまたは長時間オフライン報酬で入手',
  },
  {
    id: 'col-09',
    index: 9,
    nameJa: '天球儀の飴細工',
    category: 'starlight',
    rarity: 2,
    iconAsset: 'assets/icons/col-09.png',
    surfaceFlavorJa:
      '透き通るミント飴のリングを幾重にも組み合わせた繊細な球体オブジェ。工房の窓辺でくるくると回りながら虹を作ります。',
    deepTruthFlavorJa:
      '夢境の座標軸が迷子にならないよう繋ぎ止める糖質ジャイロスコープ。深い眠りの海を漂う意識へ、「帰る場所」の方角を示し続けています。',
    passiveCoinBonusPct: 5,
    acquisitionHintJa: 'カプセルコインの効果またはタワー崩壊で入手',
  },
  {
    id: 'col-10',
    index: 10,
    nameJa: '眠り姫の星雫ドロップ',
    category: 'starlight',
    rarity: 3,
    iconAsset: 'assets/icons/col-10.png',
    surfaceFlavorJa:
      'ソーダと白桃の風味が溶け合う、涙型のきらきらキャンディ。舌の上で転がすと、優しいオルゴールを聴いた後みたいに心が落ち着きます。',
    deepTruthFlavorJa:
      '眠りのなかで流された「声にならない涙」をそのまま結晶化した純度99%の星雫。塩辛かったはずの雫は、ルルの祈りで甘い白桃色に変えられました。',
    passiveCoinBonusPct: 8,
    acquisitionHintJa: 'スイーツドロップおよび放置報酬で入手',
  },
  {
    id: 'col-11',
    index: 11,
    nameJa: 'オーロラ結晶の氷砂糖',
    category: 'starlight',
    rarity: 4,
    iconAsset: 'assets/icons/col-11.png',
    surfaceFlavorJa:
      '極夜の空に揺れるオーロラをそのまま閉じ込めた大粒のロックキャンディ。紅茶に浮かべるとカップの中に小さな天の川が生まれます。',
    deepTruthFlavorJa:
      '凍りついた記憶の断片を温かな光波長へと屈折させる高次プリズム鉱。冷たい孤独の記憶も、この結晶を通せば優しい追憶の灯りになります。',
    passiveCoinBonusPct: 12,
    acquisitionHintJa: '高倍率時のカプセル・タワー獲得で入手',
  },
  {
    id: 'col-12',
    index: 12,
    nameJa: '一番星のコンフィチュール',
    category: 'starlight',
    rarity: 5,
    iconAsset: 'assets/icons/col-12.png',
    surfaceFlavorJa:
      '夜明け前の空で最後まで輝く一番星を煮詰めた黄金色のジャム。蓋を開けた瞬間、希望みたいに澄んだ柑橘と花の香りが溢れ出します。',
    deepTruthFlavorJa:
      'どれほど深い闇のなかでも決して消えなかった「もう一度笑いたい」という願いの原液。匣庭全体を動かすもっとも純粋な救済エネルギー源です。',
    passiveCoinBonusPct: 20,
    acquisitionHintJa: '後半ステージのレアスイーツドロップで入手',
  },

  // === Category 3: unicorn (6 items, col-13 .. col-18) ===
  {
    id: 'col-13',
    index: 13,
    nameJa: 'ユニコーンの綿飴たてがみ',
    category: 'unicorn',
    rarity: 1,
    iconAsset: 'assets/icons/col-13.png',
    surfaceFlavorJa:
      'ピンク・ラベンダー・ミントの三色がくるんと巻いた夢色わたあめ。ルルの縦ロール髪にそっくりだと評判の看板お菓子です。',
    deepTruthFlavorJa:
      'かつて幼い指先がぎゅっと握りしめていた、小さなぬいぐるみの毛並みの記憶。擦り切れるほど撫でられた温もりが、今も甘い繊維として残っています。',
    passiveCoinBonusPct: 3,
    acquisitionHintJa: '序盤のスイーツタワー・カプセルから入手',
  },
  {
    id: 'col-14',
    index: 14,
    nameJa: '虹色蹄鉄のアイシングクッキー',
    category: 'unicorn',
    rarity: 2,
    iconAsset: 'assets/icons/col-14.png',
    surfaceFlavorJa:
      'パステル七色のシュガーグレーズで彩られた幸運のホースシュークッキー。お守りとしてポケットに忍ばせる常連さんもいるのだとか。',
    deepTruthFlavorJa:
      '悪夢の追跡を振り切るために夢路へ刻まれた守護のステップ痕。「大丈夫、怖いものはここまで来られないよ」という境界印の役割を持ちます。',
    passiveCoinBonusPct: 5,
    acquisitionHintJa: 'スイーツドロップで入手',
  },
  {
    id: 'col-15',
    index: 15,
    nameJa: '夢喰い角のホワイトショコラ',
    category: 'unicorn',
    rarity: 3,
    iconAsset: 'assets/icons/col-15.png',
    surfaceFlavorJa:
      'パールパウダーが煌めく螺旋状のホワイトチョコレート。ミルキーで濃厚な口溶けが、疲れた頭をとろりと癒やしてくれます。',
    deepTruthFlavorJa:
      'ルルのカチューシャの角と同調する小型の悪夢吸収アンテナ。「怖い夢を食べてね」と囁かれたあの日から、角はずっと苦い闇を吸い上げ続けています。',
    passiveCoinBonusPct: 8,
    acquisitionHintJa: '特殊コイン連鎖やタワー崩壊で入手',
  },
  {
    id: 'col-16',
    index: 16,
    nameJa: '子守唄のパールドラジェ',
    category: 'unicorn',
    rarity: 3,
    iconAsset: 'assets/icons/col-16.png',
    surfaceFlavorJa:
      '真珠色の糖衣でアーモンドを包んだ上品な祝い菓子。小箱の中で触れ合うたび、誰かの優しいハミングみたいな余韻が響きます。',
    deepTruthFlavorJa:
      '眠れない夜に枕元で繰り返された不器用な子守唄の音声結晶。ルルが時々おっとり歌い出すメロディは、このドラジェに刻まれた記憶の反響です。',
    passiveCoinBonusPct: 8,
    acquisitionHintJa: 'カプセル獲得またはオフライン帰還ボーナスで入手',
  },
  {
    id: 'col-17',
    index: 17,
    nameJa: '揺籃の羽根マシュマロ',
    category: 'unicorn',
    rarity: 4,
    iconAsset: 'assets/icons/col-17.png',
    surfaceFlavorJa:
      '天使の羽根をかたどった、口に入れた瞬間にふわりと消える雪色マシュマロ。ホットミルクに浮かべると甘い雲になります。',
    deepTruthFlavorJa:
      '急降下する夢（落下の悪夢）を受け止める緊急浮力クッション。意識が暗い底へ落ちそうになるたび、無数の白い羽根が優しく抱きとめます。',
    passiveCoinBonusPct: 12,
    acquisitionHintJa: 'フィーバー中のプライズ獲得で入手',
  },
  {
    id: 'col-18',
    index: 18,
    nameJa: '星喰いユニコーンの誓いティアラ',
    category: 'unicorn',
    rarity: 5,
    iconAsset: 'assets/icons/col-18.png',
    surfaceFlavorJa:
      '銀細工のような繊細なアメ細工に星粒ダイヤを飾った小さな王冠。光を受けるたび、七色の祝福がステージいっぱいに広がります。',
    deepTruthFlavorJa:
      'ひとりの小さな夢守りが交わした永遠の約束の証。「あなたが眩しい朝へ帰れるその瞬間まで、最後のひと粒の闇もわたしが甘い星に変えてみせる」。',
    passiveCoinBonusPct: 20,
    acquisitionHintJa: 'レアカプセルまたは高段階コレクション報酬で入手',
  },

  // === Category 4: apparatus (6 items, col-19 .. col-24) ===
  {
    id: 'col-19',
    index: 19,
    nameJa: '砂糖ガラスの濾過フラスコ',
    category: 'apparatus',
    rarity: 1,
    iconAsset: 'assets/icons/col-19.png',
    surfaceFlavorJa:
      '琥珀飴を吹いて作られた丸底フラスコ。中ではピンク色のいちごシロップがぷくぷくと可愛い泡を立てています。',
    deepTruthFlavorJa:
      '匣庭の上段デッキ裏に接続された一次濾過器。外縁から流れ込む冷たい黒星砂を最初に受け止め、熱と糖分で無害なシロップへと融解します。',
    passiveCoinBonusPct: 3,
    acquisitionHintJa: '通常プレイのカプセル・タワーから入手',
  },
  {
    id: 'col-20',
    index: 20,
    nameJa: '微睡み沈殿の目盛りビーカー',
    category: 'apparatus',
    rarity: 2,
    iconAsset: 'assets/icons/col-20.png',
    surfaceFlavorJa:
      '星の目盛りが描かれたパステル実験グラス。底に沈んだざらめ糖をスプーンでかき混ぜると、きらきらと光の渦が立ち昇ります。',
    deepTruthFlavorJa:
      'プッシャーの左右ガター（側溝）へ押し出された「どうしても甘くできなかった重い澱」を安全に沈殿・封じ込める隔離容器です。',
    passiveCoinBonusPct: 5,
    acquisitionHintJa: 'スイーツドロップまたはオフライン報酬で入手',
  },
  {
    id: 'col-21',
    index: 21,
    nameJa: 'ぜんまい仕掛けの計量スプーン',
    category: 'apparatus',
    rarity: 3,
    iconAsset: 'assets/icons/col-21.png',
    surfaceFlavorJa:
      'ハート型のねじ巻きがついた金色のティースプーン。手を離してもトコトコ動いて、勝手に角砂糖を紅茶へ運んでくれます。',
    deepTruthFlavorJa:
      'ルルの魔力が少し疲れて居眠りしてしまった時でも、決して夢の濾過が止まらないよう設計された自律補助機構（オートドロップ回路の原型）です。',
    passiveCoinBonusPct: 8,
    acquisitionHintJa: 'オートドロップ活用中やタワー崩壊で入手',
  },
  {
    id: 'col-22',
    index: 22,
    nameJa: '記憶波形のオルゴールシリンダー',
    category: 'apparatus',
    rarity: 4,
    iconAsset: 'assets/icons/col-22.png',
    surfaceFlavorJa:
      '細かな星型の突起が並んだ真鍮色のオルゴール部品。回すと工房のBGMと同じ、懐かしくて優しいワルツを奏でます。',
    deepTruthFlavorJa:
      '眠る人の「幸せだった日の記憶」を音響パターンとして記録した再生ドラム。悪夢のノイズが強まる夜ほど、この優しい旋律が増幅されます。',
    passiveCoinBonusPct: 12,
    acquisitionHintJa: '中盤以降のカプセル・タワー獲得で入手',
  },
  {
    id: 'col-23',
    index: 23,
    nameJa: '心拍同調の銀砂糖ペンデュラム',
    category: 'apparatus',
    rarity: 4,
    iconAsset: 'assets/icons/col-23.png',
    surfaceFlavorJa:
      '銀色のリボンに吊るされた星型クリスタルキャンディの振り子。プッシャーの往復リズムに合わせて、ちりん、と澄んだ音を鳴らします。',
    deepTruthFlavorJa:
      'コインプッシャーの前後ストローク周期を、眠り続ける大切な人の穏やかな呼吸と心拍リズムへ正確に同期させるための調律振り子です。',
    passiveCoinBonusPct: 12,
    acquisitionHintJa: '高段階のスイーツタワー崩壊で入手',
  },
  {
    id: 'col-24',
    index: 24,
    nameJa: '星明かりの揺籃コア・レゾネーター',
    category: 'apparatus',
    rarity: 5,
    iconAsset: 'assets/icons/col-24.png',
    surfaceFlavorJa:
      '精巧な金色の歯車と虹色シュガークリスタルが融合した、菓子工房の心臓部モデル。覗き込むと万華鏡のように無数の星が瞬いています。',
    deepTruthFlavorJa:
      '夢境維持装置『スターライト・クレイドル』の中枢核。幾千ものシュガーコインの輝きを束ね、眠る人の魂を傷つけないまま穏やかな目覚めの朝へと導きます。',
    passiveCoinBonusPct: 20,
    acquisitionHintJa: '深層ステージ到達後のレアプライズ獲得で入手',
  },
];

export const COLLECTION_MAP: Readonly<Record<string, CollectionItem>> = Object.freeze(
  Object.fromEntries(COLLECTION_ITEMS.map((item) => [item.id, item])),
);

/**
 * Computes the total passive coin multiplier bonus percentage from collected items.
 * First copy of each item grants its full `passiveCoinBonusPct`; extra copies up to 10
 * grant +15% of `passiveCoinBonusPct` each so duplicate drops remain rewarding.
 */
export function computeTotalCollectionBonusPct(
  collectedCounts: Readonly<Record<string, number>>,
): number {
  let totalPct = 0;
  for (const item of COLLECTION_ITEMS) {
    const rawCount = collectedCounts[item.id] ?? 0;
    if (!Number.isFinite(rawCount) || rawCount <= 0) {
      continue;
    }
    const count = Math.floor(rawCount);
    const duplicateStacks = Math.min(Math.max(count - 1, 0), 10);
    totalPct += item.passiveCoinBonusPct * (1 + duplicateStacks * 0.15);
  }
  return Math.round(totalPct * 100) / 100;
}
