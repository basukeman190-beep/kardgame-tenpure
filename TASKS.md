# TASKS.md — 実装タスク分解

> 仕様の詳細は [SPEC.md](./SPEC.md) を参照。

---

## フェーズ1：環境構築・プロジェクトセットアップ

- [ ] **1-1** Vite + React + TypeScript でプロジェクト初期化
  ```bash
  npm create vite@latest . -- --template react-ts
  ```
- [ ] **1-2** Tailwind CSS を導入・設定
- [ ] **1-3** 以下の依存パッケージをインストール
  - `jspdf`
  - `html2canvas`
  - `zustand`
  - `react-router-dom`
- [ ] **1-4** フォルダ構成を作成
  - `src/assets/` `src/components/` `src/config/` `src/pages/` `src/stores/` `src/types/` `src/utils/`
- [ ] **1-5** プレースホルダー画像を `src/assets/` に配置（本番テンプレートを受け取るまでの仮画像）
- [ ] **1-6** GitHub Pages デプロイ設定
  - `vite.config.ts` の `base` をリポジトリ名に設定
  - `gh-pages` パッケージのインストール・`package.json` の `deploy` スクリプト追加
- [ ] **1-7** React Router の基本ルーティング設定（`/`, `/cards/new`, `/cards/:id/edit`, `/print`）

---

## フェーズ2：型定義・データモデル

- [ ] **2-1** `src/types/card.ts` に TypeScript 型定義を実装
  - `CardType`, `BaseCard`, `StatCard`, `MedicineCard`, `SupportCard`, `CardData`
- [ ] **2-2** `src/utils/storage.ts` に localStorage 読み書きユーティリティを実装
  - `loadCards(): CardData[]`
  - `saveCards(cards: CardData[]): void`
- [ ] **2-3** `src/config/cardTemplates.ts` にイラスト枠座標の定義ファイルを作成（値は TBD プレースホルダー）
- [ ] **2-4** `src/stores/cardStore.ts` に Zustand ストアを実装
  - `cards` state
  - `addCard(card)` `updateCard(card)` `deleteCard(id)` アクション
  - 初期化時に localStorage からロード、変更時に自動保存

---

## フェーズ3：カードプレビューコンポーネント

- [ ] **3-1** `src/components/CardPreview.tsx` を実装
  - カードサイズ（63×88mm比率）のコンテナを `relative` で配置
  - テンプレート画像を `<img>` で背景として表示（`position: absolute, inset: 0`）
  - `cardTemplates.ts` の座標を元にイラスト枠を `position: absolute` で配置
  - イラスト画像を枠内に `object-fit: cover` でクリッピング表示
  - テキストフィールド（名前・とくせい・せつめい）を所定位置に重ね表示
  - 数値項目（精神作用・神経ブロック・鎮痛性・4つ目）を所定位置に表示
  - サポートカード用の簡略レイアウト
- [ ] **3-2** `src/components/CardBack.tsx` を実装（裏面の共通デザイン表示）
- [ ] **3-3** プレビューの表示精度を確認（フォントサイズ・位置）

---

## フェーズ4：カード一覧画面

- [ ] **4-1** `src/pages/HomePage.tsx` を実装
  - Zustand ストアからカード一覧を取得・表示
  - カード種類フィルタータブ（全て / ウイルス / 細菌 / 薬 / サポート）
- [ ] **4-2** `src/components/CardGrid.tsx` を実装
  - カードサムネイル（CardPreview の縮小版）+ 名前 + 種類バッジ
  - 「編集」ボタン → `/cards/:id/edit` へ遷移
  - 「削除」ボタン → 確認ダイアログ → ストアから削除
- [ ] **4-3** 「新規作成」ボタン → `/cards/new` へ遷移
- [ ] **4-4** 「印刷する」ボタン → `/print` へ遷移

---

## フェーズ5：カード作成/編集画面

- [ ] **5-1** `src/pages/CardEditorPage.tsx` を実装
  - URL パラメータから新規作成 or 編集を判定
  - 編集時：ストアからカードデータをロードしてフォームに初期値をセット
- [ ] **5-2** `src/components/CardForm.tsx` を実装
  - カード種類セレクター（新規作成時のみ表示）
  - 名前テキスト入力（必須バリデーション）
  - とくせいテキスト入力（ウイルス・細菌・薬のみ表示）
  - せつめいテキストエリア
  - 数値スライダー × 3（精神作用・神経ブロック・鎮痛性）（ウイルス・細菌・薬のみ表示）
  - 薬カード：「抗菌 / 抗ウイルス」ラジオボタン + 数値スライダー
  - ウイルスカード：抗ウイルス 数値スライダー（固定ラベル）
  - 細菌カード：抗菌 数値スライダー（固定ラベル）
  - イラスト画像アップロード（`<input type="file" accept="image/*">`）
- [ ] **5-3** `src/utils/imageUtils.ts` を実装
  - ファイルを Base64 に変換
  - 画像を最大 300×300px に圧縮（Canvas APIを使用）して localStorage 容量を節約
- [ ] **5-4** 左フォーム + 右 CardPreview の2カラムレイアウトを実装（リアルタイム同期）
- [ ] **5-5** 「保存」ボタン → バリデーション通過後、Zustand ストアに保存 → 一覧画面へ遷移
- [ ] **5-6** 「キャンセル」ボタン → 確認ダイアログ（変更がある場合）→ 一覧画面へ遷移

---

## フェーズ6：印刷設定・PDF出力

- [ ] **6-1** `src/pages/PrintPage.tsx` を実装
  - ストアから全カード取得
  - チェックボックス + 枚数スピナーのリスト表示
  - A4 レイアウトプレビュー（3×3グリッド）
  - 両面印刷の手順説明テキスト
- [ ] **6-2** `src/components/PrintLayout.tsx` を実装
  - A4比率のコンテナ内に CardPreview を3×3で並べる
  - 各カード間に点線カット線を CSS で描画
- [ ] **6-3** `src/utils/pdfGenerator.ts` を実装
  - 選択カードを枚数分展開してページ割り当て計算
  - html2canvas で表面の各A4ページをキャプチャ
  - 裏面ページを同数生成（CardBack コンポーネントをキャプチャ）
  - jsPDF で 表面ページ + 裏面ページ を1つのPDFに結合
  - jsPDF の `setLineDash` で点線カット線を描画（または CSS側で対応）
  - PDFをダウンロード
- [ ] **6-4** 「PDFをダウンロード」ボタンの実装・動作確認

---

## フェーズ7：アセット統合・仕上げ

- [ ] **7-1** テンプレート画像が提供されたら `src/assets/` に配置し、プレースホルダーと差し替え
- [ ] **7-2** `cardTemplates.ts` のイラスト枠座標を実際の値に更新
- [ ] **7-3** 裏面共通デザイン画像（`card-back.png`）を配置
- [ ] **7-4** フォント調整（テンプレートの雰囲気に合わせて Google Fonts 等を検討）
- [ ] **7-5** サポートカードのイラスト枠有無を確認し `cardTemplates.ts` を更新
- [ ] **7-6** 数値項目の表示スタイルを確定・実装（テキストのみ or プログレスバーあり）
- [ ] **7-7** localStorage 容量超過時のエラーハンドリング（ユーザーへの警告表示）
- [ ] **7-8** 画像読み込み失敗時のフォールバック表示

---

## フェーズ8：テスト・デプロイ

- [ ] **8-1** 全カード種類での作成・編集・削除を手動テスト
- [ ] **8-2** リアルタイムプレビューの同期確認
- [ ] **8-3** PDF出力し、A4に9枚・点線カット線・両面構成を確認
- [ ] **8-4** ブラウザリロード後にデータが localStorage から復元されることを確認
- [ ] **8-5** 実機で印刷テスト（Chrome 印刷ダイアログ → 実際に切り取りカードとして使用できるか確認）
- [ ] **8-6** `npm run build` でビルドエラーがないことを確認
- [ ] **8-7** GitHub Pages にデプロイ（`npm run deploy`）
- [ ] **8-8** デプロイ先の URL でブラウザ動作確認

---

## 将来対応（スコープ外・拡張候補）

- [ ] ゲームルール説明ページの追加
- [ ] 画像ライブラリ（事前登録アセット）からのイラスト選択機能
- [ ] JSON エクスポート / インポート機能（デバイス間移行）
- [ ] 複数デッキの管理・切り替え機能
