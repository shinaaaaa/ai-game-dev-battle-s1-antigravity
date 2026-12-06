import type {
  BackgroundStagePhase,
  DialogueTrigger,
  LuluExpression,
} from '../types/contracts';

export interface LuluDialogueLine {
  readonly voiceId: string;
  readonly trigger: DialogueTrigger;
  readonly minPhase: BackgroundStagePhase;
  readonly maxPhase: BackgroundStagePhase;
  readonly expression: LuluExpression;
  readonly textJa: string;
  readonly durationHintMs: number;
}

/**
 * Contextual & Diary-Stage-Aware Dialogue Table for Lulu Meltier (`F-16`, `F-19`).
 * Covers all 8 `DialogueTrigger`s and all 7 `LuluExpression`s with canonical `voiceId`s
 * consumed by M4's audio manifest & M6's Colab Style-Bert-VITS2 synthesis pipeline.
 */
export const LULU_DIALOGUES: readonly LuluDialogueLine[] = [
  // === 1. title_call ===
  {
    voiceId: 'v_title_01',
    trigger: 'title_call',
    minPhase: 1,
    maxPhase: 2,
    expression: 'smile',
    textJa:
      'シュガー・ステラ・プッシャーへようこそ♪ 星屑菓子工房で、あま〜い夢のひとときをご一緒しましょうねっ。',
    durationHintMs: 4200,
  },
  {
    voiceId: 'v_title_02',
    trigger: 'title_call',
    minPhase: 3,
    maxPhase: 4,
    expression: 'gentle',
    textJa:
      'おかえりなさい、わたしのパートナーさん。夜明けが来るその時まで、優しい星の結晶を一緒に紡ぎましょうね。',
    durationHintMs: 4400,
  },

  // === 2. tap_greeting (8 lines across phases & clumsy/pampering moods) ===
  {
    voiceId: 'v_tap_01',
    trigger: 'tap_greeting',
    minPhase: 1,
    maxPhase: 4,
    expression: 'normal',
    textJa:
      'いつもお疲れさまです♪ ここには急ぐ時計もノルマもありませんから、ぽとん、って気楽にコインを落としてくださいね。',
    durationHintMs: 4000,
  },
  {
    voiceId: 'v_tap_02',
    trigger: 'tap_greeting',
    minPhase: 1,
    maxPhase: 4,
    expression: 'smile',
    textJa:
      'えへへ、そんなにたくさん構ってもらえて幸せですっ♪ ご褒美に焼きたての星屑マカロン、あーんしてあげましょうか？',
    durationHintMs: 4100,
  },
  {
    voiceId: 'v_tap_03',
    trigger: 'tap_greeting',
    minPhase: 1,
    maxPhase: 4,
    expression: 'shy',
    textJa:
      'あっ……ほっぺに粉砂糖がついてましたか！？ こ、こっそりつまみ食いしてたのバレちゃいました……はずかしいですぅ……。',
    durationHintMs: 4100,
  },
  {
    voiceId: 'v_tap_04',
    trigger: 'tap_greeting',
    minPhase: 1,
    maxPhase: 4,
    expression: 'jitome',
    textJa:
      'むーっ、今ユニコーンの角カチューシャをツンツンしましたね？ めっ、ですよ……くすぐったくて耳まで熱くなっちゃうじゃないですかぁ。',
    durationHintMs: 4300,
  },
  {
    voiceId: 'v_tap_05',
    trigger: 'tap_greeting',
    minPhase: 1,
    maxPhase: 4,
    expression: 'surprised',
    textJa:
      'ひゃわわっ！？ いちごシロップの瓶が倒れそうに……っ、ふぅ、セーフです！ びっくりして心臓が金平糖みたいに跳ねちゃいましたっ。',
    durationHintMs: 4200,
  },
  {
    voiceId: 'v_tap_06',
    trigger: 'tap_greeting',
    minPhase: 2,
    maxPhase: 4,
    expression: 'gentle',
    textJa:
      'あなたが落とす一枚一枚が、冷たい夜の砂を溶かしていくんです。……ふふ、隣にいてくれるだけで工房がぽかぽかしますね。',
    durationHintMs: 4300,
  },
  {
    voiceId: 'v_tap_07',
    trigger: 'tap_greeting',
    minPhase: 3,
    maxPhase: 4,
    expression: 'shy',
    textJa:
      'わたしがぬいぐるみだった頃から、ずっと夢見てたんです。いつかこうして声を届けて、「大丈夫だよ」って笑いかけることを……。',
    durationHintMs: 4500,
  },
  {
    voiceId: 'v_tap_08',
    trigger: 'tap_greeting',
    minPhase: 4,
    maxPhase: 4,
    expression: 'gentle',
    textJa:
      'ほら、耳を澄ましてみてください。ガラスの空の向こうから、少しずつ暖かい朝の風と小鳥の声が近づいてきていますよ♪',
    durationHintMs: 4500,
  },

  // === 3. big_win ===
  {
    voiceId: 'v_bigwin_01',
    trigger: 'big_win',
    minPhase: 1,
    maxPhase: 4,
    expression: 'excited',
    textJa:
      'わぁぁっ、すごいですすごいですっ！ キラキラのシュガーコインが雪崩みたいに落ちてきましたよーっ♪',
    durationHintMs: 3600,
  },
  {
    voiceId: 'v_bigwin_02',
    trigger: 'big_win',
    minPhase: 1,
    maxPhase: 4,
    expression: 'smile',
    textJa:
      'ナイスプッシュですっ♪ さすがわたしの自慢のパートナーさん、なでなでして褒めてあげちゃいますね！',
    durationHintMs: 3600,
  },
  {
    voiceId: 'v_bigwin_03',
    trigger: 'big_win',
    minPhase: 3,
    maxPhase: 4,
    expression: 'gentle',
    textJa:
      'こんなにたくさんの夢の結晶が胸へ還っていきます……きっと今夜はとても穏やかな夢が見られますね♪',
    durationHintMs: 3900,
  },

  // === 4. sweet_tower_collapse ===
  {
    voiceId: 'v_tower_01',
    trigger: 'sweet_tower_collapse',
    minPhase: 1,
    maxPhase: 4,
    expression: 'surprised',
    textJa:
      'きゃあっ♪ スイーツタワーがぐらぐらって崩れましたっ！ あま〜いお宝の大収穫チャンスですよーっ！',
    durationHintMs: 3700,
  },
  {
    voiceId: 'v_tower_02',
    trigger: 'sweet_tower_collapse',
    minPhase: 2,
    maxPhase: 4,
    expression: 'excited',
    textJa:
      'やったぁ、記憶のスイーツ結晶をキャッチしましたっ！ コレクション図鑑に新しい秘密が刻まれましたよ♪',
    durationHintMs: 3800,
  },

  // === 5. fever_start ===
  {
    voiceId: 'v_fever_01',
    trigger: 'fever_start',
    minPhase: 1,
    maxPhase: 4,
    expression: 'excited',
    textJa:
      'スターライト・フィーバー開幕ですっ！！ サイドウォール展開！ 一枚残らずぜーんぶ受け止めちゃいましょうーっ♪',
    durationHintMs: 4000,
  },
  {
    voiceId: 'v_fever_02',
    trigger: 'fever_start',
    minPhase: 1,
    maxPhase: 4,
    expression: 'smile',
    textJa:
      '虹色のコインシャワーが止まりませんっ！ いっしょに思いっきりはしゃいじゃいましょうねーっ♪',
    durationHintMs: 3600,
  },
  {
    voiceId: 'v_fever_03',
    trigger: 'fever_start',
    minPhase: 3,
    maxPhase: 4,
    expression: 'excited',
    textJa:
      '星喰いユニコーンの本気、見せてあげますっ！ 暗い夜なんか吹き飛ばす特大の祝福パレードですよーっ！',
    durationHintMs: 4100,
  },

  // === 6. outfit_change ===
  {
    voiceId: 'v_outfit_01',
    trigger: 'outfit_change',
    minPhase: 1,
    maxPhase: 4,
    expression: 'shy',
    textJa:
      'くるりんっ♪ お着替え完了です……ど、どうでしょうか？ 似合ってるって言ってもらえたら、うれしくて飛び跳ねちゃいます……！',
    durationHintMs: 4200,
  },
  {
    voiceId: 'v_outfit_02',
    trigger: 'outfit_change',
    minPhase: 1,
    maxPhase: 4,
    expression: 'smile',
    textJa:
      'えへへ、新しいリボンがふわふわで気分が上がっちゃいます♪ さっそくこの衣装でディーラーのお仕事、張り切っちゃいますね！',
    durationHintMs: 4000,
  },
  {
    voiceId: 'v_outfit_03',
    trigger: 'outfit_change',
    minPhase: 3,
    maxPhase: 4,
    expression: 'gentle',
    textJa:
      'あなたが選んでくれた特別なドレス……ひと針ごとに温かい魔法が宿っているみたいで、胸がいっぱいになります♪',
    durationHintMs: 4200,
  },

  // === 7. offline_return ===
  {
    voiceId: 'v_offline_01',
    trigger: 'offline_return',
    minPhase: 1,
    maxPhase: 2,
    expression: 'smile',
    textJa:
      'おかえりなさいませっ♪ お留守のあいだもぜんまい時計と一緒に、コツコツ甘いシュガーコインを集めておきましたよ！',
    durationHintMs: 4100,
  },
  {
    voiceId: 'v_offline_02',
    trigger: 'offline_return',
    minPhase: 3,
    maxPhase: 4,
    expression: 'gentle',
    textJa:
      'また会いに来てくれて嬉しいです♪ あなたが休んでいる間も、この揺籃の灯火はずっと静かに夢を守り続けていましたよ。',
    durationHintMs: 4300,
  },

  // === 8. diary_milestone ===
  {
    voiceId: 'v_diary_p1',
    trigger: 'diary_milestone',
    minPhase: 1,
    maxPhase: 1,
    expression: 'normal',
    textJa:
      'あっ、『星砂糖の観察記録』の新しいページが見つかりました♪ お時間があるときに、そっと覗いてみてくださいね。',
    durationHintMs: 3900,
  },
  {
    voiceId: 'v_diary_p2',
    trigger: 'diary_milestone',
    minPhase: 2,
    maxPhase: 2,
    expression: 'gentle',
    textJa:
      '観察記録の続きが解放されました……。この菓子工房が本当は何を守っているのか、あなたになら打ち明けられそうです。',
    durationHintMs: 4300,
  },
  {
    voiceId: 'v_diary_p3',
    trigger: 'diary_milestone',
    minPhase: 3,
    maxPhase: 3,
    expression: 'shy',
    textJa:
      '新しい記録が灯りました……。わたしの本当の姿を知っても、変わらず隣でコインを落としてくれたら嬉しいです……。',
    durationHintMs: 4300,
  },
  {
    voiceId: 'v_diary_p4',
    trigger: 'diary_milestone',
    minPhase: 4,
    maxPhase: 4,
    expression: 'gentle',
    textJa:
      '暁の観察記録が刻まれました。長い夜の終わりと、やさしい目覚めの朝……最後まで一緒に見届けてくださいね♪',
    durationHintMs: 4400,
  },
];

export const ALL_DIALOGUE_TRIGGERS: readonly DialogueTrigger[] = [
  'title_call',
  'tap_greeting',
  'big_win',
  'sweet_tower_collapse',
  'fever_start',
  'outfit_change',
  'offline_return',
  'diary_milestone',
];

export const ALL_LULU_EXPRESSIONS: readonly LuluExpression[] = [
  'normal',
  'smile',
  'surprised',
  'shy',
  'jitome',
  'excited',
  'gentle',
];

let selectionCursor = 0;

/**
 * Picks a contextual `LuluDialogueLine` matching `trigger` and `phase`,
 * avoiding consecutive repeats of `prevVoiceId` whenever multiple candidates exist.
 */
export function pickLuluDialogue(
  trigger: DialogueTrigger,
  phase: BackgroundStagePhase,
  prevVoiceId?: string,
): LuluDialogueLine {
  const phaseMatches = LULU_DIALOGUES.filter(
    (line) =>
      line.trigger === trigger &&
      line.minPhase <= phase &&
      phase <= line.maxPhase,
  );

  const pool =
    phaseMatches.length > 0
      ? phaseMatches
      : LULU_DIALOGUES.filter((line) => line.trigger === trigger);

  if (pool.length === 0) {
    return LULU_DIALOGUES[0];
  }

  const nonRepeating =
    prevVoiceId && pool.length > 1
      ? pool.filter((line) => line.voiceId !== prevVoiceId)
      : pool;

  const chosen = nonRepeating[selectionCursor % nonRepeating.length];
  selectionCursor = (selectionCursor + 1) % 10_000;
  return chosen;
}
