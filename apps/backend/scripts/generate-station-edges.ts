/**
 * 駅間の接続（エッジ）を自動生成するスクリプト
 * 近隣駅（15km以内）を自動接続し、時間と料金を推定
 * 使用方法: npx ts-node scripts/generate-station-edges.ts > prisma/seed-data/edges-osm.ts
 */

import * as fs from 'fs';
import * as path from 'path';

interface Station {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

interface Edge {
  id: string;
  fromId: string;
  toId: string;
  minutes: number;
  priceYen: number;
  bidirectional: boolean;
}

// Haversine距離計算（km）
function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// 距離から所要時間を推定（km → 分）
// 平均時速40kmと仮定（停車時間含む）
function estimateMinutes(distanceKm: number): number {
  const avgSpeedKmh = 40;
  const minutes = (distanceKm / avgSpeedKmh) * 60;
  return Math.max(Math.round(minutes), 1); // 最低1分
}

// 距離から料金を推定（km → 円）
// JR初乗り150円（~3km）、以降1kmあたり約15円と仮定
function estimatePriceYen(distanceKm: number): number {
  if (distanceKm <= 3) {
    return 150;
  } else if (distanceKm <= 10) {
    return 150 + Math.round((distanceKm - 3) * 20);
  } else {
    return 150 + 140 + Math.round((distanceKm - 10) * 15);
  }
}

// 近隣駅を探す（最大15km以内、最大10駅まで）
function findNearbyStations(
  station: Station,
  allStations: Station[],
  maxDistanceKm = 15,
  maxConnections = 10
): Array<{ station: Station; distance: number }> {
  const nearby = allStations
    .filter((other) => other.id !== station.id)
    .map((other) => ({
      station: other,
      distance: haversineKm(
        station.lat,
        station.lng,
        other.lat,
        other.lng
      ),
    }))
    .filter((item) => item.distance <= maxDistanceKm)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, maxConnections);

  return nearby;
}

async function main() {
  // console.error('🔗 駅間接続データの生成を開始...');

  // stationsデータを読み込み
  const stationsPath = path.join(
    __dirname,
    '../prisma/seed-data/stations-osm.ts'
  );

  // console.error('📖 駅データを読み込み中...');
  const stationsModule = await import(stationsPath);
  const stations: Station[] = stationsModule.stations;
  // console.error(`✅ ${stations.length}駅を読み込みました`);

  // エッジを生成
  // console.error('🔄 接続データを生成中...');
  const edges: Edge[] = [];
  const processedPairs = new Set<string>();

  stations.forEach((station, index) => {
    // if (index % 100 === 0) {
    //   console.error(`  進捗: ${index}/${stations.length}`);
    // }

    const nearbyStations = findNearbyStations(station, stations);

    nearbyStations.forEach(({ station: nearbyStation, distance }) => {
      // 既に処理済みのペアはスキップ（双方向なので）
      const pairKey = [station.id, nearbyStation.id].sort().join('-');
      if (processedPairs.has(pairKey)) {
        return;
      }
      processedPairs.add(pairKey);

      const minutes = estimateMinutes(distance);
      const priceYen = estimatePriceYen(distance);

      // 双方向エッジを追加
      edges.push({
        id: `e_${station.id}__${nearbyStation.id}`,
        fromId: station.id,
        toId: nearbyStation.id,
        minutes,
        priceYen,
        bidirectional: true,
      });

      edges.push({
        id: `e_${nearbyStation.id}__${station.id}`,
        fromId: nearbyStation.id,
        toId: station.id,
        minutes,
        priceYen,
        bidirectional: true,
      });
    });
  });

  // console.error(`✅ ${edges.length}件の接続データを生成しました`);

  // 統計情報
  const avgConnections =
    edges.length / 2 / stations.length; // 双方向なので/2
  const avgMinutes = edges.reduce((sum, e) => sum + e.minutes, 0) / edges.length;
  const avgPrice = edges.reduce((sum, e) => sum + e.priceYen, 0) / edges.length;

  // console.error('');
  // console.error('📊 統計情報:');
  // console.error(`  駅あたり平均接続数: ${avgConnections.toFixed(1)}駅`);
  // console.error(`  平均所要時間: ${avgMinutes.toFixed(1)}分`);
  // console.error(`  平均料金: ${avgPrice.toFixed(0)}円`);

  // ファイル出力
  let output = `// OSMから自動生成された駅間接続データ\n`;
  output += `// 生成日時: ${new Date().toISOString()}\n`;
  output += `// データソース: 距離ベース自動生成（推定値）\n\n`;
  output += `export const stationEdges = [\n`;

  edges.forEach((edge) => {
    output += `  {\n`;
    output += `    id: '${edge.id}',\n`;
    output += `    fromId: '${edge.fromId}',\n`;
    output += `    toId: '${edge.toId}',\n`;
    output += `    minutes: ${edge.minutes},\n`;
    output += `    priceYen: ${edge.priceYen},\n`;
    output += `    bidirectional: ${edge.bidirectional},\n`;
    output += `  },\n`;
  });

  output += `];\n`;

  console.log(output);

  // console.error('');
  // console.error('✨ 完了！以下のコマンドでファイル保存してください:');
  // console.error(
  //   'npx ts-node scripts/generate-station-edges.ts > prisma/seed-data/edges-osm.ts'
  // );
}

main().catch((error) => {
  // console.error('💥 エラーが発生しました:', error);
  process.exit(1);
});
