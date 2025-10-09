import { useMemo, useState, useEffect } from 'react'
import Grid2 from '@mui/material/Grid2'
import Paper from '@mui/material/Paper'
import { useSearchContext } from '../../features/search/SearchContext'
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import marker2x from 'leaflet/dist/images/marker-icon-2x.png'
import marker from 'leaflet/dist/images/marker-icon.png'
import shadow from 'leaflet/dist/images/marker-shadow.png'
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

const minutesToKm = (m?: number | '') => (typeof m === 'number' ? Math.max(0, m * 0.6) : 0)
const yenToKm = (y?: number | '') => (typeof y === 'number' ? Math.max(0, y / 20) : 0)

function RecenterOnChange({ center }: { center: [number, number] }) {
  const map = useMap()
  useEffect(() => {
    if (!Number.isFinite(center[0]) || !Number.isFinite(center[1])) return
    map.flyTo(center, map.getZoom(), { duration: 0.5 })
  }, [center, map])
  return null
}

export default function MapPanel() {
  const { results, minutes, yen, originStation } = useSearchContext()
  const [mapReady, setMapReady] = useState(false)
  const [center, setCenter] = useState<[number, number]>([35.681236, 139.767125])
    useEffect(() => { 
      if (originStation?.lat && originStation?.lng) {
        setCenter([originStation.lat, originStation.lng])
      }
    }, [originStation?.lat, originStation?.lng])
  const minuteRadius = Math.round(minutesToKm(minutes) * 1000)
  const yenRadius = Math.round(yenToKm(yen) * 1000)

  return (
    <Paper variant="outlined" sx={{ p: 1, mb: 3 }}>
      <Grid2 container spacing={1}>
        <Grid2 size={{ xs: 12 }}>
          <div style={{ height: 420, width: '100%' }}>
            <MapContainer
              key={`${center[0]}-${center[1]}`}
              center={center}
              zoom={11}
              style={{ height: '100%', width: '100%', borderRadius: 8 }}
              whenReady={() => setMapReady(true)}
            >
                <RecenterOnChange center={center} />
              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {mapReady && minuteRadius > 0 && (
                <Circle center={center} radius={minuteRadius} pathOptions={{ color: '#1976d2', opacity: 0.25 }} />
              )}
              {mapReady && yenRadius > 0 && (
                <Circle center={center} radius={yenRadius} pathOptions={{ color: '#2e7d32', opacity: 0.25 }} />
              )}
              {results.map(r => (
                <Marker key={r.id} position={[r.lat, r.lng]} >
                  <Popup>
                    <div style={{ lineHeight: 1.4 }}>
                      <strong>{r.name}</strong><br />
                      {r.city}<br />
                      所要 {r.estMinutes} 分 / 概算 ¥{r.priceYen.toLocaleString()}
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </Grid2>
      </Grid2>
    </Paper>
  )
}