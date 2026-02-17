import fs from 'node:fs'
import path from 'node:path'
import { parse } from 'csv-parse/sync'

/**
 * 期待する元データ形式：
 * - 国土数値情報(N02)や、その派生で「駅ポイントCSV」になっているもの
 * - もし shapefile/gml しか無い場合は、いったんQGISでCSVに落としてから使うのが最短
 *
 * このスクリプトは「CSV入力 → stations.tokyo.csv出力」に寄せています。
 */

// ===== 設定ここから =====

// 入力CSV（手元に置いた駅ポイントのCSV）
const INPUT_CSV = path.resolve(process.cwd(), 'data/raw/stations_source.csv')

// 出力CSV
const OUTPUT_CSV = path.resolve(process.cwd(), 'data/out/stations.tokyo.csv')

// 東京＋周辺（神奈川・埼玉・千葉）を含めるバウンディングボックス（ざっくり）
// [minLng, minLat, maxLng, maxLat]
const BBOX = {
  minLng: 138.80,
  minLat: 35.20,
  maxLng: 140.40,
  maxLat: 36.20,
}

// 入力CSVの列名（あなたの手元CSVに合わせて変更）
// よくある候補：name, station_name, 名称, lat, latitude, 緯度, lng, longitude, 経度, city, 自治体名, pref
const COL = {
  name: 'name',
  city: 'city',
  lat: 'lat',
  lng: 'lng',
  // 任意：駅IDが無ければ作る
  id: 'id', // 無い場合は空でOK
}

// ===== 設定ここまで =====

type Row = Record<string, string>

function toNum(v: any): number | null {
  const n = typeof v === 'number' ? v : parseFloat(String(v))
  return Number.isFinite(n) ? n : null
}

function norm(s: string) {
  return s.trim().replace(/\s+/g, ' ')
}

function stationIdFrom(name: string, city?: string | null) {
  // 例: 渋谷（東京） -> st_shibuya_tokyo
  const base = norm(name)
    .replace(/（.*?）/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase()

  const c = city ? norm(city).replace(/[^\p{L}\p{N}]+/gu, '_').toLowerCase() : ''
  return `st_${base}${c ? `_${c}` : ''}`
}

function inBBox(lat: number, lng: number) {
  return (
    lng >= BBOX.minLng &&
    lng <= BBOX.maxLng &&
    lat >= BBOX.minLat &&
    lat <= BBOX.maxLat
  )
}

function main() {
  if (!fs.existsSync(INPUT_CSV)) {
    console.error(`Input not found: ${INPUT_CSV}`)
    console.error(`Put your source CSV at: data/raw/stations_source.csv`)
    process.exit(1)
  }

  const raw = fs.readFileSync(INPUT_CSV, 'utf-8')
  const records = parse(raw, {
    columns: true,
    skip_empty_lines: true,
  }) as Row[]

  const out: { id: string; name: string; city: string; lat: number; lng: number }[] = []
  const seen = new Set<string>()

  for (const r of records) {
    const name = norm(String(r[COL.name] ?? ''))
    if (!name) continue

    const city = norm(String(r[COL.city] ?? '')) // 無いなら空でOK
    const lat = toNum(r[COL.lat])
    const lng = toNum(r[COL.lng])
    if (lat == null || lng == null) continue
    if (!inBBox(lat, lng)) continue

    const id = norm(String(r[COL.id] ?? '')) || stationIdFrom(name, city || null)

    // 重複排除（id優先）
    if (seen.has(id)) continue
    seen.add(id)

    out.push({ id, name, city: city || '', lat, lng })
  }

  // 安定のためソート
  out.sort((a, b) => (a.city + a.name).localeCompare(b.city + b.name, 'ja'))

  fs.mkdirSync(path.dirname(OUTPUT_CSV), { recursive: true })

  const header = 'id,name,city,lat,lng\n'
  const body = out
    .map((s) => `${s.id},${escapeCsv(s.name)},${escapeCsv(s.city)},${s.lat},${s.lng}`)
    .join('\n')

  fs.writeFileSync(OUTPUT_CSV, header + body + '\n', 'utf-8')

  console.log(`OK: ${out.length} stations -> ${OUTPUT_CSV}`)
}

function escapeCsv(s: string) {
  const t = s ?? ''
  if (/[,"\n]/.test(t)) return `"${t.replace(/"/g, '""')}"`
  return t
}

main()