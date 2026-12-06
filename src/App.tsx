import { Sparkles, Star } from 'lucide-react';
import { assetUrl } from './utils/assetUrl';
import { formatNumber } from './utils/formatNumber';

export function App() {
  const initialCoinsLabel = formatNumber(0);
  const resolvedBasePath = assetUrl('');

  return (
    <main
      data-testid="title-screen"
      className="min-h-full w-full flex flex-col items-center justify-center px-4 py-6 bg-gradient-to-b from-pink-100 via-purple-100 to-sky-100 text-[#4a2545] select-none"
    >
      <div className="w-full max-w-md rounded-3xl border-2 border-pink-200/90 bg-white/85 backdrop-blur-md shadow-xl p-6 flex flex-col items-center text-center gap-4">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-pink-200/80 via-purple-200/80 to-sky-200/80 px-3.5 py-1 text-xs font-semibold text-[#6b3468]">
          <Sparkles className="w-3.5 h-3.5 text-pink-500" aria-hidden="true" />
          <span>ゆめかわ3D物理コインプッシャー</span>
          <Star className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
        </div>

        <header className="space-y-1.5">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#592854] leading-snug">
            『シュガー・ステラ・プッシャー ～星喰いユニコーンと夢見る匣庭～』
          </h1>
          <p className="text-xs sm:text-sm font-medium text-[#864d82]">
            Sugar Stella Pusher: Starlight Cradle
          </p>
        </header>

        <div className="w-full flex flex-wrap items-center justify-center gap-2 text-xs">
          <span
            data-testid="hud-coin-count"
            className="inline-flex items-center gap-1.5 rounded-full bg-pink-50 border border-pink-200 px-3 py-1 font-bold text-[#6b3468]"
          >
            <span>シュガーコイン:</span>
            <span>{initialCoinsLabel}</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 border border-sky-200 px-3 py-1 font-mono text-[11px] text-[#4c5b80]">
            <span>Base:</span>
            <span>{resolvedBasePath}</span>
          </span>
        </div>

        <section
          data-testid="title-ai-legal-notice"
          aria-label="AI生成表記および免責事項"
          className="w-full rounded-2xl bg-purple-50/90 border border-purple-200/80 p-3.5 text-left text-[11px] leading-relaxed text-[#5e375b] space-y-1.5"
        >
          <p className="font-bold text-[#4a2545]">
            【AI生成コンテンツに関する表記 / AI Generation Notice】
          </p>
          <p>
            本作品のプログラム・イラスト・音楽・音声（AIおよび音声合成技術）・テキスト等のコンテンツはAIによって生成されたものです。
          </p>
          <p className="font-bold text-[#4a2545] pt-1">
            【免責事項 / AS-IS Disclaimer】
          </p>
          <p>
            本ソフトウェアは現状有姿（AS-IS）で提供され、本ソフトウェアの利用やデータの消失、不具合等によって生じたいかなる損害についても、開発者および公開者は一切の責任を負いません。
          </p>
        </section>
      </div>
    </main>
  );
}

export default App;
