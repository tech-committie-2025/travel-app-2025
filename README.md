# Travel Spark

時間と予算から行ける観光スポットを提案するWebアプリケーション

## 機能

- 出発駅、移動時間、予算を入力
- 到達可能な観光スポットを地図上に表示
- カテゴリ別フィルタリング（観光、自然、ショッピング、エンタメ、レジャー）
- 移動可能範囲の可視化（Isochrone表示）

## 技術スタック

- **Frontend**: React + TypeScript + Vite + Material-UI + React Leaflet
- **Backend**: NestJS + TypeScript + Prisma
- **Database**: PostgreSQL (Docker)
- **Data Source**: OpenStreetMap (ODbL License)

## セットアップ手順

### 前提条件

- Node.js 18以上
- Yarn
- Docker & Docker Compose

### 1. リポジトリをクローン

```bash
git clone https://github.com/tech-committie-2025/travel-app-2025.git
cd travel-app-2025
```

### 2. 依存関係をインストール

```bash
yarn install
```

### 3. データベースを起動

```bash
# ルートディレクトリで実行
yarn db:up
```

### 4. データベースのマイグレーションとシード

```bash
cd apps/backend

# マイグレーション実行
yarn prisma migrate deploy

# シードデータ投入（駅・観光スポット・駅間接続）
yarn seed
```

### 5. 環境変数の設定

`apps/backend/.env` ファイルを作成（既にある場合は確認）:

```env
DATABASE_URL="postgresql://appuser:apppass@localhost:5432/travel_spark?schema=public"
PORT=3001
```

### 6. アプリケーションを起動

**Backend:**

```bash
cd apps/backend
yarn start:dev
```

**Frontend（別ターミナル）:**

```bash
cd apps/frontend
yarn dev
```

### 7. ブラウザでアクセス

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

### 8. 動作確認

1. 出発駅を入力（例: 新宿駅）
2. 移動時間（例: 60分）と予算（例: 2000円）を入力
3. 「検索」をクリック
4. 地図上に観光スポットが表示されます

## データについて

- **駅データ**: 1,352駅（OpenStreetMapより取得）
- **観光スポット**: 6,168件（カテゴリ別に品質フィルタリング済み）
  - NATURE: 3,774件
  - SIGHTSEEING: 2,013件
  - ENTERTAINMENT: 250件
  - LEISURE: 131件
- **駅間接続**: 15,980接続

データは自動生成スクリプトで更新可能です（`apps/backend/scripts/`）。

## 開発コマンド

```bash
# PostgreSQLコンテナの起動
yarn db:up

# PostgreSQLコンテナの停止
yarn db:down

# データベースのリセット
cd apps/backend
yarn prisma migrate reset

# Prisma Studioでデータ確認
yarn prisma studio
```

## ライセンス

観光スポットデータは OpenStreetMap より取得しており、ODbL License に従います。
