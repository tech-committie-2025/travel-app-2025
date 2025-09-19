// apps/frontend/src/App.tsx
import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import {
  AppBar, Toolbar, Typography, Container, Box, Card, CardContent, CardActions,
  TextField, Button, Chip, Stack, FormGroup, FormControlLabel, Checkbox, Paper, Divider
} from '@mui/material'
import Grid2 from '@mui/material/Grid2';
import InputAdornment from '@mui/material/InputAdornment';
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import PaymentsIcon from '@mui/icons-material/Payments'
import PlaceIcon from '@mui/icons-material/Place'
import ExploreIcon from '@mui/icons-material/Explore'

type Result = {
  id: string
  name: string
  category: 'LANDMARK' | 'MALL'
  city: string
  estMinutes: number
  priceYen: number
  nearestStation: { id: string; name: string; city?: string | null }
}

const CATS = ['LANDMARK', 'MALL'] as const
const CAT_LABEL: Record<Result['category'], string> = {
  LANDMARK: '観光地',
  MALL: '大型商業施設',
}

export default function App() {
  const base = import.meta.env.VITE_API_BASE ?? 'http://localhost:3001'
  const [health, setHealth] = useState('checking...')
  const [minutes, setMinutes] = useState<number | ''>('')
  const [yen, setYen] = useState<number | ''>('')
  const [catSel, setCatSel] = useState<Record<string, boolean>>({
    LANDMARK: true,
    MALL: true,
  })
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<Result[]>([])

  useEffect(() => {
    axios.get(`${base}/health`).then(res => setHealth(JSON.stringify(res.data)))
  }, [base])

  const selectedCats = useMemo(
    () => CATS.filter(c => catSel[c]),
    [catSel]
  )

  const search = async () => {
    setLoading(true)
    try {
      const params: any = {}
      if (minutes !== '') params.maxMinutes = minutes
      if (yen !== '') params.maxYen = yen
      if (selectedCats.length && selectedCats.length < CATS.length) {
        params.categories = selectedCats.join(',')
      }
      const r = await axios.get(`${base}/suggest`, { params })
      setResults(r.data.results ?? [])
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (n: number) => `¥${n.toLocaleString()}`

  const mapsUrl = (place: Result) =>
    // 駅 + 名称で検索リンク（シンプル＆馴染み優先）
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${place.name} ${place.nearestStation.name}`
    )}`

  return (
    <>
      <AppBar position="sticky" elevation={1}>
        <Toolbar>
          <ExploreIcon sx={{ mr: 1 }} />
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Travel Spark – プチ旅行アドバイザー（MVP）
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            Health: {health}
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 3 }}>
        {/* フィルタパネル */}
        <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>
            条件で探す
          </Typography>
          <Grid2 container spacing={2} alignItems="center">
            <Grid2 size={{xs: 12, sm: 6, md: 3}}>
              <TextField
                fullWidth
                label="時間(分・上限)"
                placeholder="例: 60"
                type="number"
                value={minutes}
                onChange={e => setMinutes(e.target.value === '' ? '' : Number(e.target.value))}
                InputProps={{ startAdornment: (
                  <InputAdornment position="start">
                    <AccessTimeIcon sx={{ opacity: 0.6 }} />
                  </InputAdornment>
                ) }}
              />
            </Grid2>
            <Grid2 size={{xs: 12, sm: 6, md: 3}}>
              <TextField
                fullWidth
                label="金額(円・上限)"
                placeholder="例: 1000"
                type="number"
                value={yen}
                onChange={e => setYen(e.target.value === '' ? '' : Number(e.target.value))}
                InputProps={{ startAdornment: (
                  <InputAdornment position="start">
                    <AccessTimeIcon sx={{ opacity: 0.6 }} />
                  </InputAdornment>
                ) }}
              />
            </Grid2>
            <Grid2 size={{xs: 12, sm: 4}}>
              <FormGroup row>
                {CATS.map(c => (
                  <FormControlLabel
                    key={c}
                    control={
                      <Checkbox
                        checked={catSel[c]}
                        onChange={() => setCatSel(s => ({ ...s, [c]: !s[c] }))}
                      />
                    }
                    label={CAT_LABEL[c]}
                  />
                ))}
              </FormGroup>
            </Grid2>
            <Grid2 size={{xs: 12, sm: 2}} textAlign={{ xs: 'left', md: 'right' }}>
              <Button
                variant="contained"
                size="large"
                onClick={search}
                disabled={loading}
              >
                {loading ? '検索中…' : '検索'}
              </Button>
            </Grid2>
          </Grid2>
        </Paper>

        {/* 結果エリア */}
        <Box>
          {results.length === 0 ? (
            <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
              条件に合致する候補がありません。上の条件を調整して再検索してください。
            </Paper>
          ) : (
            <Grid2 container spacing={2}>
              {results.map(r => (
                <Grid2 size={{xs: 12, sm: 6, md: 4}} key={r.id}>
                  <Card variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                        <Chip label={CAT_LABEL[r.category]} size="small" color="primary" variant="outlined" />
                        <Chip
                          icon={<PlaceIcon />}
                          label={r.nearestStation.name}
                          size="small"
                          variant="outlined"
                        />
                      </Stack>
                      <Typography variant="h6" sx={{ mb: 0.5 }}>
                        {r.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {r.city} / 所要 {r.estMinutes} 分 ・ 概算 {formatPrice(r.priceYen)}
                      </Typography>
                      <Divider sx={{ my: 1.5 }} />
                      <Stack direction="row" spacing={1}>
                        <Chip icon={<AccessTimeIcon />} label={`${r.estMinutes}分`} size="small" />
                        <Chip icon={<PaymentsIcon />} label={formatPrice(r.priceYen)} size="small" />
                      </Stack>
                    </CardContent>
                    <CardActions sx={{ p: 2, pt: 0 }}>
                      <Button
                        href={mapsUrl(r)}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="text"
                      >
                        Googleマップで開く
                      </Button>
                    </CardActions>
                  </Card>
                </Grid2>
              ))}
            </Grid2>
          )}
        </Box>
      </Container>
    </>
  )
}