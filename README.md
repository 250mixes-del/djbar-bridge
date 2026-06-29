# DJ BAR Bridge — WordPress → Next.js 移行プロジェクト

## 概要

4サイトを1つのコードベースで運用する構成：

| サイト | SITE_ID | 現URL |
|--------|---------|-------|
| Bridge 新宿 | `bridge-shinjuku` | djbar-bridge.com/shinjuku/ |
| Bridge 渋谷 | `bridge-shibuya` | djbar-bridge.com/shibuya/ |
| DJBAR WREP | `djbar-wrep` | djbar.wrep.jp/ |
| ENTER 渋谷 | `enter-shibuya` | entershibuya.com/ |

## アーキテクチャ

```
┌──────────────┐     ┌───────────────┐     ┌──────────────────┐
│   ユーザー    │────→│  Vercel (CDN)  │────→│  Next.js (SSG)   │
│  （ブラウザ） │     │   無料プラン    │     │  1コードベース    │
└──────────────┘     └───────────────┘     └────────┬─────────┘
                                                     │
                           ┌─────────────────────────┼──────────────────┐
                           │                         │                  │
                    ┌──────▼──────┐          ┌───────▼───────┐  ┌──────▼───────┐
                    │ Sanity CMS  │          │ カラフルボックス │  │  Sanity CDN  │
                    │ (コンテンツ)  │          │  (既存画像)    │  │   (新画像)   │
                    │  無料プラン   │          │  img.domain    │  │   自動配信    │
                    └─────────────┘          └───────────────┘  └──────────────┘
```

## セットアップ手順

### Step 1: Sanity アカウント作成

1. https://www.sanity.io/ にアクセス
2. 「Get started」→ Google アカウントでログイン
3. プロジェクト名: `djbar-bridge`
4. Dataset: `production`（デフォルト）
5. **Project ID をメモ**（設定画面 → API → Project ID）

### Step 2: プロジェクト初期化

```bash
# このフォルダで実行
npm install

# Sanity Studio を起動（コンテンツ入力画面）
cd sanity
npx sanity init --project <YOUR_PROJECT_ID> --dataset production

# 開発サーバー起動
cd ..
npm run dev
```

### Step 3: 環境変数設定

`.env.example` を `.env.local` にコピーして値を入力：

```
NEXT_PUBLIC_SANITY_PROJECT_ID=あなたのProject ID
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SITE_ID=bridge-shinjuku
```

### Step 4: Sanity Studio にコンテンツ入力

`http://localhost:3333` でSanity Studioが開く。

**最初にやること：**
1. 「店舗」を作成（4店舗分）
2. テストイベントを1つ入力
3. テストアーティストを1人入力

### Step 5: Vercel デプロイ

```bash
# Vercel CLI
npm i -g vercel
vercel

# 環境変数を設定（Vercel管理画面でも可）
vercel env add NEXT_PUBLIC_SANITY_PROJECT_ID
vercel env add NEXT_PUBLIC_SANITY_DATASET
vercel env add NEXT_PUBLIC_SITE_ID
```

**4サイト分 = 4つのVercelプロジェクト**（同じGitリポジトリ、SITE_IDだけ違う）

### Step 6: DNS切替

カラフルボックスのcPanelでDNS設定：
- `djbar-bridge.com` → Vercelが指定するCNAME
- 画像用: `img.djbar-bridge.com` → カラフルボックスのIP（そのまま）
- MXレコード: 変更なし（メール継続）

---

## ファイル構成

```
djbar-bridge/
├── sanity/
│   └── schemas/
│       ├── index.ts        # スキーマ一覧
│       ├── event.ts        # イベント（毎日入力）
│       ├── artist.ts       # アーティスト
│       ├── news.ts         # ニュース
│       └── venue.ts        # 店舗（4サイト分の設定）
├── src/
│   ├── app/                # Next.js ページ
│   │   ├── page.tsx        # TOP
│   │   ├── schedule/       # スケジュール一覧 + 詳細
│   │   ├── news/           # ニュース
│   │   ├── access/         # アクセス
│   │   ├── rental/         # レンタル
│   │   ├── artist/         # アーティスト
│   │   └── recruit/        # 採用
│   ├── components/         # 共通コンポーネント
│   ├── lib/
│   │   ├── sanity.ts       # Sanityクライアント設定
│   │   └── queries.ts      # GROQクエリ（データ取得）
│   └── styles/
│       └── globals.css     # 現サイトの見た目を再現したCSS
├── .env.example            # 環境変数テンプレート
└── README.md               # このファイル
```

## スタッフ向け：日々の運用

### イベント登録（今のWP管理画面の代わり）

1. Sanity Studio にログイン（`https://your-project.sanity.studio/`）
2. 左メニュー →「イベント」→「＋」ボタン
3. フォームに入力:
   - 日付
   - タイトル（DJ名）
   - Line Up（アーティスト追加ボタンで複数名）
   - OPEN時間
   - DOOR料金
   - バナー画像をドラッグ＆ドロップ
   - 休業日は「CLOSE」チェック
4. 「Publish」ボタン → 数秒でサイトに反映

### アーティスト登録

1. 左メニュー →「アーティスト」→「＋」ボタン
2. 名前・写真・プロフィール・SNSリンクを入力
3. 「所属店舗」で該当店舗を選択
4. 「Publish」

---

## マルチサイト運用のポイント

- **コードは1つ** → GitHubに1リポジトリ
- **デプロイは4つ** → Vercelで4プロジェクト、`SITE_ID`環境変数だけ変える
- **コンテンツは1つのSanity** → 各イベント/アーティストに「店舗」フィールドがあるので、自動的にサイト別に表示される
- **デザイン変更** → コード1箇所修正すれば4サイト全部に反映

---

## 移行タイムライン

| フェーズ | 内容 | 期間目安 |
|----------|------|----------|
| 1 | Sanityセットアップ + テストデータ入力 | 1日 |
| 2 | Next.jsフロント構築（1サイト分） | 1-2週間 |
| 3 | デザイン調整・スタッフテスト | 1週間 |
| 4 | 残り3サイトの設定展開 | 1-2日 |
| 5 | DNS切替・本番公開 | 1日 |
| 6 | WordPress停止 | 確認後 |

**WordPressは最後まで並行稼働。安全にいつでも切り戻し可能。**
