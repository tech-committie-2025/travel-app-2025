import { useState, useRef } from 'react'
import { TextField, Button, Stack, InputAdornment, CircularProgress } from '@mui/material'
import PlaceIcon from '@mui/icons-material/Place'
import Autocomplete from '@mui/material/Autocomplete'
import axios from 'axios'
import { Station } from '../../features/station/types'
import { useSearchContext } from '../../features/search/SearchContext'

export default function StationInput() {
  const { originStation, setOriginStation } = useSearchContext()
  const base = import.meta.env.VITE_API_BASE ?? 'http://localhost:3001'

  const [stationInput, setStationInput] = useState('')
  const [stationOptions, setStationOptions] = useState<Station[]>([])
  const [stationLoading, setStationLoading] = useState(false)
  const [locating, setLocating] = useState(false)

  // デバウンス制御
  const debounceRef = useRef<number | undefined>(undefined)
  const debouncedFetchStations = (q: string) => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current)
    debounceRef.current = window.setTimeout(async () => {
      setStationLoading(true)
      try {
        const r = await axios.get(`${base}/stations`, { params: { q, limit: 20 } })
        setStationOptions(r.data ?? [])
      } finally {
        setStationLoading(false)
      }
    }, 200)
  }

  // 現在地から最寄り駅
  const useCurrentLocation = async () => {
    setLocating(true)
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 8000,
        })
      )
      const { latitude, longitude } = pos.coords
      const r = await axios.get(`${base}/stations/nearest`, {
        params: { lat: latitude, lng: longitude },
      })
      if (r.data && !r.data.error) {
        setOriginStation({
          id: r.data.id,
          name: r.data.name,
          city: r.data.city,
          lat: r.data.lat,
          lng: r.data.lng,
        })
        setStationInput(r.data.name ?? '')
      }
    } catch (e) {
      alert('現在地の取得に失敗しました。位置情報の許可設定をご確認ください。')
    } finally {
      setLocating(false)
    }
  }

  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="stretch">
      <Autocomplete<Station, false, false, false>
        options={stationOptions}
        loading={stationLoading}
        value={originStation}
        inputValue={stationInput}
        getOptionLabel={(o) => (o?.name ? `${o.name}${o.city ? `（${o.city}）` : ''}` : '')}
        isOptionEqualToValue={(a, b) => a.id === b.id}
        onChange={(_, v) => {
          setOriginStation(v)
          setStationInput(v?.name ?? '')}}
        onInputChange={(_, v, reason) => {
          setStationInput(v)
          if (reason === 'input') {
            if (!v) {
              setStationOptions([])
              return
            }
            debouncedFetchStations(v)
          }
        }}
        selectOnFocus
        clearOnBlur={false}
        handleHomeEndKeys
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            e.stopPropagation()
            if (!originStation && stationOptions.length > 0) {
              const top = stationOptions[0]
              setOriginStation(top)
              setStationInput(top.name)
            }
          }
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            label="出発駅（駅名で検索）"
            placeholder="例: 横浜, 渋谷, 鎌倉…"
            fullWidth
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <PlaceIcon sx={{ opacity: 0.6 }} />
                  </InputAdornment>
                ),
              },
            }}
            InputProps={{
              ...params.InputProps,
              endAdornment: (
                <>
                  {stationLoading ? <CircularProgress size={18} sx={{ mr: 1 }} /> : null}
                  {params.InputProps.endAdornment}
                </>
              ),
            }}
          />
        )}
      />

      <Button
        variant="outlined"
        onClick={useCurrentLocation}
        disabled={locating}
        sx={{ whiteSpace: 'nowrap' }}
      >
        {locating ? '測位中…' : '現在地から'}
      </Button>
    </Stack>
  )
}