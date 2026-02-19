/**
 * OSM Overpass APIから駅データを取得してseed形式で出力するスクリプト
 * 使用方法: npx ts-node scripts/fetch-stations-from-osm.ts > prisma/seed-data/stations-osm.ts
 */

import axios from 'axios';

interface OsmStation {
  id: number;
  lat: number;
  lon: number;
  tags: {
    name?: string;
    'name:ja'?: string;
    railway?: string;
    station?: string;
    'public_transport'?: string;
    operator?: string;
  };
}

interface StationOutput {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

interface OsmResponse {
  elements: OsmStation[];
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

// Overpass QLクエリ（railway=stationの駅のみ取得）
const buildQuery = () => `
[out:json][timeout:60];
(
  node["railway"="station"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  node["railway"="halt"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
);
out body;
`;

async function fetchStations(): Promise<OsmStation[]> {
  try {
    // console.error('🚂 OSMから駅データを取得中...');
    const response = await axios.post<OsmResponse>(
      OVERPASS_URL,
      buildQuery(),
      {
        headers: {
          'Content-Type': 'text/plain',
        },
        timeout: 90000, // 90秒
      }
    );

    // console.error(`✅ ${response.data.elements.length}件の駅データを取得しました`);
    return response.data.elements;
  } catch (error) {
    // console.error('❌ 駅データの取得に失敗:', error);
    throw error;
  }
}

function formatStationsForSeed(stations: OsmStation[]): string {
  // 日本語名がある駅のみフィルタリング、重複除去
  const uniqueStations = new Map<string, OsmStation>();
  
  stations.forEach((station) => {
    const name = station.tags['name:ja'] || station.tags.name;
    if (!name) return;
    
    // アトラクション・遊具・観光施設内の駅を除外
    const excludeKeywords = [
      'リバー鉄道', 'エレクトリック', 'トレイン', 'トロッコ',
      'ロープウェイ', 'ケーブルカー', 'リフト',
      'アトラクション', '遊園地', 'パレード',
    ];
    
    const shouldExclude = excludeKeywords.some(keyword => name.includes(keyword));
    if (shouldExclude) {
      return;
    }
    
    // テーマパーク運営者を除外
    const operator = station.tags.operator || '';
    if (operator.includes('ディズニー') || 
        operator.includes('Disney') ||
        operator.includes('遊園地')) {
      return;
    }
    
    // すでに同じ名前の駅がある場合はスキップ（最初に見つかった方を採用）
    if (!uniqueStations.has(name)) {
      uniqueStations.set(name, station);
    }
  });

  const sortedStations = Array.from(uniqueStations.values())
    .sort((a, b) => {
      const nameA = a.tags['name:ja'] || a.tags.name || '';
      const nameB = b.tags['name:ja'] || b.tags.name || '';
      return nameA.localeCompare(nameB, 'ja');
    });

  let output = `// OSMから自動生成された駅データ\n`;
  output += `// 生成日時: ${new Date().toISOString()}\n`;
  output += `// データソース: OpenStreetMap (ODbL License)\n\n`;
  output += `export const stations = [\n`;

  sortedStations.forEach((station, index) => {
    const name = station.tags['name:ja'] || station.tags.name || '不明';
    const operator = station.tags.operator || '不明';
    
    output += `  {\n`;
    output += `    id: 's${index + 1}',\n`;
    output += `    name: '${name.replace(/'/g, "\\'")}',\n`;
    output += `    lat: ${station.lat.toFixed(6)},\n`;
    output += `    lng: ${station.lon.toFixed(6)},\n`;
    output += `  },\n`;
  });

  output += `];\n`;

  // console.error(`📝 ${sortedStations.length}駅をseed形式に変換しました`);
  return output;
}

async function main() {
  try {
    const stations = await fetchStations();
    const seedData = formatStationsForSeed(stations);
    
    // 標準出力に出力（リダイレクトしてファイル保存）
    console.log(seedData);
  } catch (error) {
    // console.error('💥 エラーが発生しました:', error);
    process.exit(1);
  }
}

main();
