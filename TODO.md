# TODO.md

改善・追加機能・リファクタリングの残タスク一覧

---

## 🔴 高優先度（バグ・不具合リスク）

### バグ修正

- [ ] **カテゴリ型の不一致を修正**
  `apps/backend/src/modules/suggest/suggest.controller.ts` の15行目で古いカテゴリ名（`LANDMARK`/`MALL`/`PARK`/`MUSEUM`）がハードコーディングされており、実際のデータ（`SIGHTSEEING`/`NATURE`/`SHOPPING`/`ENTERTAINMENT`/`LEISURE`）と不一致。カテゴリフィルタが正しく機能しない。

- [ ] **未使用ファイルの削除**
  `apps/frontend/src/features/search/useSearch.ts` は `SearchContext` と機能が重複しており使用されていない。古いカテゴリ定義が残っていて混乱の原因になる。

### パフォーマンス

- [ ] **Isochrone グラフのキャッシング**
  `IsochroneService.buildGraph()` が毎リクエスト全エッジをDBから読み込む。グラフは静的なので、メモリキャッシュ（例: NestJS の `CacheModule`）で大幅に改善できる。

- [ ] **最寄り駅検索のクエリ最適化**
  `StationsService.nearest()` が全駅を最大1000件メモリに読み込んでループで距離計算している。PostGIS の空間クエリ（`ORDER BY ST_Distance`）か、少なくともメモリ上での効率的な計算に置き換える。

---

## 🟡 中優先度（品質・UX改善）

### 型安全性

- [ ] **`MapPanel.tsx` の `any` 型を解消**
  `useSearchContext() as any`（95行目）を正しい型に変更する。

- [ ] **`SearchContext` の `results: any[]` に型をつける**
  `apps/frontend/src/features/search/SearchContext.tsx` の45行目。`features/search/types.ts` に `Result` 型を定義して使用する。

### エラーハンドリング

- [ ] **`StationInput.tsx` のエラーハンドリング強化**
  現在は `alert()` のみ。ネットワークエラー・タイムアウトなど種類に応じたフィードバックを実装する。

- [ ] **`MapPanel.tsx` の fetchReachableStations に AbortController を追加**
  検索条件が素早く変わった場合に前のリクエストをキャンセルできていない。

- [ ] **Isochrone 失敗時にレスポンスへ警告情報を含める**
  `SuggestService` のフォールバック時（44-48行目）、API レスポンスに `warn` フラグを含めてフロントが表示できるようにする。

### コードの重複・リファクタリング

- [ ] **`MapPanel.tsx` のマーカーアイコン HTML を共通化**
  ほぼ同じ DivIcon HTML が3箇所（通常・hover・selected）に重複している（385行目、450行目、519行目）。`createMarkerIcon(color, size)` のような関数に抽出する。

- [ ] **`VITE_API_BASE` の参照を一元化**
  `MapPanel.tsx` と `SearchContext.tsx` で同じ `import.meta.env.VITE_API_BASE ?? 'http://localhost:3001'` が重複している。`src/config/api.ts` などに定数として切り出す。

- [ ] **マジックナンバーを定数に抽出**
  `MapPanel.tsx` の変換係数（`m * 0.6`, `y / 20`）、concave パラメータ（`maxEdge: 5`）、マップ高さ（`420px`）など。

### コンポーネント分割

- [ ] **`MapPanel.tsx`（590行）を分割**
  Isochrone 描画（`<IsochroneLayer />`）、到達駅点群（`<ReachablePointsLayer />`）、スポットマーカー（`<ResultsMarkers />`）などに分割する。

- [ ] **`SearchPanel.tsx`（長大）を分割**
  時間セクション・金額セクション・カテゴリセクション・並び替え+検索ボタン などに分割する。

### UX改善

- [ ] **マップ高さのレスポンシブ化**
  `MapPanel.tsx` の `height: 420px` をビューポート高さに応じた動的計算に変更する。

- [ ] **地図トグルにツールチップを追加**
  「実到達範囲」「到達駅点」「目安の円」「クラスタ」の各スイッチに説明ツールチップを付ける。

- [ ] **検索結果にページネーションまたは無限スクロールを追加**
  現在は最大100件がドバッと表示されるだけで、件数が多い場合の操作が重い。

### セキュリティ

- [ ] **API レート制限の実装**
  `@nestjs/throttler` を導入して `/suggest`・`/isochrone/stations` へのリクエスト数を制限する。

- [ ] **CORS 設定の見直し**
  本番環境では `CORS_ORIGIN` が必ず設定されるよう、未設定時に起動を拒否するかワーニングを出す。

---

## 🟢 低優先度（テスト・機能追加）

### テスト

- [ ] **Backend: `IsochroneService.dijkstra()` のユニットテスト追加**
  グラフ計算の正確性、到達不可・無効な駅ID などのエッジケースを検証する。

- [ ] **Backend: `SuggestService.search()` のユニットテスト追加**
  カテゴリフィルタ、ソート、isochrone フォールバックなどのロジックを検証する。

- [ ] **Frontend: `haversineKm()` などの geo ユーティリティのテスト追加**

- [ ] **Frontend: `SearchContext` の状態管理テスト追加**

### 機能追加

- [ ] **お気に入り登録機能**
  ローカルストレージを使って候補地を保存・一覧できる機能。

- [ ] **検索条件の保存・復元**
  URL パラメータ または ローカルストレージで最後の検索条件を保持する。

- [ ] **複数出発駅の指定**
  複数駅を指定してそれぞれから到達可能なスポットを重ねて表示する。

- [ ] **乗換案内へのリンク**
  ResultCard の「行き方」ボタンをより精度の高いリンク（座標ベース）にする。

- [ ] **データ更新日時の表示**
  駅・スポット情報がいつ更新されたかをフッターなどに表示する。

- [ ] **アクセシビリティ改善**
  マーカーへのキーボードフォーカス対応、カラーコントラストの WCAG 準拠確認。

---

## 📋 技術的負債

- [ ] **`apps/backend/dist/` の git 追跡を解除**
  `git rm -r --cached apps/backend/dist/` を実行し、ビルド成果物がリポジトリに残らないようにする。

- [ ] **Node.js バージョンのアップデート**
  現在 22.11.0。Vite が推奨する 22.12+ へ更新する（`.nvmrc` / `.node-version` での固定も推奨）。

- [ ] **Prisma 設定の警告を解消**
  `package.json#prisma` の設定が非推奨。`prisma.config.ts` へ移行する。
