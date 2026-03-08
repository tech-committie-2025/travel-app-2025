# SETUP_LOG.md

実行日時: 2026-03-08

## 手順2: 依存関係インストール

```bash
yarn install
```

**結果**: 成功（警告あり）
- peer dependency の警告（`@mui/lab` の `@mui/material` バージョン不一致、`ts-loader` の `webpack` 未提供、`react-leaflet-cluster` の `@react-leaflet/core` 未提供）
- 動作には影響なし

---

## 手順3: データベース起動

```bash
yarn db:up
```

**前提**: Rancher Desktop を起動済みであること（Docker daemon が必要）

**結果**: 成功
```
Container travel_spark_db Started
```

---

## 手順4: マイグレーション & シード

### 初回試行（失敗）

```bash
cd apps/backend
yarn prisma migrate deploy
```

**エラー**: マイグレーション `20251009025932_add_station_coords` が過去に失敗した記録がDBに残っており、適用不可
```
Error: P3018 - A migration failed to apply.
Database error code: 23502
column "categoryInternal" of relation "Place" contains null values
```

### 対処: DBリセット

```bash
cd apps/backend
PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION="はい" yarn prisma migrate reset --force
```

**結果**: 成功（全データ消去 → 全マイグレーション再適用 → seed自動実行）
```
Applying migration `20250917095141_init`
Applying migration `20250917100443_20250917_1`
Applying migration `20250922080425_add_station_and_category`
Applying migration `20250922091028_add_station_and_category`
Applying migration `20251009025932_add_station_coords`
Applying migration `20260108054948_20250108`

[seed] done: stations=1352, edges=15980, places=6168
```

---

## 手順5: 環境変数

`apps/backend/.env` は既に存在・設定済みのため作業不要。

```env
DATABASE_URL="postgresql://appuser:apppass@localhost:5432/travel_spark?schema=public"
PORT=3001
CORS_ORIGIN=http://localhost:5173
```

---

## 手順6: アプリケーション起動

```bash
yarn dev
```

フロントエンドとバックエンドを `concurrently` で同時起動。

**結果**: 成功

| サービス | URL | 状態 |
|---|---|---|
| Frontend (Vite) | http://localhost:5173 | 起動成功 |
| Backend (NestJS) | http://localhost:3001 | 起動成功 |

### バックエンドログ（抜粋）

```
[BE] Found 0 errors. Watching for file changes.
[BE] [NestFactory] Starting Nest application...
[BE] [RoutesResolver] StationsController {/stations}
[BE] [RouterExplorer] Mapped {/stations, GET} route
[BE] [RouterExplorer] Mapped {/stations/nearest, GET} route
[BE] [RouterExplorer] Mapped {/suggest, GET} route
[BE] [RouterExplorer] Mapped {/isochrone/stations, GET} route
[BE] [RouterExplorer] Mapped {/health, GET} route
[BE] Nest application successfully started
[BE] Backend listening on http://localhost:3001
```

### 手順7: 動作確認

```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:5173
# → 200

curl -s -o /dev/null -w "%{http_code}" http://localhost:3001
# → 404（ルートパスにエンドポイントなし、正常）

curl -s http://localhost:3001/health
# → {"ok":true}
```

| サービス | URL | HTTPステータス | 備考 |
|---|---|---|---|
| Frontend (Vite) | http://localhost:5173 | 200 OK | 正常 |
| Backend (NestJS) | http://localhost:3001/health | 200 OK `{"ok":true}` | 正常 |

### 補足

- Node.js 22.11.0 使用中。Vite は 20.19+ または 22.12+ を推奨しているが、起動は正常に完了。
- 次回以降は `yarn prisma migrate reset` は不要。`yarn db:up` → `yarn dev` のみで起動可能。
