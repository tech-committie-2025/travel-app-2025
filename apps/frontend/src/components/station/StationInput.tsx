import { useEffect, useRef, useState } from 'react'
import { TextField, Button, Stack, InputAdornment, CircularProgress } from '@mui/material'
import PlaceIcon from '@mui/icons-material/Place'
import Autocomplete from '@mui/material/Autocomplete'
import axios from 'axios'
import type { Station } from '../../features/station/types'
import { useSearchContext } from '../../features/search'

export default function StationInput() {
  const { originStation, setOriginStation } = useSearchContext()
  const base = import.meta.env.VITE_API_BASE ?? 'http://localhost:3001'

  const [stationInput, setStationInput] = useState('')
  const [stationOptions, setStationOptions] = useState<Station[]>([])
  const [stationLoading, setStationLoading] = useState(false)
  const [locating, setLocating] = useState(false)

  // デバウンス & リクエストID（古いレスポンス破棄）
  const debounceRef = useRef<number | undefined>(undefined)
  const reqIdRef = useRef(0)

  useEffect(() => {
    const q = stationInput.trim()

    if (!q) {
      setStationOptions([])
      return
    }

    if (debounceRef.current) window.clearTimeout(debounceRef.current)

    debounceRef.current = window.setTimeout(async () => {
      const reqId = ++reqIdRef.current
      setStationLoading(true)
      try {
        const r = await axios.get(`${base}/stations`, { params: { query: q, limit: 20 } })
        if (reqId !== reqIdRef.current) return
        setStationOptions(r.data ?? [])
      } catch (e: any) {
        if (reqId !== reqIdRef.current) return
        console.error('[stations] failed', e?.message, e?.response?.status)
        setStationOptions([])
      } finally {
        if (reqId === reqIdRef.current) setStationLoading(false)
      }
    }, 200)

    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current)
    }
  }, [base, stationInput])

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
        const st: Station = {
          id: r.data.id,
          name: r.data.name,
          city: r.data.city,
          lat: r.data.lat,
          lng: r.data.lng,
        }
        setOriginStation(st)
        setStationInput(st.name ?? '')
      }
    } catch {
      alert('現在地の取得に失敗しました。位置情報の許可設定をご確認ください。')
    } finally {
      setLocating(false)
    }
  }

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={1}
      alignItems="stretch"
      sx={{ width: '100%' }}
    >
      <Autocomplete<Station, false, false, false>
        sx={{ flexGrow: 1 }}
        options={stationOptions}
        loading={stationLoading}
        value={originStation}
        inputValue={stationInput}

        // サーバから返った候補をそのまま出す（MUI内蔵filterで消えないように）
        filterOptions={(x) => x}

        getOptionLabel={(o) => (o?.name ? `${o.name}${o.city ? `（${o.city}）` : ''}` : '')}
        isOptionEqualToValue={(a, b) => a.id === b.id}

        onChange={(_, v) => {
          setOriginStation(v ? { ...v } : null)
          setStationInput(v?.name ?? '')
        }}

        onInputChange={(_, v, reason) => {
          // 入力し始めたら選択解除（駅変更できない事故を防ぐ）
          if (reason === 'input') {
            if (originStation) setOriginStation(null)
          }
          setStationInput(v)
        }}

        openOnFocus
        clearOnBlur={false}
        handleHomeEndKeys

        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            e.stopPropagation()
          }
        }}

        renderInput={(params) => (
          <TextField
            {...params}
            label="出発駅（駅名で検索）"
            placeholder="例: 横浜, 渋谷, 鎌倉…"
            fullWidth
            InputProps={{
              ...params.InputProps,
              startAdornment: (
                <>
                  <InputAdornment position="start">
                    <PlaceIcon sx={{ opacity: 0.6 }} />
                  </InputAdornment>
                  {params.InputProps.startAdornment}
                </>
              ),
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

      <Button variant="outlined" onClick={useCurrentLocation} disabled={locating} sx={{ whiteSpace: 'nowrap' }}>
        {locating ? '測位中…' : '現在地から'}
      </Button>
    </Stack>
  )
}