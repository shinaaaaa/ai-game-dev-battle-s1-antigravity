export interface LegalNoticeContent {
  readonly gameTitleJa: string;
  readonly gameTitleEn: string;
  readonly aiHeadingJa: string;
  readonly aiSummaryJa: string;
  readonly aiDetailedBodyJa: string;
  readonly aiToolsCredits: readonly {
    readonly categoryJa: string;
    readonly detailJa: string;
  }[];
  readonly disclaimerHeadingJa: string;
  readonly disclaimerSummaryJa: string;
  readonly disclaimerDetailedBodyJa: string;
}

/**
 * Structured AI Generation Attribution & Full AS-IS Zero-Liability Disclaimer (`F-43`, `F-44`).
 * Consumed by both the Title Screen and the Credits / Settings Modal.
 */
export const LEGAL_NOTICE: LegalNoticeContent = {
  gameTitleJa: '『シュガー・ステラ・プッシャー ～星喰いユニコーンと夢見る匣庭～』',
  gameTitleEn: 'Sugar Stella Pusher: Starlight Cradle',
  aiHeadingJa: '【AI生成コンテンツに関する表記 / AI Generation Notice】',
  aiSummaryJa:
    '本作品のプログラム・イラスト・音楽・音声（AIおよび音声合成技術）・シナリオテキスト等のコンテンツはAIによって生成されたものです。',
  aiDetailedBodyJa:
    '本作品のプログラムコード、キャラクター立ち絵・アイコンイラスト、BGM・効果音、キャラクターボイス（音声合成技術『Style-Bert-VITS2』およびWeb Audio APIプロシージャルチャイム音声合成）、ならびに世界観・フレーバーテキスト・観察記録シナリオ等のすべてのコンテンツは、生成AIおよび音声合成技術を用いて制作されたオリジナルコンテンツです。',
  aiToolsCredits: [
    {
      categoryJa: 'プログラム・設計・3D演出',
      detailJa: 'AIエージェント協調開発（TypeScript / Three.js / Rapier3D / React）',
    },
    {
      categoryJa: 'イラスト・アイコンデザイン',
      detailJa: 'AI画像生成パイプライン（SDXL / プロシージャルアニメセルシェーダ新規生成）',
    },
    {
      categoryJa: 'キャラクター音声合成',
      detailJa: 'Style-Bert-VITS2（Colab L4自動生成パイプライン） / Web Audio API チャイム音声合成',
    },
    {
      categoryJa: '音楽・効果音（BGM / SE）',
      detailJa: 'MusicGen（Colab L4自動生成パイプライン） / Web Audio API リアルタイムシンセサイザー',
    },
    {
      categoryJa: 'シナリオ・世界観テキスト',
      detailJa: 'AI生成テキスト（全コレクション・特殊コイン・『星砂糖の観察記録』全12篇）',
    },
  ],
  disclaimerHeadingJa: '【免責事項 / AS-IS Disclaimer】',
  disclaimerSummaryJa:
    '本ソフトウェアは現状有姿（AS-IS）で提供され、本ソフトウェアの利用やデータの消失、不具合等によって生じたいかなる損害についても、開発者および公開者は一切の責任を負いません。',
  disclaimerDetailedBodyJa:
    '本ソフトウェアは現状有姿（AS-IS）かつ無保証で提供されます。動作の完全性・正確性・特定目的への適合性・セーブデータの永続性についていかなる保証も行いません。本ソフトウェアの利用、利用不能、ブラウザ環境差による不具合、セーブデータの消失・破損、その他本ソフトウェアに関連して生じたいかなる直接的・間接的損害についても、開発者および公開者は一切の責任を負いません。',
};
