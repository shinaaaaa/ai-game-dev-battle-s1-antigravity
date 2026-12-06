import type {
  BackgroundStagePhase,
  DiaryEntry,
  UpgradeId,
} from '../types/contracts';

export interface LuluPhaseTruthAnnotation {
  readonly phase: BackgroundStagePhase;
  readonly headingJa: string;
  readonly noteJa: string;
}

export interface LuluProfileMetadata {
  readonly nameJa: string;
  readonly nameEn: string;
  readonly titleJa: string;
  readonly personalityJa: string;
  readonly heightJa: string;
  readonly favoriteSweetsJa: string;
  readonly charmPointJa: string;
  readonly surfaceBioJa: string;
  readonly phaseAnnotations: Readonly<Record<BackgroundStagePhase, LuluPhaseTruthAnnotation>>;
}

/**
 * Character Profile & progressive stage-unlocked truth annotations for Lulu Meltier (`F-24`).
 */
export const LULU_PROFILE: LuluProfileMetadata = {
  nameJa: 'ルル・メルティエ',
  nameEn: 'Lulu Meltier',
  titleJa: '星屑菓子工房の夢守りディーラー',
  personalityJa: 'おっとり甘やかし×時々ポンコツ系',
  heightJa: '152cm（ユニコーン角カチューシャ込みで160cm！と本人は主張）',
  favoriteSweetsJa: '焼きたての星屑マカロン、ホットミルクに浮かべた羽根マシュマロ',
  charmPointJa: 'パステル色の縦ロール髪と、感情に合わせて揺れるリボン＆角カチューシャ',
  surfaceBioJa:
    '夜空のどこかにある小さな『星屑菓子工房』で、きらきら甘いシュガーコインのプッシャー台をお世話している見習いディーラー少女。頑張る人を優しく褒めて甘やかすのが大好きだけれど、シロップ瓶を倒したり帽子にクリームをつけたりするちょっぴりドジな一面も。',
  phaseAnnotations: {
    1: {
      phase: 1,
      headingJa: '【第I層：星屑菓子工房の案内人】',
      noteJa:
        '「いらっしゃいませっ♪ ここではコインが足りなくなることは絶対にありませんから、好きなだけぽとんって落として癒やされてくださいね」',
    },
    2: {
      phase: 2,
      headingJa: '【第II層：砂糖ガラスの蒸留室にて】',
      noteJa:
        '工房の奥には扉がなく、天井のガラス管から冷たい「黒い星砂」が絶えず流れ込んでいる。ルルは眠い目をこすりながら、それを甘いコインへと変え続けている。',
    },
    3: {
      phase: 3,
      headingJa: '【第III層：星喰いユニコーンの正体】',
      noteJa:
        'その正体は、眠り続ける大切な人が幼い頃から抱きしめていた「ユニコーンのぬいぐるみ」に宿った小さな守護意志。『怖い夢を食べてね』という願いを、今も文字通り守り続けている。',
    },
    4: {
      phase: 4,
      headingJa: '【第IV層：暁の揺籃とやさしい約束】',
      noteJa:
        'すべての悪夢が甘い星砂糖へ濾過されたとき、匣庭には暖かい朝陽が差し込む。目覚めの瞬間に自分がただのぬいぐるみへ戻ってしまうと知りながら、ルルは今日も一番とびきりの笑顔でコインを押し出す。',
    },
  },
};

/**
 * Exact 12 entries (`== 12`) of `『星砂糖の観察記録』` (`F-24`).
 * Spans all 6 `DiaryUnlockCondition['type']` kinds with zero real-time gates.
 */
export const DIARY_ENTRIES: readonly DiaryEntry[] = [
  {
    id: 'diary-01',
    chapterNumber: 1,
    titleJa: '第1記録：星屑菓子工房のはじまり',
    unlockCondition: {
      type: 'lifetime_coins',
      threshold: 100,
      descriptionJa: '累計シュガーコインを 100枚 獲得する',
    },
    bodyJa:
      '今日も星屑菓子工房のプッシャー台は、ことん、ことん、と優しいリズムで動いている。上から落ちてくる原石は少しだけ冷たいけれど、テーブルの上で押し出されて手前のトレイへこぼれ落ちる頃には、甘い香りの『シュガーコイン』に変わるのだ。',
    luluNoteJa:
      'えへへ、観察記録の1ページ目ですっ！あわてて書いていたら、早速ページの端にいちごシロップを垂らしちゃいました……これも甘い記録ってことで許してくださいね♪',
  },
  {
    id: 'diary-02',
    chapterNumber: 2,
    titleJa: '第2記録：扉のないお店の不思議',
    unlockCondition: {
      type: 'total_upgrade_levels',
      threshold: 2,
      descriptionJa: 'ショップ強化の合計レベルを 2 以上にする',
    },
    bodyJa:
      'ふと気づいたことがある。こんなにたくさんのお菓子とコインを焼いているのに、この工房には外へ続く扉がひとつもない。窓の向こうにはいつも淡い紫色の星雲が揺れていて、遠くから規則正しい「誰かの寝息」みたいな波音だけが聞こえてくる。',
    luluNoteJa:
      '扉がなくても寂しくなんてないですよ？ だって今、こうしてあなたがわたしのテーブルの前に来てくれたんですからっ。',
  },
  {
    id: 'diary-03',
    chapterNumber: 3,
    titleJa: '第3記録：黒い星砂とざらめの秘密',
    unlockCondition: {
      type: 'special_coin_types',
      threshold: 2,
      descriptionJa: '特殊コインを 2種類 以上発見する',
    },
    bodyJa:
      '上段デッキの裏側にある濾過フラスコを覗き込むと、天井の管から降りてくる前の原料が見える。それはお菓子の材料には見えない、棘のように冷たくて真っ黒な砂粒だった。けれど魔法の熱と糖衣をまとわせると、不思議なほど綺麗なパステル色に透き通る。',
    luluNoteJa:
      '黒いまま触ると、胸の奥がきゅーって冷たくなるんです。だから急いで、あったかいお砂糖でくるんであげなくちゃ。',
  },
  {
    id: 'diary-04',
    chapterNumber: 4,
    titleJa: '第4記録：こぼれ落ちる澱、すくわれる光',
    unlockCondition: {
      type: 'fever_count',
      threshold: 1,
      descriptionJa: 'フィーバーモードを 1回 発動する',
    },
    bodyJa:
      'なぜ最初から全部をお皿に受け止めず、わざわざコインプッシャーの形をしているのだろう？ 古い設計図の隅に答えがあった。どうしても甘く変換しきれなかった重たい澱（おり）を左右の溝へ逃がし、純粋に澄んだ結晶だけを手前の『心』へ届けるための選別機構なのだと。',
    luluNoteJa:
      'でもフィーバーの時は別ですっ！星明かりの壁を立てて、ぜんぶまとめてキラキラの祝福に変えちゃう大チャンスなんですよーっ♪',
  },
  {
    id: 'diary-05',
    chapterNumber: 5,
    titleJa: '第5記録：ガラスの空の向こう側',
    unlockCondition: {
      type: 'sweet_tower_count',
      threshold: 1,
      descriptionJa: 'コレクションアイテム（スイーツ）を 1個 獲得する',
    },
    bodyJa:
      '甘いケーキタワーが崩れた瞬間、天井の星雲がほんの一瞬だけ透けて、向こう側の景色が見えた。白いシーツ、窓辺の花瓶、静かに上下する胸元。――ああ、ここはただのお菓子屋さんじゃない。深く永い眠りについた「あの人」の夢の内側、『夢境維持装置』なのだ。',
    luluNoteJa:
      '……びっくりさせちゃいましたか？ 大丈夫です、怖い場所じゃありません。あの人がゆっくり休めるように守っている、いちばん優しい匣庭なんです。',
  },
  {
    id: 'diary-06',
    chapterNumber: 6,
    titleJa: '第6記録：苦い夜を角砂糖に変える仕事',
    unlockCondition: {
      type: 'collection_count',
      threshold: 4,
      descriptionJa: 'コレクション図鑑を 4種類 以上解放する',
    },
    bodyJa:
      '眠りが長引くほど、人は暗い夢を見やすくなる。「このまま忘れられたらどうしよう」「朝が来なかったらどうしよう」――そんな悪夢の黒い砂が心の底へ届く前に、このプッシャー台で受け止めて甘い『夢の結晶（シュガーコイン）』へ変換し続けること。それがこの装置の本当の役目。',
    luluNoteJa:
      '苦いお薬は誰でも苦手ですからね。どんなに暗い夜も、わたしがぜーんぶ苺とバニラの味に作り替えてみせますっ！',
  },
  {
    id: 'diary-07',
    chapterNumber: 7,
    titleJa: '第7記録：擦り切れたリボンの記憶',
    unlockCondition: {
      type: 'lifetime_coins',
      threshold: 5_000,
      descriptionJa: '累計シュガーコインを 5,000枚 獲得する',
    },
    bodyJa:
      'わたしの頭にあるユニコーン角のカチューシャ。これを見るたび、懐かしい手のひらの温度を思い出す。雨の夜、小さなベッドの上でぎゅっと抱きしめられていた綿の身体。「ルル、わたしの怖い夢を食べてね」と涙声で囁かれた瞬間、わたしの中に小さな星の灯火が宿ったのだ。',
    luluNoteJa:
      'そうなんです……わたし、本当は枕元に置かれた小さなユニコーンのぬいぐるみでした。人間の女の子になれた今でも、背伸びしても152センチしかないんですけどねっ。',
  },
  {
    id: 'diary-08',
    chapterNumber: 8,
    titleJa: '第8記録：ひとりぼっちの夜勤とぜんまい時計',
    unlockCondition: {
      type: 'total_upgrade_levels',
      threshold: 12,
      descriptionJa: 'ショップ強化の合計レベルを 12 以上にする',
    },
    bodyJa:
      'あなたが来る前、わたしは長いあいだ一人でレバーを引き続けていた。おっとりしているせいで時々居眠りしそうになって、慌ててぜんまい仕掛けの自動投入機を作ったりもした。それでも黒い砂の嵐が激しい夜は、角がひび割れそうなほど冷たかった。',
    luluNoteJa:
      'だから、あなたが一緒にコインを落としてくれるようになってから、機械の音がまるで連弾のピアノみたいに楽しそうに鳴るんです。本当にありがとうございます……♪',
  },
  {
    id: 'diary-09',
    chapterNumber: 9,
    titleJa: '第9記録：星喰いユニコーンの誇り',
    unlockCondition: {
      type: 'special_coin_types',
      threshold: 5,
      descriptionJa: '特殊コインを 5種類 以上発見する',
    },
    bodyJa:
      '古来の伝承では夢を喰らう獣は獏（バク）と呼ばれるけれど、あの人が信じてくれたのは「パステル色のユニコーン」だった。だからわたしは星喰いユニコーン。暗い悪夢の星を飲み込んで、虹色の砂糖菓子だけを吐き出す、世界でひとりだけの専属ディーラーだ。',
    luluNoteJa:
      'えっへん！……あいたた、胸を張ったらテーブルの角に腰をぶつけちゃいました……っ。い、今のなしです！かっこいいところだったのにぃ……！',
  },
  {
    id: 'diary-10',
    chapterNumber: 10,
    titleJa: '第10記録：いちばん深い夜の底で',
    unlockCondition: {
      type: 'fever_count',
      threshold: 5,
      descriptionJa: 'フィーバーモードを 5回 発動する',
    },
    bodyJa:
      '眠りの一番深い層から、ひときわ重くて冷たい記憶の塊が降りてきた。それは「目を覚ますことへの怖れ」そのものだった。けれど、これまで積み上げた無数のシュガーコインが一斉に淡い光を放ち、冷たい塊をゆっくりと溶かして、見たこともない朝焼け色の結晶へと変えていく。',
    luluNoteJa:
      '見てください……！工房の空が、夜の色から少しずつ淡い桜色と金色に変わってきましたよ……！',
  },
  {
    id: 'diary-11',
    chapterNumber: 11,
    titleJa: '第11記録：ほどけていく夢境、小鳥の声',
    unlockCondition: {
      type: 'collection_count',
      threshold: 12,
      descriptionJa: 'コレクション図鑑を 12種類 以上解放する',
    },
    bodyJa:
      '天井のガラス管から降ってくる黒い砂が、もうほとんど見えなくなった。代わりに遠くから、カーテンを揺らす春風の音や、朝の街を駆ける小鳥のさえずりが微かに響いてくる。夢境維持装置が役目を終える時は、わたしがこの姿でお話しできる時間の終わりでもある。',
    luluNoteJa:
      '……寂しくないと言えば嘘になっちゃいますけど、泣きませんよ。だって、あの人が笑顔で「おはよう」って言える朝のために、わたしは生まれたんですから。',
  },
  {
    id: 'diary-12',
    chapterNumber: 12,
    titleJa: '第12記録：暁の星砂糖と『おはよう』の約束',
    unlockCondition: {
      type: 'lifetime_coins',
      threshold: 250_000,
      descriptionJa: '累計シュガーコインを 250,000枚 獲得する',
    },
    bodyJa:
      '匣庭いっぱいに暖かい暁のプリズムが満ちていく。たとえ目覚めたあと、この不思議な菓子工房の記憶が淡雪のように溶けてしまったとしても、胸の奥に積もった何万枚もの甘い温もりは決して消えない。枕元の小さなユニコーンは、朝日の中でもずっとあなたを見守っている。',
    luluNoteJa:
      '目覚めの瞬間まで、あと少しだけ時間があるみたいです。さあ、最後のひと粒までとびきり甘くしましょうっ！これからもよろしくね、わたしの大切なパートナーさん♪',
  },
];

export const DIARY_MAP: Readonly<Record<string, DiaryEntry>> = Object.freeze(
  Object.fromEntries(DIARY_ENTRIES.map((entry) => [entry.id, entry])),
);

export interface DiaryEvaluationMetrics {
  readonly lifetimeCoins: number;
  readonly collectedCounts: Readonly<Record<string, number>>;
  readonly specialCoinCounts: Readonly<Record<string, number>>;
  readonly totalFeverCount: number;
  readonly totalSweetTowersCollected: number;
  readonly upgrades: Readonly<Record<UpgradeId, number>>;
  readonly existingUnlockedDiaryIds?: readonly string[];
}

/**
 * Evaluates all 12 `DIARY_ENTRIES` against current gameplay progress metrics
 * and returns the ordered list of unlocked diary IDs (`'diary-01'` .. `'diary-12'`).
 * Never revokes an already unlocked diary ID.
 */
export function evaluateUnlockedDiaryIds(metrics: DiaryEvaluationMetrics): string[] {
  const alreadyUnlocked = new Set(metrics.existingUnlockedDiaryIds ?? []);

  const uniqueCollections = Object.values(metrics.collectedCounts).filter(
    (c) => Number.isFinite(c) && c > 0,
  ).length;
  const uniqueSpecialCoins = Object.values(metrics.specialCoinCounts).filter(
    (c) => Number.isFinite(c) && c > 0,
  ).length;
  const totalUpgradeLevels = Object.values(metrics.upgrades).reduce(
    (sum, lvl) => sum + (Number.isFinite(lvl) && lvl > 0 ? Math.floor(lvl) : 0),
    0,
  );

  const unlocked: string[] = [];
  for (const entry of DIARY_ENTRIES) {
    if (alreadyUnlocked.has(entry.id)) {
      unlocked.push(entry.id);
      continue;
    }

    const { type, threshold } = entry.unlockCondition;
    let currentVal = 0;
    switch (type) {
      case 'lifetime_coins':
        currentVal = metrics.lifetimeCoins;
        break;
      case 'collection_count':
        currentVal = uniqueCollections;
        break;
      case 'special_coin_types':
        currentVal = uniqueSpecialCoins;
        break;
      case 'fever_count':
        currentVal = metrics.totalFeverCount;
        break;
      case 'sweet_tower_count':
        currentVal = metrics.totalSweetTowersCollected;
        break;
      case 'total_upgrade_levels':
        currentVal = totalUpgradeLevels;
        break;
    }

    if (currentVal >= threshold) {
      unlocked.push(entry.id);
    }
  }

  return unlocked;
}

/**
 * Maps unlocked diary count (`0..12`) to the 4 progressive Background Stage Phases (`F-23`):
 * - `0..2`  -> Phase `1` (Pastel Confectionery Workshop)
 * - `3..5`  -> Phase `2` (Sugar-Glass Dream Distillation Chamber)
 * - `6..9`  -> Phase `3` (Astral Slumber Observatory & Memory Constellations)
 * - `10..12` -> Phase `4` (Dawn Starlight Cradle of Gentle Awakening)
 */
export function computeBackgroundStagePhase(
  unlockedDiaryCount: number,
): BackgroundStagePhase {
  if (unlockedDiaryCount >= 10) {
    return 4;
  }
  if (unlockedDiaryCount >= 6) {
    return 3;
  }
  if (unlockedDiaryCount >= 3) {
    return 2;
  }
  return 1;
}
