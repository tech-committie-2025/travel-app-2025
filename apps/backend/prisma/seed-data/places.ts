// apps/backend/prisma/seed-data/places.ts

type PlaceSeed = {
  id: string
  name: string
  city: string
  lat: number
  lng: number
  estMinutes: number
  priceYen: number
  categoryInternal: string
  categoryRaw?: string | null
  nearestStationId: string
}

// ダミー値（それっぽさ優先）
// - estMinutes/priceYen は “出発駅次第で変わる本来の値” ではないが、デモには十分
export const places: PlaceSeed[] = [
  // --- LANDMARK (TOKYO CORE) ---
  {
    id: 'pl_tokyo_tower',
    name: '東京タワー',
    city: '東京',
    lat: 35.65858,
    lng: 139.745433,
    estMinutes: 25,
    priceYen: 240,
    categoryInternal: 'LANDMARK',
    categoryRaw: 'tower',
    nearestStationId: 'st_hamamatsucho',
  },
  {
    id: 'pl_sensoji',
    name: '浅草寺',
    city: '東京',
    lat: 35.714765,
    lng: 139.796655,
    estMinutes: 22,
    priceYen: 230,
    categoryInternal: 'LANDMARK',
    categoryRaw: 'temple',
    nearestStationId: 'st_ueno',
  },
  {
    id: 'pl_skytree',
    name: '東京スカイツリー',
    city: '東京',
    lat: 35.710062,
    lng: 139.8107,
    estMinutes: 28,
    priceYen: 260,
    categoryInternal: 'LANDMARK',
    categoryRaw: 'tower',
    nearestStationId: 'st_kinshicho',
  },
  {
    id: 'pl_meiji_jingu',
    name: '明治神宮',
    city: '東京',
    lat: 35.676397,
    lng: 139.699325,
    estMinutes: 18,
    priceYen: 200,
    categoryInternal: 'LANDMARK',
    categoryRaw: 'shrine',
    nearestStationId: 'st_harajuku',
  },
  {
    id: 'pl_shibuya_scramble',
    name: '渋谷スクランブル交差点',
    city: '東京',
    lat: 35.6595,
    lng: 139.7005,
    estMinutes: 15,
    priceYen: 180,
    categoryInternal: 'LANDMARK',
    categoryRaw: 'intersection',
    nearestStationId: 'st_shibuya',
  },

  // --- MALL (TOKYO) ---
  {
    id: 'pl_shibuya_hikarie',
    name: '渋谷ヒカリエ',
    city: '東京',
    lat: 35.6591,
    lng: 139.7041,
    estMinutes: 15,
    priceYen: 180,
    categoryInternal: 'MALL',
    categoryRaw: 'shopping_mall',
    nearestStationId: 'st_shibuya',
  },
  {
    id: 'pl_shinjuku_lumine',
    name: 'ルミネ新宿',
    city: '東京',
    lat: 35.6902,
    lng: 139.6997,
    estMinutes: 20,
    priceYen: 200,
    categoryInternal: 'MALL',
    categoryRaw: 'department_store',
    nearestStationId: 'st_shinjuku',
  },
  {
    id: 'pl_ikebukuro_sunshine',
    name: 'サンシャインシティ',
    city: '東京',
    lat: 35.7295,
    lng: 139.7192,
    estMinutes: 25,
    priceYen: 220,
    categoryInternal: 'MALL',
    categoryRaw: 'complex',
    nearestStationId: 'st_ikebukuro',
  },
  {
    id: 'pl_tokyo_station_gransta',
    name: 'グランスタ東京',
    city: '東京',
    lat: 35.6814,
    lng: 139.767,
    estMinutes: 10,
    priceYen: 170,
    categoryInternal: 'MALL',
    categoryRaw: 'shopping',
    nearestStationId: 'st_tokyo',
  },
  {
    id: 'pl_atre_ebisu',
    name: 'アトレ恵比寿',
    city: '東京',
    lat: 35.6469,
    lng: 139.7103,
    estMinutes: 18,
    priceYen: 200,
    categoryInternal: 'MALL',
    categoryRaw: 'shopping',
    nearestStationId: 'st_ebisu',
  },

  // --- PARK (TOKYO) ---
  {
    id: 'pl_yoyogi_park',
    name: '代々木公園',
    city: '東京',
    lat: 35.6728,
    lng: 139.6959,
    estMinutes: 18,
    priceYen: 200,
    categoryInternal: 'PARK',
    categoryRaw: 'park',
    nearestStationId: 'st_harajuku',
  },
  {
    id: 'pl_ueno_park',
    name: '上野恩賜公園',
    city: '東京',
    lat: 35.7153,
    lng: 139.773,
    estMinutes: 20,
    priceYen: 210,
    categoryInternal: 'PARK',
    categoryRaw: 'park',
    nearestStationId: 'st_ueno',
  },
  {
    id: 'pl_shinjuku_gyoen',
    name: '新宿御苑',
    city: '東京',
    lat: 35.6852,
    lng: 139.7101,
    estMinutes: 22,
    priceYen: 210,
    categoryInternal: 'PARK',
    categoryRaw: 'park',
    nearestStationId: 'st_shinjuku',
  },
  {
    id: 'pl_kasai_rinkai',
    name: '葛西臨海公園',
    city: '東京',
    lat: 35.6402,
    lng: 139.8612,
    estMinutes: 35,
    priceYen: 320,
    categoryInternal: 'PARK',
    categoryRaw: 'park',
    nearestStationId: 'st_maihama',
  },

  // --- MUSEUM (TOKYO) ---
  {
    id: 'pl_kahaku',
    name: '国立科学博物館',
    city: '東京',
    lat: 35.7167,
    lng: 139.7767,
    estMinutes: 22,
    priceYen: 210,
    categoryInternal: 'MUSEUM',
    categoryRaw: 'museum',
    nearestStationId: 'st_ueno',
  },
  {
    id: 'pl_mori_art',
    name: '森美術館',
    city: '東京',
    lat: 35.6605,
    lng: 139.7292,
    estMinutes: 28,
    priceYen: 240,
    categoryInternal: 'MUSEUM',
    categoryRaw: 'museum',
    nearestStationId: 'st_shimbashi',
  },
  {
    id: 'pl_edo_tokyo_museum_like',
    name: '江戸東京たてもの園（デモ）',
    city: '東京',
    lat: 35.7079,
    lng: 139.5218,
    estMinutes: 55,
    priceYen: 520,
    categoryInternal: 'MUSEUM',
    categoryRaw: 'museum',
    nearestStationId: 'st_kichijoji',
  },

  // --- YOKOHAMA AREA ---
  {
    id: 'pl_minato_mirai',
    name: 'みなとみらい',
    city: '神奈川',
    lat: 35.4571,
    lng: 139.636,
    estMinutes: 45,
    priceYen: 500,
    categoryInternal: 'LANDMARK',
    categoryRaw: 'district',
    nearestStationId: 'st_sakuragicho',
  },
  {
    id: 'pl_yokohama_redbrick',
    name: '横浜赤レンガ倉庫',
    city: '神奈川',
    lat: 35.4526,
    lng: 139.6426,
    estMinutes: 48,
    priceYen: 520,
    categoryInternal: 'LANDMARK',
    categoryRaw: 'historic',
    nearestStationId: 'st_sakuragicho',
  },
  {
    id: 'pl_yokohama_chinatown',
    name: '横浜中華街',
    city: '神奈川',
    lat: 35.4437,
    lng: 139.6503,
    estMinutes: 50,
    priceYen: 520,
    categoryInternal: 'LANDMARK',
    categoryRaw: 'district',
    nearestStationId: 'st_motomachi_chukagai',
  },
  {
    id: 'pl_mark_is',
    name: 'MARK IS みなとみらい',
    city: '神奈川',
    lat: 35.4575,
    lng: 139.6328,
    estMinutes: 50,
    priceYen: 520,
    categoryInternal: 'MALL',
    categoryRaw: 'shopping_mall',
    nearestStationId: 'st_sakuragicho',
  },

  // --- CHIBA / MAIHAMA ---
  {
    id: 'pl_ikspiari',
    name: 'イクスピアリ',
    city: '千葉',
    lat: 35.6349,
    lng: 139.8803,
    estMinutes: 40,
    priceYen: 420,
    categoryInternal: 'MALL',
    categoryRaw: 'shopping_mall',
    nearestStationId: 'st_maihama',
  },
  {
    id: 'pl_tokyo_disney_like',
    name: 'テーマパーク（舞浜デモ）',
    city: '千葉',
    lat: 35.6329,
    lng: 139.8804,
    estMinutes: 40,
    priceYen: 420,
    categoryInternal: 'LANDMARK',
    categoryRaw: 'theme_park',
    nearestStationId: 'st_maihama',
  },

  // --- BULK: station-centric demo spots (expand to ~100) ---
  ...[
    // Shibuya
    ['pl_shibuya_mall_01', '渋谷ストリートモール（デモ）', '東京', 35.6585, 139.703, 18, 200, 'MALL', 'st_shibuya'],
    ['pl_shibuya_park_01', '渋谷リバーサイド公園（デモ）', '東京', 35.6568, 139.7022, 16, 190, 'PARK', 'st_shibuya'],
    ['pl_shibuya_museum_01', '渋谷アートギャラリー（デモ）', '東京', 35.659, 139.6999, 17, 200, 'MUSEUM', 'st_shibuya'],

    // Shinjuku
    ['pl_shinjuku_landmark_01', '新宿展望スポット（デモ）', '東京', 35.6899, 139.692, 22, 210, 'LANDMARK', 'st_shinjuku'],
    ['pl_shinjuku_park_01', '新宿中央公園（デモ）', '東京', 35.6906, 139.6889, 25, 220, 'PARK', 'st_shinjuku'],
    ['pl_shinjuku_mall_01', '新宿ショッピング通り（デモ）', '東京', 35.6914, 139.704, 20, 210, 'MALL', 'st_shinjuku'],

    // Ikebukuro
    ['pl_ikebukuro_landmark_01', '池袋カルチャースポット（デモ）', '東京', 35.7301, 139.7116, 26, 230, 'LANDMARK', 'st_ikebukuro'],
    ['pl_ikebukuro_mall_01', '池袋マーケット（デモ）', '東京', 35.7287, 139.7089, 25, 230, 'MALL', 'st_ikebukuro'],
    ['pl_ikebukuro_museum_01', '池袋ミュージアム（デモ）', '東京', 35.7298, 139.7132, 27, 240, 'MUSEUM', 'st_ikebukuro'],

    // Ueno
    ['pl_ueno_landmark_01', '上野動物園エリア（デモ）', '東京', 35.7163, 139.771, 24, 220, 'LANDMARK', 'st_ueno'],
    ['pl_ueno_museum_01', '上野アート館（デモ）', '東京', 35.7172, 139.776, 24, 220, 'MUSEUM', 'st_ueno'],
    ['pl_ueno_mall_01', '上野アメ横エリア（デモ）', '東京', 35.7109, 139.774, 22, 210, 'MALL', 'st_okachimachi'],

    // Tokyo
    ['pl_tokyo_landmark_01', '丸の内散策（デモ）', '東京', 35.6803, 139.764, 12, 180, 'LANDMARK', 'st_tokyo'],
    ['pl_tokyo_mall_01', '八重洲ショッピング（デモ）', '東京', 35.6798, 139.7722, 12, 180, 'MALL', 'st_tokyo'],
    ['pl_tokyo_museum_01', '近代ミュージアム（デモ）', '東京', 35.6856, 139.752, 18, 200, 'MUSEUM', 'st_tokyo'],

    // Shinagawa
    ['pl_shinagawa_landmark_01', '品川ウォーターフロント（デモ）', '東京', 35.6297, 139.742, 22, 220, 'LANDMARK', 'st_shinagawa'],
    ['pl_shinagawa_mall_01', '品川モール（デモ）', '東京', 35.6282, 139.7369, 20, 210, 'MALL', 'st_shinagawa'],
    ['pl_shinagawa_park_01', '品川海辺公園（デモ）', '東京', 35.6249, 139.748, 25, 240, 'PARK', 'st_shinagawa'],

    // Akihabara
    ['pl_akiba_landmark_01', '秋葉原電気街（デモ）', '東京', 35.6981, 139.7715, 18, 200, 'LANDMARK', 'st_akihabara'],
    ['pl_akiba_mall_01', '秋葉原ショップ街（デモ）', '東京', 35.6993, 139.7736, 18, 200, 'MALL', 'st_akihabara'],
    ['pl_akiba_museum_01', 'テック展示館（デモ）', '東京', 35.6975, 139.776, 19, 210, 'MUSEUM', 'st_akihabara'],

    // Ebisu
    ['pl_ebisu_landmark_01', '恵比寿ガーデンプレイス（デモ）', '東京', 35.6413, 139.7134, 22, 220, 'LANDMARK', 'st_ebisu'],
    ['pl_ebisu_museum_01', '写真美術館（デモ）', '東京', 35.642, 139.713, 22, 220, 'MUSEUM', 'st_ebisu'],

    // Meguro/Gotanda
    ['pl_meguro_park_01', '目黒川遊歩道（デモ）', '東京', 35.632, 139.713, 26, 240, 'PARK', 'st_meguro'],
    ['pl_gotanda_mall_01', '五反田ショッピング（デモ）', '東京', 35.6269, 139.722, 25, 240, 'MALL', 'st_gotanda'],

    // Kanda
    ['pl_kanda_landmark_01', '神田古書街（デモ）', '東京', 35.691, 139.765, 16, 190, 'LANDMARK', 'st_kanda'],
    ['pl_kanda_museum_01', '歴史資料館（デモ）', '東京', 35.6921, 139.7712, 16, 190, 'MUSEUM', 'st_kanda'],

    // Omiya
    ['pl_omiya_park_01', '大宮公園（デモ）', '埼玉', 35.919, 139.628, 65, 650, 'PARK', 'st_omiya'],
    ['pl_omiya_mall_01', '大宮ショッピング（デモ）', '埼玉', 35.9062, 139.6239, 60, 620, 'MALL', 'st_omiya'],

    // Chiba
    ['pl_chiba_landmark_01', '千葉ポート（デモ）', '千葉', 35.607, 140.108, 70, 720, 'LANDMARK', 'st_chiba'],
    ['pl_chiba_museum_01', '千葉ミュージアム（デモ）', '千葉', 35.612, 140.117, 70, 720, 'MUSEUM', 'st_chiba'],

    // ==== 追加で密度を上げる（ポリゴンが作りやすくなる） ====
    // Yamanote-ish stations: small scatter around each station
    ['pl_harajuku_park_01', '原宿グリーンスポット（デモ）', '東京', 35.6706, 139.7034, 19, 210, 'PARK', 'st_harajuku'],
    ['pl_yoyogi_landmark_01', '代々木ストリート（デモ）', '東京', 35.6836, 139.703, 18, 210, 'LANDMARK', 'st_yoyogi'],
    ['pl_osaki_mall_01', '大崎ゲートシティ（デモ）', '東京', 35.6196, 139.728, 24, 240, 'MALL', 'st_osaki'],
    ['pl_tamachi_landmark_01', '芝浦散策（デモ）', '東京', 35.6439, 139.7487, 22, 230, 'LANDMARK', 'st_tamachi'],
    ['pl_shimbashi_mall_01', '新橋駅前横丁（デモ）', '東京', 35.6667, 139.7584, 18, 210, 'MALL', 'st_shimbashi'],
    ['pl_yurakucho_landmark_01', '有楽町ガード下（デモ）', '東京', 35.6753, 139.763, 16, 200, 'LANDMARK', 'st_yurakucho'],
    ['pl_otsuka_park_01', '大塚ミニパーク（デモ）', '東京', 35.7324, 139.7292, 28, 250, 'PARK', 'st_otsuka'],
    ['pl_sugamo_mall_01', '巣鴨商店街（デモ）', '東京', 35.7338, 139.7399, 30, 260, 'MALL', 'st_sugamo'],
    ['pl_komagome_museum_01', '駒込ミュージアム（デモ）', '東京', 35.7369, 139.7469, 32, 270, 'MUSEUM', 'st_komagome'],
    ['pl_nippori_landmark_01', '日暮里繊維街（デモ）', '東京', 35.728, 139.7718, 30, 260, 'LANDMARK', 'st_nippori'],
    ['pl_tabata_park_01', '田端公園（デモ）', '東京', 35.7384, 139.7602, 32, 270, 'PARK', 'st_tabata'],
    ['pl_uguisudani_landmark_01', '鶯谷散策（デモ）', '東京', 35.7217, 139.778, 28, 250, 'LANDMARK', 'st_uguisudani'],
    ['pl_okachimachi_mall_02', '御徒町ショッピング（デモ）', '東京', 35.7072, 139.7749, 22, 220, 'MALL', 'st_okachimachi'],

    // Kanagawa more
    ['pl_kawasaki_landmark_01', '川崎スポット（デモ）', '神奈川', 35.531, 139.696, 55, 560, 'LANDMARK', 'st_kawasaki'],
    ['pl_kosugi_mall_01', '武蔵小杉モール（デモ）', '神奈川', 35.5763, 139.6592, 55, 560, 'MALL', 'st_musashi_kosugi'],
    ['pl_yokohama_park_01', '横浜公園（デモ）', '神奈川', 35.4447, 139.6366, 60, 600, 'PARK', 'st_yokohama'],
    ['pl_motomachi_mall_01', '元町ショッピング（デモ）', '神奈川', 35.4419, 139.6512, 62, 620, 'MALL', 'st_motomachi_chukagai'],

    // Chiba more
    ['pl_funabashi_mall_01', '船橋モール（デモ）', '千葉', 35.7027, 139.9856, 75, 760, 'MALL', 'st_funabashi'],
    ['pl_shinurayasu_park_01', '新浦安パーク（デモ）', '千葉', 35.6512, 139.9135, 70, 720, 'PARK', 'st_shin_urayasu'],
  ].map(([id, name, city, lat, lng, estMinutes, priceYen, categoryInternal, nearestStationId]) => ({
    id: String(id),
    name: String(name),
    city: String(city),
    lat: Number(lat),
    lng: Number(lng),
    estMinutes: Number(estMinutes),
    priceYen: Number(priceYen),
    categoryInternal: String(categoryInternal),
    categoryRaw: null,
    nearestStationId: String(nearestStationId),
  })),
]