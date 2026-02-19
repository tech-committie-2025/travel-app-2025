/**
 * 各観光スポットの最寄り駅を計算してseedデータを更新するスクリプト
 * 使用方法: npx ts-node scripts/calculate-nearest-stations.ts
 */

import * as fs from 'fs';
import * as path from 'path';

interface Station {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

interface Place {
  id: string;
  name: string;
  lat: number;
  lng: number;
  estMinutes: number;
  priceYen: number;
  categoryInternal: string;
  nearestStationId: string;
}

// Haversine距離計算（km）
function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // 地球の半径(km)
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

// 最寄り駅を探す
function findNearestStation(
  place: Place,
  stations: Station[]
): { stationId: string; distance: number } {
  let minDistance = Infinity;
  let nearestStationId = 's1';

  for (const station of stations) {
    const distance = haversineKm(
      place.lat,
      place.lng,
      station.lat,
      station.lng
    );

    if (distance < minDistance) {
      minDistance = distance;
      nearestStationId = station.id;
    }
  }

  return { stationId: nearestStationId, distance: minDistance };
}

async function main() {
  console.log('🔍 最寄り駅の計算を開始...');

  // seedデータを読み込み
  const stationsPath = path.join(
    __dirname,
    '../prisma/seed-data/stations-osm.ts'
  );
  const placesPath = path.join(__dirname, '../prisma/seed-data/places-osm.ts');

  console.log('📖 駅データを読み込み中...');
  const stationsModule = await import(stationsPath);
  const stations: Station[] = stationsModule.stations;
  console.log(`✅ ${stations.length}駅を読み込みました`);

  console.log('📖 観光スポットデータを読み込み中...');
  const placesModule = await import(placesPath);
  const places: Place[] = placesModule.places;
  console.log(`✅ ${places.length}スポットを読み込みました`);

  // 各スポットの最寄り駅を計算
  console.log('🔄 最寄り駅を計算中...');
  const updatedPlaces = places.map((place, index) => {
    if (index % 1000 === 0) {
      console.log(`  進捗: ${index}/${places.length}`);
    }

    const { stationId, distance } = findNearestStation(place, stations);
    return { ...place, nearestStationId: stationId, distance };
  });

  console.log('✅ 計算完了');

  // 統計情報
  const avgDistance =
    updatedPlaces.reduce((sum, p) => sum + p.distance, 0) /
    updatedPlaces.length;
  const maxDistance = Math.max(...updatedPlaces.map((p) => p.distance));
  const farPlaces = updatedPlaces.filter((p) => p.distance > 5).length;

  console.log('');
  console.log('📊 統計情報:');
  console.log(`  平均距離: ${avgDistance.toFixed(2)}km`);
  console.log(`  最大距離: ${maxDistance.toFixed(2)}km`);
  console.log(`  駅から5km以上離れたスポット: ${farPlaces}件`);

  // 更新されたデータをファイルに書き込み
  console.log('');
  console.log('💾 更新データを保存中...');

  let output = `// OSMから自動生成された観光スポットデータ（最寄り駅計算済み）\n`;
  output += `// 生成日時: ${new Date().toISOString()}\n`;
  output += `// データソース: OpenStreetMap (ODbL License)\n\n`;
  output += `export const places = [\n`;

  updatedPlaces.forEach((place) => {
    output += `  {\n`;
    output += `    id: '${place.id}',\n`;
    output += `    name: '${place.name.replace(/'/g, "\\'")}',\n`;
    output += `    lat: ${place.lat},\n`;
    output += `    lng: ${place.lng},\n`;
    output += `    estMinutes: ${place.estMinutes},\n`;
    output += `    priceYen: ${place.priceYen},\n`;
    output += `    categoryInternal: '${place.categoryInternal}',\n`;
    output += `    nearestStationId: '${place.nearestStationId}',\n`;
    output += `  },\n`;
  });

  output += `];\n`;

  fs.writeFileSync(placesPath, output, 'utf-8');
  console.log('✅ 保存完了');

  console.log('');
  console.log('✨ 処理完了！');
}

main().catch((error) => {
  console.error('💥 エラーが発生しました:', error);
  process.exit(1);
});
