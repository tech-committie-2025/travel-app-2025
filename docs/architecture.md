# Travel Spark — アーキテクチャ構成図

## 1. モジュール構成

```mermaid
graph TD
    AppModule["AppModule\n(Root)"]
    ConfigModule["ConfigModule"]
    HealthModule["HealthModule"]
    StationsModule["StationsModule"]
    IsochroneModule["IsochroneModule"]
    SuggestModule["SuggestModule"]
    PrismaModule["PrismaModule\n(Global)"]

    AppModule --> ConfigModule
    AppModule --> HealthModule
    AppModule --> StationsModule
    AppModule --> IsochroneModule
    AppModule --> SuggestModule

    StationsModule --> PrismaModule
    IsochroneModule --> PrismaModule
    SuggestModule --> PrismaModule
    SuggestModule --> IsochroneModule
```

---

## 2. バックエンド詳細構成（Controller → Service → Repository → DB）

### 各層の役割

| 層 | 役割 |
|---|---|
| **Controller** | HTTPリクエストを受け取り、クエリパラメータをDTOに変換してServiceに渡す。レスポンスの返却のみを担い、ビジネスロジックは持たない。 |
| **Service** | ビジネスロジックの中心。複数のRepositoryやServiceを組み合わせてユースケースを実現する。 |
| **Repository** | DBアクセスを抽象化する層。PrismaServiceを通じてPostgreSQLにクエリを発行し、Service層にドメインオブジェクトを返す。 |
| **PrismaService** | Prisma Clientのラッパー。NestJSのライフサイクルに合わせた接続管理を担う。グローバルモジュールとして全モジュールから利用可能。 |

### モジュール別の責務

#### StationsModule
駅の検索・取得を担う。`searchByName()` はキーワードによる前方一致検索、`nearest()` はHaversine距離計算によって座標から最寄り駅を返す。

#### IsochroneModule
出発駅から到達可能な駅セットを求める。起動時に全StationEdgeをメモリにキャッシュしグラフを構築、Dijkstra法で時間または料金コストを基に探索する。SuggestModuleからも利用されるため、`IsochroneService` を export している。

#### SuggestModule
スポット提案APIの本体。IsochroneServiceで取得した到達可能駅セットを元にPlaceをフィルタリングし、カテゴリ・ソート・ページングを適用して返す。originStationを指定しない場合は `Place.estMinutes` / `priceYen` をフォールバックとして使用する。

```mermaid
graph LR
    subgraph Client
        FE["Frontend\n(React)"]
    end

    subgraph HealthModule
        HC["HealthController\nGET /health"]
    end

    subgraph StationsModule
        SC["StationsController\nGET /stations\nGET /stations/nearest"]
        SS["StationsService\nsearchByName()\nnearest()"]
        SR["StationRepository\nsearchByName()\nfindNearby()\nfindByIds()\nfindById()"]
    end

    subgraph IsochroneModule
        IC["IsochroneController\nGET /isochrone/stations"]
        IS["IsochroneService\nreachableStations()\nbuildGraph()\ndijkstra()\nbuildPath()"]
        SER["StationEdgeRepository\nlistAll()"]
        SR2["StationRepository"]
    end

    subgraph SuggestModule
        SUC["SuggestController\nGET /suggest"]
        SUS["SuggestService\nsearch()"]
        PR["PlaceRepository\ncount()\nfindMany()"]
    end

    subgraph Infra
        PrismaService["PrismaService"]
        DB[("PostgreSQL")]
    end

    FE -->|HTTP| HC
    FE -->|HTTP| SC
    FE -->|HTTP| IC
    FE -->|HTTP| SUC

    SC --> SS --> SR
    IC --> IS --> SER
    IS --> SR2
    SUC --> SUS --> PR
    SUS -->|reachableStations| IS

    SR --> PrismaService
    SER --> PrismaService
    SR2 --> PrismaService
    PR --> PrismaService
    PrismaService --> DB
```

---

## 3. データモデル

```mermaid
erDiagram
    Station {
        string id PK
        string name
        float  lat
        float  lng
        string city
    }
    StationEdge {
        string id PK
        string fromId FK
        string toId   FK
        int    minutes
        int    priceYen
        bool   bidirectional
    }
    Place {
        string id PK
        string name
        float  lat
        float  lng
        string city
        int    estMinutes
        int    priceYen
        string categoryInternal
        string nearestStationId FK
    }

    Station ||--o{ StationEdge : "fromId"
    Station ||--o{ StationEdge : "toId"
    Station ||--o{ Place      : "nearestStationId"
```

---

## 4. フロントエンド コンポーネントツリー

```mermaid
graph TD
    main["main.tsx"]
    EB["ErrorBoundary"]
    SP["SearchProvider\n(SearchContext)\n─────────────\noriginStation\nminutes / yen\ncatSel / sortKey\nresults / loading\nhoveredPlaceId\nselectedPlaceId\nsearch()"]
    FP["FavoritesProvider\n(FavoritesContext)\n─────────────\nfavorites: Result[]\ntoggle()\nisFavorite()\nclear()\n※ localStorage 永続化"]
    TP["ThemeProvider"]
    App["App"]

    Header["Header"]
    MapPanel["MapPanel\n─────────────\nLeafletマップ\n到達圏ポリゴン\n場所マーカー(cluster)"]
    SearchPanel["SearchPanel\n(desktop)"]
    SearchDrawer["SearchDrawer\n(mobile FAB)"]
    Tabs["Tabs\n検索結果 / お気に入り"]
    Results["Results\n─────────────\nページネーション\nソート"]
    FavoritesPanel["FavoritesPanel\n─────────────\nお気に入り一覧\n全削除ボタン"]
    StationInput["StationInput\n─────────────\nオートコンプリート\n現在地取得"]
    ResultCard["ResultCard × n\n─────────────\n★ お気に入りボタン"]

    main --> EB --> SP --> FP --> TP --> App
    App --> Header
    App --> MapPanel
    App --> SearchPanel
    App --> SearchDrawer
    App --> Tabs
    Tabs --> Results
    Tabs --> FavoritesPanel

    SearchPanel --> StationInput
    SearchDrawer --> StationInput
    Results --> ResultCard
    FavoritesPanel --> ResultCard
```

---

## 5. スポット検索リクエストフロー

```mermaid
sequenceDiagram
    actor User
    participant CTX  as SearchContext
    participant SUC  as SuggestController
    participant SUS  as SuggestService
    participant IS   as IsochroneService
    participant PR   as PlaceRepository
    participant DB   as PostgreSQL

    User->>CTX: 検索ボタン押下
    CTX->>SUC: GET /suggest<br>?originStationId&maxMinutes&categories...

    SUC->>SUS: search(params)

    SUS->>IS: reachableStations(originStationId, limit)
    IS->>DB: StationEdge 全件取得 (キャッシュ済なら省略)
    IS-->>SUS: 到達可能駅セット + 経路情報

    SUS->>PR: findMany(where: nearestStation IN 到達可能駅)
    PR->>DB: Place JOIN Station (フィルタ・ソート・ページング)
    DB-->>PR: Place[]
    PR-->>SUS: Place[]

    SUS-->>SUC: { count, results[] }
    SUC-->>CTX: JSON レスポンス
    CTX-->>User: Results / MapPanel に反映
```

---

## 6. マップ等時線フロー

```mermaid
sequenceDiagram
    participant MP  as MapPanel
    participant IC  as IsochroneController
    participant IS  as IsochroneService
    participant DB  as PostgreSQL

    Note over MP: originStation + minutes/yen 変化時
    MP->>IC: GET /isochrone/stations<br>?originStationId&limitMinutes
    IC->>IS: reachableStations(params)
    IS->>DB: StationEdge 全件取得 (キャッシュ)
    IS-->>IC: { points[], count, mode }
    IC-->>MP: IsochroneResponse
    Note over MP: @turf/concave で凸包ポリゴン描画<br>CircleMarker で駅ポイント描画
```
