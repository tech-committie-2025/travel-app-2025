import { useEffect, useMemo, useState } from 'react'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import FormControlLabel from '@mui/material/FormControlLabel'
import Switch from '@mui/material/Switch'
import Tooltip from '@mui/material/Tooltip'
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
import MarkerClusterGroup from 'react-leaflet-cluster'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import '../../styles/leaflet-cluster.css'

import marker2x from 'leaflet/dist/images/marker-icon-2x.png'
import marker from 'leaflet/dist/images/marker-icon.png'
import shadow from 'leaflet/dist/images/marker-shadow.png'

import { points as turfPoints } from '@turf/helpers'
import concave from '@turf/concave'

import { useSearchContext } from '../../features/search'
import type { Result } from '../../features/search/types'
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

  // SearchContext
  const { 
    originStation, 
    minutes, 
    yen, 
    results,
    hoveredPlaceId,
    setHoveredPlaceId,
    selectedPlaceId,
    setSelectedPlaceId,
    loading: searchLoading,
  } = useSearchContext()

  // 地図中心：出発駅に追従
  const [center, setCenter] = useState<LatLngTuple>([35.681236, 139.767125])
  useEffect(() => {
    if (originStation?.lat && originStation?.lng) setCenter([originStation.lat, originStation.lng])
  }, [originStation?.lat, originStation?.lng])

  const [showIsochrone, setShowIsochrone] = useState(true)
  const [showCircles, setShowCircles] = useState(false)

  // 追加：到達駅点群の表示（デバッグ兼）
  const [showReachablePoints, setShowReachablePoints] = useState(true)

  // マーカークラスタリングの有効/無効
  const [enableClustering, setEnableClustering] = useState(true)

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
      if (!originStation) return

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
              <Tooltip title="Dijkstra法で算出した実際の到達範囲をポリゴンで表示します" placement="top" arrow>
                <FormControlLabel
                  sx={{ m: 0 }}
                  control={<Switch checked={showIsochrone} onChange={(e) => setShowIsochrone(e.target.checked)} />}
                  label="実到達範囲"
                />
              </Tooltip>
              <Tooltip title="到達可能な各駅の位置を点で表示します（点が少ないとポリゴンが不安定になります）" placement="top" arrow>
                <FormControlLabel
                  sx={{ m: 0 }}
                  control={<Switch checked={showReachablePoints} onChange={(e) => setShowReachablePoints(e.target.checked)} />}
                  label="到達駅点"
                />
              </Tooltip>
              <Tooltip title="時間・金額を直線距離に換算した目安円を表示します（実際の交通とは異なります）" placement="top" arrow>
                <FormControlLabel
                  sx={{ m: 0 }}
                  control={<Switch checked={showCircles} onChange={(e) => setShowCircles(e.target.checked)} />}
                  label="目安の円"
                />
              </Tooltip>
              <Tooltip title="近接するスポットをグループ化してマップを見やすくします" placement="top" arrow>
                <FormControlLabel
                  sx={{ m: 0 }}
                  control={<Switch checked={enableClustering} onChange={(e) => setEnableClustering(e.target.checked)} />}
                  label="クラスタ"
                />
              </Tooltip>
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

          <div style={{ height: 'clamp(300px, 45vh, 600px)', width: '100%', position: 'relative' }}>
            {/* 検索中オーバーレイ */}
            {searchLoading && (
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  bgcolor: 'rgba(255, 255, 255, 0.8)',
                  zIndex: 1000,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 2,
                }}
              >
                <CircularProgress size={48} />
                <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>
                  候補地を検索しています...
                </Typography>
              </Box>
            )}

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
              {enableClustering ? (
                <MarkerClusterGroup
                  chunkedLoading
                  maxClusterRadius={60}
                  spiderfyOnMaxZoom={true}
                  showCoverageOnHover={false}
                  iconCreateFunction={(cluster: any) => {
                    const count = cluster.getChildCount()
                    let size = 'small'
                    if (count >= 10) size = 'large'
                    else if (count >= 5) size = 'medium'

                    return new L.DivIcon({
                      html: `<div style="
                        background: linear-gradient(135deg, #e53935 0%, #c62828 100%);
                        color: white;
                        border-radius: 50%;
                        border: 3px solid white;
                        box-shadow: 0 2px 8px rgba(0,0,0,0.4);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-weight: bold;
                        font-size: ${size === 'large' ? '16px' : size === 'medium' ? '14px' : '12px'};
                      ">${count}</div>`,
                      className: '',
                      iconSize: new L.Point(
                        size === 'large' ? 50 : size === 'medium' ? 40 : 32,
                        size === 'large' ? 50 : size === 'medium' ? 40 : 32
                      ),
                    })
                  }}
                >
                  {Array.isArray(results) &&
                    results
                      .filter((r: Result) => hoveredPlaceId !== r.id && selectedPlaceId !== r.id)
                      .map((r: Result) => {
                        const customIcon = new L.DivIcon({
                          html: `<div style="
                            position: relative;
                          ">
                            <div style="
                              background: #e53935;
                              width: 18px;
                              height: 18px;
                              border-radius: 50%;
                              border: 3px solid white;
                              box-shadow: 0 2px 8px rgba(0,0,0,0.4);
                              position: absolute;
                              top: -9px;
                              left: -9px;
                            "></div>
                            <div style="
                              width: 0;
                              height: 0;
                              border-left: 5px solid transparent;
                              border-right: 5px solid transparent;
                              border-top: 8px solid white;
                              position: absolute;
                              top: 9px;
                              left: -5px;
                              filter: drop-shadow(0 1px 3px rgba(0,0,0,0.3));
                            "></div>
                          </div>`,
                          className: '',
                          iconSize: [18, 27],
                          iconAnchor: [9, 27],
                        })

                        return (
                          <Marker
                            key={r.id}
                            position={[r.lat, r.lng]}
                            icon={customIcon}
                            eventHandlers={{
                              click: () => setSelectedPlaceId((prev: string | null) => prev === r.id ? null : r.id),
                            }}
                          >
                            <Popup>
                              <div style={{ lineHeight: 1.4 }}>
                                <strong>{r.name}</strong><br />
                                {r.city}<br />
                                所要 {r.estMinutes} 分 / 概算 ¥{Number(r.priceYen).toLocaleString()}
                                {r.path && r.path.length > 1 && (
                                  <>
                                    <br />
                                    <span style={{ fontSize: '0.85em', color: '#1976d2' }}>
                                      経路: {r.path.join(' → ')}
                                    </span>
                                  </>
                                )}
                              </div>
                            </Popup>
                          </Marker>
                        )
                      })}
                </MarkerClusterGroup>
              ) : (
                Array.isArray(results) &&
                  results
                    .filter((r: Result) => hoveredPlaceId !== r.id && selectedPlaceId !== r.id)
                    .map((r: Result) => {
                      const customIcon = new L.DivIcon({
                        html: `<div style="
                          position: relative;
                        ">
                          <div style="
                            background: #e53935;
                            width: 18px;
                            height: 18px;
                            border-radius: 50%;
                            border: 3px solid white;
                            box-shadow: 0 2px 8px rgba(0,0,0,0.4);
                            position: absolute;
                            top: -9px;
                            left: -9px;
                          "></div>
                          <div style="
                            width: 0;
                            height: 0;
                            border-left: 5px solid transparent;
                            border-right: 5px solid transparent;
                            border-top: 8px solid white;
                            position: absolute;
                            top: 9px;
                            left: -5px;
                            filter: drop-shadow(0 1px 3px rgba(0,0,0,0.3));
                          "></div>
                        </div>`,
                        className: '',
                        iconSize: [18, 27],
                        iconAnchor: [9, 27],
                      })

                      return (
                        <Marker
                          key={r.id}
                          position={[r.lat, r.lng]}
                          icon={customIcon}
                          eventHandlers={{
                          click: () => setSelectedPlaceId((prev: string | null) => prev === r.id ? null : r.id),
                          }}
                        >
                          <Popup>
                            <div style={{ lineHeight: 1.4 }}>
                              <strong>{r.name}</strong><br />
                              {r.city}<br />
                              所要 {r.estMinutes} 分 / 概算 ¥{Number(r.priceYen).toLocaleString()}
                              {r.path && r.path.length > 1 && (
                                <>
                                  <br />
                                  <span style={{ fontSize: '0.85em', color: '#1976d2' }}>
                                    経路: {r.path.join(' → ')}
                                  </span>
                                </>
                              )}
                            </div>
                          </Popup>
                        </Marker>
                      )
                    })
              )}

              {/* hover/selectedマーカーは常に個別表示（クラスタリング対象外） */}
              {Array.isArray(results) &&
                results
                  .filter((r: Result) => hoveredPlaceId === r.id || selectedPlaceId === r.id)
                  .map((r: Result) => {
                    const isHovered = hoveredPlaceId === r.id
                    const isSelected = selectedPlaceId === r.id

                    const customIcon = new L.DivIcon({
                      html: `<div style="
                        position: relative;
                      ">
                        <div style="
                          background: ${isSelected ? '#1565c0' : '#f57c00'};
                          width: 24px;
                          height: 24px;
                          border-radius: 50%;
                          border: 4px solid white;
                          box-shadow: 0 3px 12px rgba(0,0,0,0.5);
                          position: absolute;
                          top: -12px;
                          left: -12px;
                        "></div>
                        <div style="
                          width: 0;
                          height: 0;
                          border-left: 6px solid transparent;
                          border-right: 6px solid transparent;
                          border-top: 10px solid white;
                          position: absolute;
                          top: 12px;
                          left: -6px;
                          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
                        "></div>
                      </div>`,
                      className: '',
                      iconSize: [24, 34],
                      iconAnchor: [12, 34],
                    })

                    return (
                      <Marker
                        key={r.id}
                        position={[r.lat, r.lng]}
                        icon={customIcon}
                        zIndexOffset={isSelected ? 1000 : 500}
                        eventHandlers={{
                          click: () => setSelectedPlaceId((prev: string | null) => prev === r.id ? null : r.id),
                        }}
                      >
                        <Popup>
                          <div style={{ lineHeight: 1.4 }}>
                            <strong>{r.name}</strong><br />
                            {r.city}<br />
                            所要 {r.estMinutes} 分 / 概算 ¥{Number(r.priceYen).toLocaleString()}
                            {r.path && r.path.length > 1 && (
                              <>
                                <br />
                                <span style={{ fontSize: '0.85em', color: '#1976d2' }}>
                                  経路: {r.path.join(' → ')}
                                </span>
                              </>
                            )}
                          </div>
                        </Popup>
                      </Marker>
                    )
                  })}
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