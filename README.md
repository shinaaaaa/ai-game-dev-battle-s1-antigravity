# 『シュガー・ステラ・プッシャー ～星喰いユニコーンと夢見る匣庭～』(Sugar Stella Pusher: Starlight Cradle)

パステルカラー・星・月・ユニコーン・スイーツ・魔法をモチーフとした **ゆめかわ3D物理コイン落とし** ゲームです。

- **公開プレイURL (GitHub Pages)**: <https://shinaaaaa.github.io/ai-game-dev-battle-s1-antigravity/>
- **リポジトリURL**: <https://github.com/shinaaaaa/ai-game-dev-battle-s1-antigravity>

---

## 作品概要 (Overview)

表向きは夢守りディーラー美少女 **ルル・メルティエ (Lulu Meltier)** と一緒に甘い星砂糖のコインやスイーツタワーを集めるキラキラ可愛い星屑菓子工房のコインプッシャーですが、コレクション図鑑・特殊コインのフレーバーテキスト・段階的に変化する背景オブジェクト・断片日記『星砂糖の観察記録』を読み解くことで、「眠り続ける大切な人の悪夢を濾過し、甘い『夢の結晶（シュガーコイン）』へ変換し続ける夢境維持装置」という切なくも温かい救済の物語が浮かび上がる二層構造を備えています。

### 主な特徴
- **ノンストレス×爽快インフレ設計**: コイン投入数制限・スタミナ・タイムゲート・クールタイム一切なし。オートドロップやオフライン放置進行にも対応。
- **完全広告フリー (Zero Ads / Non-Pay-to-Win)**: ゲーム内に広告要素や有利化課金要素は一切含まれません。
- **スマホ縦画面 (9:16) ＆ PCブラウザ完全対応**: 片手親指操作に最適化したモバイルレイアウトと、PC向けアスペクト比維持筐体フレーム＋マウス操作に対応。

---

## 技術スタック (Tech Stack)

- **Frontend / UI**: TypeScript, Vite 8, React 19, Tailwind CSS 4, Lucide Icons
- **3D Rendering & Physics**: Three.js + `@dimforge/rapier3d-compat` (WebAssembly 3D物理演算)
- **State & Persistence**: Zustand + IndexedDB (`localStorage` フォールバックおよびJSONセーブデータ入出力対応・完全クライアント完結型)
- **Audio & Asset Pipeline**: Web Audio API プロシージャルBGM/SE/ボイスチャイム合成 ＋ Google Colab (L4 GPU / Style-Bert-VITS2・MusicGen・SDXL) 自動生成連携パイプライン
- **CI/CD & Hosting**: GitHub Actions + GitHub Pages (`Vitest` + `Playwright`)

---

## ローカル開発・テスト・ビルド手順 (Development)

Node.js `22.x` 以上が必要です。

```bash
# 依存パッケージのインストール
npm install

# 開発サーバー起動
npm run dev

# 型チェック
npm run typecheck

# ユニットテスト実行 (Vitest)
npm test

# 本番ビルド生成
npm run build

# ビルド成果物のローカルプレビュー
npm run preview
```

---

## AI生成コンテンツに関する表記 (AI Generation Disclosure)

**【日本語】**
本作品『シュガー・ステラ・プッシャー ～星喰いユニコーンと夢見る匣庭～』に含まれるプログラムコード、イラストレーション・画像アセット、音楽（BGM・効果音）、音声（AIおよび音声合成技術によるキャラクターボイス・音声演出）、ならびにシナリオ・フレーバーテキスト等のすべてのコンテンツは、AI（人工知能）および音声合成技術を用いて生成・構築されたものです。

**[English]**
All content in *Sugar Stella Pusher: Starlight Cradle*—including program source code, illustrations and visual assets, music and sound effects, character voices (generated using AI and speech synthesis technologies), and narrative/flavor text—was generated and built using Artificial Intelligence (AI) and speech synthesis technologies.

---

## 免責事項 (AS-IS Disclaimer / Zero Liability Notice)

**【日本語】**
本ソフトウェアは「現状有姿（AS-IS）」で提供され、明示または黙示を問わず、動作保証・特定目的への適合性・不具合の不存在を含むいかなる保証も行いません。本ソフトウェアの利用、利用不能、セーブデータの消失・破損、またはプログラムの不具合等によって生じたいかなる直接的・間接的損害についても、開発者および公開者は一切の責任を負わないものとします。

**[English]**
THIS SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NONINFRINGEMENT. THE DEVELOPERS AND PUBLISHERS ASSUME ZERO LIABILITY AND SHALL NOT BE HELD RESPONSIBLE FOR ANY CLAIM, DAMAGES, DATA LOSS, CORRUPTION OF SAVE DATA, DEFECTS, MALFUNCTIONS, OR OTHER LIABILITY ARISING FROM, OUT OF, OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---

## ライセンス (License)

MIT License — 詳細は [LICENSE](./LICENSE) をご参照ください。
