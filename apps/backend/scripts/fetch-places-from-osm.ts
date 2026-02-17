/**
 * OSM Overpass APIから観光スポットデータを取得してseed形式で出力するスクリプト
 * 使用方法: npx ts-node scripts/fetch-places-from-osm.ts > prisma/seed-data/places-osm.ts
 */

import axios from 'axios';

interface OsmPlace {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags: {
    name?: string;
    'name:ja'?: string;
    tourism?: string;
    historic?: string;
    amenity?: string;
    leisure?: string;
    boundary?: string;
    shop?: string;
    building?: string;
    description?: string;
    'description:ja'?: string;
    image?: string;
    website?: string;
    'addr:city'?: string;
    fee?: string; // 入場料の有無（yes/no）
    wikipedia?: string; // Wikipedia記事（知名度の指標）
    wikidata?: string; // Wikidataエントリ（知名度の指標）
    designation?: string; // 保護区の指定
    operator?: string; // 運営者
    access?: string; // アクセス制限
  };
}

interface OsmResponse {
  elements: OsmPlace[];
}

// Overpass API エンドポイント
const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

// 東京・神奈川・千葉・埼玉中心部のバウンディングボックス（南緯,西経,北緯,東経）
// 範囲を狭めてOverpass APIの負荷を軽減
const BBOX = {
  south: 35.3,
  west: 139.0,
  north: 36.0,
  east: 140.2,
};

// カテゴリマッピング
const CATEGORY_MAP: Record<string, string> = {
  museum: 'SIGHTSEEING',
  artwork: 'SIGHTSEEING',
  viewpoint: 'SIGHTSEEING',
  castle: 'SIGHTSEEING',
  memorial: 'SIGHTSEEING',
  temple: 'SIGHTSEEING',
  shrine: 'SIGHTSEEING',
  church: 'SIGHTSEEING',
  
  park: 'NATURE',
  garden: 'NATURE',
  nature_reserve: 'NATURE',
  beach: 'NATURE',
  
  shopping: 'SHOPPING',
  mall: 'SHOPPING',
  department_store: 'SHOPPING',
  
  theatre: 'ENTERTAINMENT',
  cinema: 'ENTERTAINMENT',
  arts_centre: 'ENTERTAINMENT',
  nightclub: 'ENTERTAINMENT',
  
  theme_park: 'LEISURE',
  water_park: 'LEISURE',
  zoo: 'LEISURE',
  aquarium: 'LEISURE',
  gallery: 'LEISURE',
};

// Overpass QLクエリ（主要な観光スポット・文化施設のみ取得）
// 自然カテゴリは大きな公園・自然保護区のみに限定
const buildQuery = () => `
[out:json][timeout:90];
(
  node["tourism"~"attraction|museum|viewpoint|zoo|aquarium|theme_park"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  node["historic"~"castle|monument"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  node["amenity"~"theatre|arts_centre"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  way["tourism"~"attraction|museum|zoo|aquarium|theme_park"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  way["historic"~"castle|monument"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  way["leisure"~"park|nature_reserve"]["name"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  way["boundary"="national_park"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  relation["leisure"~"park|nature_reserve"]["name"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  relation["boundary"="national_park"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
);
out center;
`;

async function fetchPlaces(): Promise<OsmPlace[]> {
  try {
    // console.error('🏛️  OSMから観光スポットデータを取得中...');
    const response = await axios.post<OsmResponse>(
      OVERPASS_URL,
      buildQuery(),
      {
        headers: {
          'Content-Type': 'text/plain',
        },
        timeout: 120000, // 120秒
      }
    );

    // console.error(`✅ ${response.data.elements.length}件のスポットデータを取得しました`);
    return response.data.elements;
  } catch (error) {
    // console.error('❌ スポットデータの取得に失敗:', error);
    throw error;
  }
}

function getCoordinates(place: OsmPlace): { lat: number; lon: number } | null {
  if (place.lat && place.lon) {
    return { lat: place.lat, lon: place.lon };
  }
  if (place.center) {
    return place.center;
  }
  return null;
}

function getCategory(place: OsmPlace): string {
  const tags = place.tags;
  
  // boundary=national_park は自然カテゴリ
  if (tags.boundary === 'national_park') {
    return 'NATURE';
  }
  
  // tourism, historic, amenity, leisure から優先順に判定
  const key = tags.tourism || tags.historic || tags.amenity || tags.leisure;
  
  if (key && CATEGORY_MAP[key]) {
    return CATEGORY_MAP[key];
  }
  
  return 'SIGHTSEEING'; // デフォルト
}

// 小さい公園を除外するフィルタ
function isSignificantPark(place: OsmPlace, name: string, category: string): boolean {
  // NATURE以外はすべて通過
  if (category !== 'NATURE') {
    return true;
  }
  
  const tags = place.tags;
  
  // 1. OSMタグによる品質フィルタ（優先度高）
  
  // 有料施設は規模が大きい → 保持
  if (tags.fee === 'yes') {
    return true;
  }
  
  // Wikipedia/Wikidataの記事がある → 知名度が高い → 保持
  if (tags.wikipedia || tags.wikidata) {
    return true;
  }
  
  // 国立公園、自然保護区、保護区指定がある → 保持
  if (tags.boundary === 'national_park' || 
      tags.leisure === 'nature_reserve' ||
      tags.designation) {
    return true;
  }
  
  // 都道府県・市区町村が運営 → 一定規模以上 → 保持
  if (tags.operator) {
    const operator = tags.operator.toLowerCase();
    if (operator.includes('都') || operator.includes('道') || operator.includes('府') || 
        operator.includes('県') || operator.includes('市') || operator.includes('区') ||
        operator.includes('町') || operator.includes('村') ||
        operator.includes('prefecture') || operator.includes('city')) {
      return true;
    }
  }
  
  // 2. 名前によるフィルタ
  
  // 小規模公園のキーワード（これらを含む場合は除外）
  const excludeKeywords = [
    '児童公園', '児童遊園', '児童遊園地', '街区公園', '近隣公園',
    '広場', '遊び場', '遊園', '緑道',
    'こども公園', '子供公園', '子ども公園', '幼児公園',
    '緑地', // 単独の小さい緑地は除外（「〇〇緑地公園」等は後で救済）
    'ポケットパーク', // 小規模公園
    '住宅', 'マンション', '団地', 'アパート', // 住宅地内の小規模公園
  ];
  
  const hasExcludeKeyword = excludeKeywords.some(keyword => {
    // 「緑地」の場合は、「緑地公園」「緑地センター」等は除外しない
    if (keyword === '緑地') {
      return name.includes('緑地') && 
             !name.includes('緑地公園') && 
             !name.includes('緑地センター') &&
             !name.includes('緑地広場') &&
             !name.includes('ソラムナード') && // 「ソラムナード〇〇緑地」は例外
             name.length <= 15; // 長い名前の緑地は保持
    }
    return name.includes(keyword);
  });
  
  if (hasExcludeKeyword) {
    return false;
  }
  
  // 小規模公園の命名パターン（これらにマッチする場合は除外）
  // 「〇丁目公園」「第〇公園」「〇公園1」「〇号公園」などの番号付き近隣公園
  // 全角数字と半角数字の両方に対応
  if (/[0-9０-９一二三四五六七八九十]丁目.*公園/.test(name)) {
    return false;
  }
  if (/第[0-9０-９一二三四五六七八九十]+.*公園/.test(name)) {
    return false;
  }
  if (/公園[0-9０-９]+$/.test(name)) {
    return false;
  }
  if (/[0-9０-９]+号公園/.test(name)) {
    return false;
  }
  
  // 「〇〇ふれあい公園」「〇〇トレイン公園」など、特定のパターン
  if (name.includes('ふれあい公園') && name.length <= 12) {
    return false;
  }
  if (name.includes('ファミリー公園') && name.length <= 12) {
    return false;
  }
  
  // 大規模公園のキーワード（これらを含む場合は保持）
  const significantKeywords = [
    '自然公園', '国立公園', '国定公園', '県立公園', '都立公園', '府立公園', '市立公園',
    '森林公園', '運動公園', '総合公園', '中央公園', '大規模公園',
    '記念公園', '史跡公園', '城址公園', '歴史公園', '文化公園',
    'パーク', 'ガーデン', '植物園', '動物園', '庭園',
    'リバーサイド', 'フラワー', 'コミュニティパーク'
  ];
  
  const hasSignificantKeyword = significantKeywords.some(keyword => name.includes(keyword));
  if (hasSignificantKeyword) {
    return true;
  }
  
  // 「〇〇公園」という単純な名前で短い場合は除外（小さい近隣公園の可能性が高い）
  if (name.endsWith('公園') && name.length <= 7) {
    return false;
  }
  
  // その他は保持（デフォルトで包含的）
  return true;
}

// 個別アトラクション・ショー・複合施設の一部を除外するフィルタ
function shouldExcludeAsAttraction(place: OsmPlace, name: string): boolean {
  // 明確なアトラクション・ショーのキーワード（複合施設内の個別要素）
  const attractionKeywords = [
    'ビッグサンダー', 'スプラッシュマウンテン', 'スペースマウンテン',
    'エレクトリカルパレード', 'ドリームライツ', 'ファンタジーランド',
    'カリブの海賊', 'ホーンテッドマンション',
    'エレクトリックレールウェイ', // ディズニーシー内のアトラクション
    '～の冒険', '～の旅',
  ];
  
  const hasStrictAttractionKeyword = attractionKeywords.some(keyword => name.includes(keyword));
  if (hasStrictAttractionKeyword) {
    return true;
  }
  
  // 動物園の個別動物展示を除外（短い名前で動物名のみ）
  const animalOnlyKeywords = [
    'シカ', 'サル', 'ライオン', 'トラ', 'ゾウ', 'キリン', 'カバ',
    'オオカミ', 'クマ', 'ヤマネコ', 'ガゼル', 'ガン',
    'フラミンゴ', 'ペンギン', 'アシカ', 'アザラシ',
  ];
  
  // 10文字以下で動物名のみ、かつ「園」「館」を含まない場合は除外
  if (name.length <= 10 && !name.includes('園') && !name.includes('館')) {
    const hasAnimalOnlyKeyword = animalOnlyKeywords.some(keyword => 
      name === keyword || name.startsWith(keyword)
    );
    if (hasAnimalOnlyKeyword) {
      return true;
    }
  }
  
  return false;
}

function formatPlacesForSeed(places: OsmPlace[]): string {
  // 座標があり、日本語名または英語名がある施設のみフィルタリング
  const validPlaces = places
    .filter((place) => {
      const coords = getCoordinates(place);
      const name = place.tags['name:ja'] || place.tags.name;
      if (!coords || !name) return false;
      
      // アトラクションや個別動物展示を除外
      if (shouldExcludeAsAttraction(place, name)) {
        return false;
      }
      
      const category = getCategory(place);
      return isSignificantPark(place, name, category);
    })
    .map((place) => ({
      ...place,
      coords: getCoordinates(place)!,
      displayName: place.tags['name:ja'] || place.tags.name!,
      category: getCategory(place),
    }));

  // 重複除去（同じ名前の施設は最初のものだけ採用）
  const uniquePlaces = new Map<string, typeof validPlaces[0]>();
  validPlaces.forEach((place) => {
    if (!uniquePlaces.has(place.displayName)) {
      uniquePlaces.set(place.displayName, place);
    }
  });

  const sortedPlaces = Array.from(uniquePlaces.values()).sort((a, b) =>
    a.displayName.localeCompare(b.displayName, 'ja')
  );

  let output = `// OSMから自動生成された観光スポットデータ\n`;
  output += `// 生成日時: ${new Date().toISOString()}\n`;
  output += `// データソース: OpenStreetMap (ODbL License)\n\n`;
  output += `export const places = [\n`;

  sortedPlaces.forEach((place, index) => {
    const description = (place.tags['description:ja'] || place.tags.description || '')
      .replace(/'/g, "\\'")
      .replace(/\n/g, ' ')
      .replace(/\r/g, '')
      .substring(0, 200);
    const imageUrl = (place.tags.image || place.tags.website || '')
      .replace(/'/g, "\\'")
      .replace(/\n/g, '');
    
    output += `  {\n`;
    output += `    id: 'p${index + 1}',\n`;
    output += `    name: '${place.displayName.replace(/'/g, "\\'")}',\n`;
    output += `    lat: ${place.coords.lat.toFixed(6)},\n`;
    output += `    lng: ${place.coords.lon.toFixed(6)},\n`;
    output += `    estMinutes: 30,\n`;
    output += `    priceYen: 500,\n`;
    output += `    categoryInternal: '${place.category}',\n`;
    output += `    nearestStationId: 's1', // 仮の値（後で最寄り駅を計算して更新）\n`;
    output += `  },\n`;
  });

  output += `];\n`;

  // console.error(`📝 ${sortedPlaces.length}スポットをseed形式に変換しました`);
  return output;
}

async function main() {
  try {
    const places = await fetchPlaces();
    const seedData = formatPlacesForSeed(places);
    
    // 標準出力に出力（リダイレクトしてファイル保存）
    console.log(seedData);
  } catch (error) {
    // console.error('💥 エラーが発生しました:', error);
    process.exit(1);
  }
}

main();
