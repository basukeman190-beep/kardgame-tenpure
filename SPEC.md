# SPEC.md — カードゲーム制作WebApp 仕様書

## 1. プロジェクト概要

医療系テーマのカードゲーム（ウイルス・細菌・薬・サポートの4種）のカードを、ブラウザ上で作成・管理し、PDF形式で印刷出力できるWebアプリ。印刷したものを切り取るとそのままカードゲームとして使用できる。

| 項目 | 内容 |
|---|---|
| 利用者 | 製作者1人（作成したPDFを仲間に配布する） |
| デバイス | デスクトップブラウザ（Chrome推奨） |
| データ保存 | ブラウザ localStorage（ログイン不要） |
| デプロイ先 | GitHub Pages（静的サイト） |

---

## 2. カード仕様

### 2.1 カード種類一覧

| 種類ID | 表示名 | テンプレート画像 | イラスト枠 |
|---|---|---|---|
| `virus` | ウイルスカード | `assets/template-virus.png` | あり |
| `bacteria` | 細菌カード | `assets/template-bacteria.png` | あり |
| `medicine` | 薬カード | `assets/template-medicine.png` | あり |
| `support` | サポートカード | `assets/template-support.png` | あり |

> **テンプレート画像の仕様：** 各種類ごとに決まったデザイン画像があり、カードの枠・装飾・レイアウトが描かれている。その画像内にイラストを埋め込む「枠」が視覚的に設計されている。

### 2.2 共通フィールド（全4種）

| フィールド | 型 | 説明 |
|---|---|---|
| `id` | string (UUID) | 自動採番 |
| `type` | CardType | `virus` / `bacteria` / `medicine` / `support` |
| `name` | string | カード名（必須） |
| `description` | string | せつめい（複数行テキスト） |
| `illustrationImage` | string \| null | イラスト画像（Base64またはDataURL） |
| `createdAt` | number | 作成日時（Unix timestamp） |
| `updatedAt` | number | 更新日時（Unix timestamp） |

### 2.3 種類別フィールド

#### ウイルスカード・細菌カード（共通構造）

| フィールド | 型 | 説明 | 対応アイコン |
|---|---|---|---|
| `trait` | string | とくせい（短文テキスト） | - |
| `psychicEffect` | number | 精神作用（0〜100 整数） | 🧠 脳 |
| `nerveBlock` | number | 神経ブロック（0〜100 整数） | ⚡ 稲妻 |
| `analgesic` | number | 鎮痛性（0〜100 整数） | 🖐 手 |
| `antiviral` | number | 抗ウイルス（ウイルスカードのみ、0〜100 整数） | 💊 カプセル |
| `antibacterial` | number | 抗菌（細菌カードのみ、0〜100 整数） | 💊 カプセル |

#### 薬カード

ウイルス・細菌カードと同じ構造だが、4つ目の数値項目はカード作成時に「抗菌」か「抗ウイルス」を選択する。

| フィールド | 型 | 説明 | 対応アイコン |
|---|---|---|---|
| `trait` | string | とくせい | - |
| `psychicEffect` | number | 精神作用（0〜100） | 🧠 脳 |
| `nerveBlock` | number | 神経ブロック（0〜100） | ⚡ 稲妻 |
| `analgesic` | number | 鎮痛性（0〜100） | 🖐 手 |
| `effectType` | `'antiviral' \| 'antibacterial'` | 選択する効果の種別（作成時に選択） | 💊 カプセル |
| `effectValue` | number | 選択した効果の数値（0〜100） | 💊 カプセル |

#### サポートカード

| フィールド | 型 | 説明 |
|---|---|---|
| `description` | string | せつめい（複数行） |
| `illustrationImage` | string \| null | イラスト画像（枠あり・確定） |
| ~~`trait`~~ | - | なし |
| ~~数値項目~~ | - | なし（数値アイコンなし）|

### 2.4 カードレイアウト構造（デザイン画像より確定）

#### ウイルスカード・細菌カード・薬カード（共通レイアウト）

```
┌─────────────────────────────────┐
│ [種類アイコン] [── 名前エリア ──]│  ← 名前帯がイラストエリアに重なる
│         ┌───────────────────┐   │
│         │   イラストエリア    │   │  ← 名前帯の下端から開始
│         │  (ユーザー画像)    │   │
│         └───────────────────┘   │
│ ┌─────────────────────────────┐ │
│ │       とくせいエリア          │ │  ← 横長の白い角丸枠
│ └─────────────────────────────┘ │
│ ┌───────────────┐  💊 [  数値 ]│
│ │               │  🧠 [  数値 ]│
│ │ せつめいエリア │  ⚡ [  数値 ]│
│ │               │  🖐 [  数値 ]│
│ └───────────────┘              │
└─────────────────────────────────┘
```

**アイコンと数値項目の対応（上から順）：**

| 順番 | アイコン | 数値フィールド | 備考 |
|---|---|---|---|
| 1 | 💊 カプセル | `antiviral` / `antibacterial` / `effectValue` | ウイルス=抗ウイルス固定、細菌=抗菌固定、薬=作成時に選択 |
| 2 | 🧠 脳 | `psychicEffect` | 精神作用 |
| 3 | ⚡ 稲妻 | `nerveBlock` | 神経ブロック |
| 4 | 🖐 手 | `analgesic` | 鎮痛性 |

#### サポートカード

```
┌─────────────────────────────────┐
│ ┌─────────────────────────────┐ │
│ │[✚ 十字] [──── 名前エリア ───]│ │  ← イラスト枠上部の銀色ゾーン（十字左・名前右）
│ ├─────────────────────────────┤ │
│ │        イラストエリア         │ │
│ │      (ユーザー画像)          │ │
│ └─────────────────────────────┘ │
│ ┌─────────────────────────────┐ │
│ │                             │ │
│ │        せつめいエリア         │ │
│ │                             │ │
│ └─────────────────────────────┘ │
└─────────────────────────────────┘
```
- 数値アイコンなし
- 名前：イラスト枠上部の銀色ゾーンの右側
- 十字アイコン：銀色ゾーンの左側（固定デザイン・テンプレートに描画済み）

---

### 2.5 カードサイズ

- サイズ：**63mm × 88mm**（ポケモンカード・UNOカード標準サイズ）
- アスペクト比：63:88 ≈ 0.716

---

## 3. 機能仕様

### 3.1 カード管理（CRUD）

| 操作 | 内容 |
|---|---|
| 作成 | カード種類を選択し、フォームに入力して保存 |
| 一覧表示 | 全カードをグリッド表示。種類フィルタリング可能 |
| 編集 | 保存済みカードを開いて編集・上書き保存 |
| 削除 | 確認ダイアログを経てカード削除 |

### 3.2 リアルタイムプレビュー

- カード編集画面でフォーム入力中、画面右側（または下部）にカードの仕上がりプレビューをリアルタイムで表示
- テンプレート画像 + イラスト + テキスト・数値が実際の印刷イメージに近い形で合成表示される

### 3.3 イラスト画像の設定

以下の2つの方法で設定可能：

1. **ファイルアップロード**：端末からPNG/JPG等の画像を選択
2. **ライブラリから選択**：事前にアプリに登録した画像アセットから選択（将来対応）

アップロードされた画像は：
- イラスト枠に `object-fit: cover` で収まるようクリッピング表示
- localStorage に Base64 で保存（容量管理のため圧縮処理を実施）

### 3.4 印刷設定・PDF出力

| 設定項目 | 内容 |
|---|---|
| カード選択 | 一覧から印刷するカードをチェック選択 |
| 枚数指定 | 各カードの印刷枚数を個別に指定（デフォルト1） |
| プレビュー | A4レイアウトでの配置プレビューを表示 |
| PDF出力 | ダウンロードボタンでPDFを生成・保存 |

**PDF構造：**

```
表面ページ1（A4）: 最大9枚のカード表を配置（3列×3行）
表面ページ2以降: 9枚を超える場合に追加
裏面ページ1（A4）: 対応する位置に共通裏デザインを配置
裏面ページ2以降: 同様
```

**両面印刷手順（ユーザー向け案内文をPDF内またはアプリ内に表示）：**
1. 奇数ページ（表面）を印刷
2. 同じ用紙を裏向きにセットして偶数ページ（裏面）を印刷
3. カット線（点線）に沿って切り取る

---

## 4. 画面仕様

### 4.1 カード一覧画面（トップ）

- URL: `/`
- 要素：
  - ヘッダー（アプリ名）
  - 種類フィルタータブ（全て / ウイルス / 細菌 / 薬 / サポート）
  - カードグリッド（カードのサムネイルプレビュー + 名前 + 種類バッジ）
  - 「新規作成」ボタン → カード作成画面へ
  - 各カードに「編集」「削除」アクション
  - 「印刷する」ボタン → 印刷設定画面へ

### 4.2 カード作成/編集画面

- URL: `/cards/new` / `/cards/:id/edit`
- レイアウト：左側フォーム + 右側リアルタイムプレビュー（2カラム）
- 要素：
  - カード種類セレクター（新規作成時のみ）
  - テキスト入力フィールド群（名前・とくせい・せつめい）
  - 数値スライダー or 数値入力（0〜100）（種類に応じて表示切り替え）
  - 薬カード：「抗菌 / 抗ウイルス」ラジオボタン選択
  - イラスト画像設定エリア（ファイル選択ボタン・プレビュー）
  - 「保存」「キャンセル」ボタン

### 4.3 印刷設定画面

- URL: `/print`
- 要素：
  - カード選択リスト（チェックボックス + 枚数スピナー）
  - A4レイアウトプレビュー
  - 両面印刷手順の説明
  - 「PDFをダウンロード」ボタン

---

## 5. 技術仕様

### 5.1 技術スタック

| 役割 | ライブラリ / 技術 |
|---|---|
| フレームワーク | React 18 + Vite + TypeScript |
| スタイリング | Tailwind CSS |
| PDF生成 | jsPDF + html2canvas |
| 状態管理 | Zustand（またはカスタムフック + useContext） |
| ID生成 | `crypto.randomUUID()` |
| デプロイ | GitHub Pages（`vite build` + `gh-pages` パッケージ） |

### 5.2 フォルダ構成

```
src/
├── assets/
│   ├── template-virus.png       # ウイルスカード テンプレート（プレースホルダー）
│   ├── template-bacteria.png    # 細菌カード テンプレート（プレースホルダー）
│   ├── template-medicine.png    # 薬カード テンプレート（プレースホルダー）
│   ├── template-support.png     # サポートカード テンプレート（プレースホルダー）
│   └── card-back.png            # 裏面共通デザイン（プレースホルダー）
├── components/
│   ├── CardPreview.tsx          # カードプレビュー（テンプレート合成表示）
│   ├── CardForm.tsx             # カード編集フォーム
│   ├── CardGrid.tsx             # カード一覧グリッド
│   └── PrintLayout.tsx          # A4 印刷レイアウト
├── config/
│   └── cardTemplates.ts         # イラスト枠の座標定義（種類別）
├── pages/
│   ├── HomePage.tsx             # カード一覧
│   ├── CardEditorPage.tsx       # カード作成/編集
│   └── PrintPage.tsx            # 印刷設定
├── stores/
│   └── cardStore.ts             # Zustand ストア（CRUD + localStorage）
├── types/
│   └── card.ts                  # 型定義
└── utils/
    ├── storage.ts               # localStorage 読み書き
    ├── imageUtils.ts            # 画像圧縮・Base64変換
    └── pdfGenerator.ts          # PDF生成ロジック
```

### 5.3 データモデル（TypeScript型）

```typescript
type CardType = 'virus' | 'bacteria' | 'medicine' | 'support';

interface BaseCard {
  id: string;
  type: CardType;
  name: string;
  description: string;
  illustrationImage: string | null;
  createdAt: number;
  updatedAt: number;
}

interface StatCard extends BaseCard {
  type: 'virus' | 'bacteria';
  trait: string;
  psychicEffect: number;   // 0-100
  nerveBlock: number;      // 0-100
  analgesic: number;       // 0-100
  antiviral?: number;      // ウイルスカードのみ
  antibacterial?: number;  // 細菌カードのみ
}

interface MedicineCard extends BaseCard {
  type: 'medicine';
  trait: string;
  psychicEffect: number;
  nerveBlock: number;
  analgesic: number;
  effectType: 'antiviral' | 'antibacterial';
  effectValue: number;
}

interface SupportCard extends BaseCard {
  type: 'support';
}

type CardData = StatCard | MedicineCard | SupportCard;
```

### 5.4 イラスト枠の座標定義（`cardTemplates.ts`）

```typescript
interface IllustrationFrame {
  top: string;    // CSS top (例: '20%')
  left: string;   // CSS left
  width: string;  // CSS width
  height: string; // CSS height
}

// ※ テンプレート画像提供後に実際の値を入力する
export const CARD_ILLUSTRATION_FRAMES: Record<CardType, IllustrationFrame | null> = {
  virus: { top: 'TBD', left: 'TBD', width: 'TBD', height: 'TBD' },
  bacteria: { top: 'TBD', left: 'TBD', width: 'TBD', height: 'TBD' },
  medicine: { top: 'TBD', left: 'TBD', width: 'TBD', height: 'TBD' },
  support: { top: 'TBD', left: 'TBD', width: 'TBD', height: 'TBD' }, // イラスト枠あり・座標はテンプレート受領後に確定
};
```

---

## 6. 印刷・PDF仕様

| 項目 | 値 |
|---|---|
| 用紙サイズ | A4（210mm × 297mm） |
| カードサイズ | 63mm × 88mm |
| 配置 | 3列 × 3行（最大9枚/ページ） |
| カード間隔 | 最小（余白なし or 0.5mm程度） |
| カット線 | 点線（jsPDF の setLineDash で描画） |
| 用紙余白 | 上下左右 各約5〜8mm（要最終調整） |
| 両面印刷 | 表面ページ群 + 裏面ページ群を同一PDF内に出力 |
| 裏面デザイン | 全カード共通（`card-back.png`） |

---

## 7. スコープ外（今回は実装しない）

- ユーザー認証・ログイン
- リアルタイム共同編集
- 外部共有リンク・販売機能
- CSVバッチインポート
- ゲームルール説明ページ（**将来対応の可能性あり。拡張しやすい設計を心がける**）

---

## 8. 未確定事項（アセット受領後に確定）

| 項目 | 状態 |
|---|---|
| サポートカードのイラスト枠有無 | **確定：あり** |
| サポートカードの名前エリア位置 | **確定：イラスト枠上部の銀色ゾーン右側（左に十字アイコン）** |
| 各カード種類のイラスト枠の座標（top / left / width / height） | テンプレート画像受領後に確定 |
| テンプレート画像のファイル形式（PNG / SVG） | 未確定（画像は提供済み・形式確認中） |
| フォント指定 | 未指定（Webセーフフォントで代替） |
| 数値項目の表示スタイル（テキストのみ / プログレスバーあり） | 未確定 |
| A4印刷余白の最終調整値 | 実機テスト後に確定 |
