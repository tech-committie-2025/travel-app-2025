import { useEffect, useMemo, useState } from 'react'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import FormControlLabel from '@mui/material/FormControlLabel'
import Switch from '@mui/material/Switch'
import CircularProgress from '@mui/material/CircularProgress'
import Grid2 from '@mui/material/Grid2'
import Box from '@mui/material/Box'

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  Polygon,
  CircleMarker,
  useMap,
} from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

import marker2x from 'leaflet/dist/images/marker-icon-2x.png'
import marker from 'leaflet/dist/images/marker-icon.png'
import shadow from 'leaflet/dist/images/marker-shadow.png'

import { points as turfPoints } from '@turf/helpers'
import concave from '@turf/concave'

import { useSearchContext } from '../../features/search'
import { fetchReachableStations, IsochroneMode, IsochronePoint } from '../../features/isochrone/api'

const defaultIcon = new L.Icon({
  iconUrl: marker,
  iconRetinaUrl: marker2x,
  shadowUrl: shadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
})
L.Marker.prototype.options.icon = defaultIcon

type LatLngTuple = [number, number]

// 目安円（比較用）
const minutesToKm = (m?: number | '') => (typeof m === 'number' ? Math.max(0, m * 0.6) : 0)
const yenToKm = (y?: number | '') => (typeof y === 'number' ? Math.max(0, y / 20) : 0)

function RecenterOnChange({ center }: { center: LatLngTuple }) {
  const map = useMap()
  useEffect(() => {
    if (!Number.isFinite(center[0]) || !Number.isFinite(center[1])) return
    map.flyTo(center, map.getZoom(), { duration: 0.5 })
  }, [center, map])
  return null
}

function geojsonPolygonToLatLngs(geo: any): LatLngTuple[] | null {
  if (!geo?.geometry) return null
  const { type, coordinates } = geo.geometry

  // [lng, lat] -> [lat, lng]
  if (type === 'Polygon') {
    const outer: [number, number][] | undefined = coordinates?.[0]
    if (!outer || outer.length < 4) return null
    return outer.map(([lng, lat]) => [lat, lng])
  }
  if (type === 'MultiPolygon') {
    const outer: [number, number][] | undefined = coordinates?.[0]?.[0]
    if (!outer || outer.length < 4) return null
    return outer.map(([lng, lat]) => [lat, lng])
  }
  return null
}

export default function MapPanel() {
  const base = import.meta.env.VITE_API_BASE ?? 'http://localhost:3001'

  // SearchContext（あなたの前提通り取れる想定）
  const { originStation, minutes, yen, results } = useSearchContext() as any

  // 地図中心：出発駅に追従
  const [center, setCenter] = useState<LatLngTuple>([35.681236, 139.767125])
  useEffect(() => {
    if (originStation?.lat && originStation?.lng) setCenter([originStation.lat, originStation.lng])
  }, [originStation?.lat, originStation?.lng])

  const [showIsochrone, setShowIsochrone] = useState(true)
  const [showCircles, setShowCircles] = useState(false)

  // 追加：到達駅点群の表示（デバッグ兼）
  const [showReachablePoints, setShowReachablePoints] = useState(true)

  const [isoLoading, setIsoLoading] = useState(false)
  const [isoError, setIsoError] = useState<string | null>(null)
  const [isoMode, setIsoMode] = useState<IsochroneMode>('minutes')
  const [isoLimit, setIsoLimit] = useState<number>(0)
  const [isoPoints, setIsoPoints] = useState<IsochronePoint[]>([])
  const [isoPolygon, setIsoPolygon] = useState<LatLngTuple[] | null>(null)

  // minutes 優先 / 無ければ yen
  const query = useMemo(() => {
    const m = typeof minutes === 'number' ? minutes : undefined
    const y = typeof yen === 'number' ? yen : undefined
    if (!originStation?.id) return null
    if (m && m > 0) return { mode: 'minutes' as const, limitMinutes: m, limitYen: undefined }
    if (y && y > 0) return { mode: 'yen' as const, limitMinutes: undefined, limitYen: y }
    return null
  }, [originStation?.id, minutes, yen])

  const buildPolygon = (pts: IsochronePoint[]) => {
    // concave は点が少ないと null になりがち
    if (!pts || pts.length < 6) return null

    // 重複点が多いと不安定になるので id で一意化
    const uniq = new Map<string, IsochronePoint>()
    for (const p of pts) uniq.set(p.id, p)
    const arr = Array.from(uniq.values())

    if (arr.length < 6) return null

    const fc = turfPoints(arr.map(p => [p.lng, p.lat]))

    // units を明示、maxEdge を少し大きくして安定化
    // 2kmだと歯抜けになりやすいので 5km くらいから試す
    const feature = concave(fc, { maxEdge: 5, units: 'kilometers' } as any)
    return geojsonPolygonToLatLngs(feature)
  }

  useEffect(() => {
    const run = async () => {
      setIsoError(null)
      setIsoPolygon(null)
      setIsoPoints([])

      if (!showIsochrone) return
      if (!query) return

      setIsoLoading(true)
      try {
        const data = await fetchReachableStations({
          baseUrl: base,
          originStationId: originStation.id,
          limitMinutes: query.limitMinutes,
          limitYen: query.limitYen,
        })

        setIsoMode(data.mode)
        setIsoLimit(data.limit)
        setIsoPoints(data.points)

        const poly = buildPolygon(data.points)
        setIsoPolygon(poly)
      } catch (e: any) {
        setIsoError(e?.message ?? 'isochrone fetch failed')
      } finally {
        setIsoLoading(false)
      }
    }

    run()
  }, [base, originStation?.id, query, showIsochrone])

  const minuteRadius = Math.round(minutesToKm(minutes) * 1000)
  const yenRadius = Math.round(yenToKm(yen) * 1000)

  const label = useMemo(() => {
    if (!showIsochrone) return ''
    if (!query) return '（条件未指定）'
    return isoMode === 'minutes' ? `（${isoLimit}分 圏内）` : `（¥${isoLimit.toLocaleString()} 圏内）`
  }, [showIsochrone, query, isoMode, isoLimit])

  return (
    <Paper variant="outlined" sx={{ p: 1, mb: 3, overflow: 'visible' }}>
      <Grid2 container spacing={1}>
        <Grid2 size={{ xs: 12 }}>
          <Box sx={{ px: 1, pt: 1, pb: 0.5, width: '100%', maxWidth: '100%' }}>
            {/* 1行目：タイトル + ローディング */}
            <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
              <Typography
                variant="subtitle2"
                sx={{
                  flexGrow: 1,
                  minWidth: 0,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                マップ（到達範囲の可視化）{label}
              </Typography>

              {isoLoading ? <CircularProgress size={18} /> : null}
            </Stack>

            {/* 2行目：トグル（折り返しOK） */}
            <Box
              sx={{
                mt: 1,
                display: 'flex',
                flexWrap: 'wrap',
                gap: 1,
                alignItems: 'center',
                width: '100%',
                maxWidth: '100%',
                overflow: 'hidden', // ここで押し出しを防ぐ
              }}
            >
              <FormControlLabel
                sx={{ m: 0 }}
                control={<Switch checked={showIsochrone} onChange={(e) => setShowIsochrone(e.target.checked)} />}
                label="実到達範囲"
              />
              <FormControlLabel
                sx={{ m: 0 }}
                control={<Switch checked={showReachablePoints} onChange={(e) => setShowReachablePoints(e.target.checked)} />}
                label="到達駅点"
              />
              <FormControlLabel
                sx={{ m: 0 }}
                control={<Switch checked={showCircles} onChange={(e) => setShowCircles(e.target.checked)} />}
                label="目安の円"
              />
            </Box>
          </Box>

          {isoError ? (
            <Typography variant="caption" color="error" sx={{ px: 1, pb: 1, display: 'block' }}>
              Isochrone Error: {isoError}
            </Typography>
          ) : null}

          <Typography variant="caption" sx={{ px: 1, pb: 1, display: 'block', color: 'text.secondary' }}>
            到達駅数: {isoPoints.length}（6以上でポリゴンが安定しやすい）
          </Typography>

          <div style={{ height: 420, width: '100%' }}>
            <MapContainer center={center} zoom={11} style={{ height: '100%', width: '100%', borderRadius: 8 }}>
              <RecenterOnChange center={center} />

              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {/* 実到達範囲（ポリゴン） */}
              {showIsochrone && isoPolygon && (
                <Polygon
                  positions={isoPolygon}
                  pathOptions={{
                    color: isoMode === 'minutes' ? '#1976d2' : '#2e7d32',
                    fillOpacity: 0.15,
                    weight: 2,
                  }}
                />
              )}

              {/* 到達駅点群（薄い点で可視化） */}
              {showReachablePoints && isoPoints.map(p => (
                <CircleMarker
                  key={`iso-${p.id}`}
                  center={[p.lat, p.lng]}
                  radius={5}
                  pathOptions={{
                    color: isoMode === 'minutes' ? '#1976d2' : '#2e7d32',
                    opacity: 0.7,
                    fillOpacity: 0.25,
                  }}
                >
                  <Popup>
                    <div style={{ lineHeight: 1.4 }}>
                      <strong>{p.name}</strong><br />
                      cost: {p.cost}{isoMode === 'minutes' ? '分' : '円'}
                    </div>
                  </Popup>
                </CircleMarker>
              ))}

              {/* 目安円（比較用） */}
              {showCircles && minuteRadius > 0 && (
                <Circle center={center} radius={minuteRadius} pathOptions={{ color: '#1976d2', opacity: 0.25 }} />
              )}
              {showCircles && yenRadius > 0 && (
                <Circle center={center} radius={yenRadius} pathOptions={{ color: '#2e7d32', opacity: 0.25 }} />
              )}

              {/* 出発駅 */}
              {originStation?.lat && originStation?.lng && (
                <Marker position={[originStation.lat, originStation.lng]}>
                  <Popup>
                    <div style={{ lineHeight: 1.4 }}>
                      <strong>出発駅：{originStation.name}</strong>
                      {originStation.city ? <div>{originStation.city}</div> : null}
                    </div>
                  </Popup>
                </Marker>
              )}

              {/* スポット（検索結果） */}
              {Array.isArray(results) &&
                results.map((r: any) => (
                  <Marker key={r.id} position={[r.lat, r.lng]}>
                    <Popup>
                      <div style={{ lineHeight: 1.4 }}>
                        <strong>{r.name}</strong><br />
                        {r.city}<br />
                        所要 {r.estMinutes} 分 / 概算 ¥{Number(r.priceYen).toLocaleString()}
                      </div>
                    </Popup>
                  </Marker>
                ))}
            </MapContainer>
          </div>

          {showIsochrone && query && !isoLoading && isoPoints.length > 0 && !isoPolygon ? (
            <Typography variant="caption" sx={{ px: 1, py: 1, display: 'block', color: 'text.secondary' }}>
              ※ 到達駅点は取得できていますが、ポリゴン生成（concave）ができませんでした。点が少ない/偏っている可能性があります。
              「到達駅点」をONにして分布を確認してください。
            </Typography>
          ) : null}
        </Grid2>
      </Grid2>
    </Paper>
  )
}