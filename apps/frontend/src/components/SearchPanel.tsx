// apps/frontend/src/components/SearchPanel.tsx
import {
  Paper,
  Typography,
  Button,
  Stack,
  FormGroup,
  FormControlLabel,
  Checkbox,
  TextField,
  Chip,
  InputAdornment,
  Box,
  useMediaQuery,
  CircularProgress,
} from '@mui/material'
import Grid2 from '@mui/material/Grid2'
import { useTheme } from '@mui/material/styles'
import SortIcon from '@mui/icons-material/Sort'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import PaymentsIcon from '@mui/icons-material/Payments'
import { useSearchContext } from '../features/search'
import StationInput from './station/StationInput'
import { CAT_LABEL } from '../features/search/types'

function ChipGrid<T extends number>(props: {
  items: readonly T[]
  selected: T | ''
  onSelect: (v: T | '') => void
  formatLabel: (v: T) => string
  columns: number
}) {
  const { items, selected, onSelect, formatLabel, columns } = props

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gap: 1,
        width: '100%',
      }}
    >
      {items.map((v) => {
        const active = selected === v
        return (
          <Chip
            key={v}
            label={formatLabel(v)}
            size="small"
            clickable
            onClick={() => onSelect(active ? '' : v)} // 2回押したら解除
            variant={active ? 'filled' : 'outlined'}
            color={active ? 'primary' : 'default'}
            sx={{ width: '100%', justifyContent: 'center' }}
          />
        )
      })}
    </Box>
  )
}

export default function SearchPanel({ onSearched }: { onSearched?: () => void }) {
  const {
    originStation,
    minutes,
    setMinutes,
    yen,
    setYen,
    catSel,
    setCatSel,
    allCats,
    search,
    loading,
    sortKey,
    sortOrder,
    setSortKey,
    setSortOrder,
    MINUTE_PRESETS,
    YEN_PRESETS,
  } = useSearchContext()

  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  // スマホ用：入力欄なし（チップのみ）
  const MINUTE_PRESETS_MOBILE = [15, 20, 30, 60, 120, 180] as const
  const YEN_PRESETS_MOBILE = [200, 300, 500, 1000, 2000, 5000] as const

  const doSearch = async () => {
    await search()
    onSearched?.()
  }

  return (
    <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 } }}>
      {/* ヘッダ */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={0.5}
        sx={{ mb: 1 }}
      >
        <Typography variant="subtitle1">条件で探す</Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          出発駅: {originStation ? `${originStation.name}${originStation.city ? `（${originStation.city}）` : ''}` : '未選択'}
        </Typography>
      </Stack>

      {/* ===== 1段目：出発駅 ===== */}
      <Grid2 container spacing={2}>
        <Grid2 size={{ xs: 12 }}>
          <StationInput />
        </Grid2>
      </Grid2>

      {/* ===== 2段目：条件（時間/金額/カテゴリ） ===== */}
      <Grid2 container spacing={2} sx={{ mt: 1 }} alignItems="flex-start">
        {/* 時間 */}
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            時間（分・上限）
          </Typography>

          {isMobile ? (
            <Box sx={{ mt: 1 }}>
              <ChipGrid
                items={MINUTE_PRESETS_MOBILE}
                selected={minutes}
                onSelect={setMinutes}
                formatLabel={(m) => `${m}分`}
                columns={4}
              />
            </Box>
          ) : (
            <>
              <TextField
                fullWidth
                size="small"
                label="時間"
                type="number"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="例: 60"
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <AccessTimeIcon sx={{ opacity: 0.6 }} />
                      </InputAdornment>
                    ),
                  },
                }}
                inputProps={{ min: 0 }}
                sx={{ mt: 0.5 }}
              />

              <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {MINUTE_PRESETS.map((m) => (
                  <Chip
                    key={m}
                    label={`${m}分`}
                    size="small"
                    clickable
                    onClick={() => setMinutes((prev) => (prev === m ? '' : m))}
                    variant={minutes === m ? 'filled' : 'outlined'}
                    color={minutes === m ? 'primary' : 'default'}
                  />
                ))}
              </Box>
            </>
          )}
        </Grid2>

        {/* 金額 */}
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            金額（円・上限）
          </Typography>

          {isMobile ? (
            <Box sx={{ mt: 1 }}>
              <ChipGrid
                items={YEN_PRESETS_MOBILE}
                selected={yen}
                onSelect={setYen}
                formatLabel={(v) => `¥${v.toLocaleString()}`}
                columns={3}
              />
            </Box>
          ) : (
            <>
              <TextField
                fullWidth
                size="small"
                label="金額"
                type="number"
                value={yen}
                onChange={(e) => setYen(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="例: 1000"
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <PaymentsIcon sx={{ opacity: 0.6 }} />
                      </InputAdornment>
                    ),
                  },
                }}
                inputProps={{ min: 0 }}
                sx={{ mt: 0.5 }}
              />

              <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {YEN_PRESETS.map((v) => (
                  <Chip
                    key={v}
                    label={`¥${v.toLocaleString()}`}
                    size="small"
                    clickable
                    onClick={() => setYen((prev) => (prev === v ? '' : v))}
                    variant={yen === v ? 'filled' : 'outlined'}
                    color={yen === v ? 'primary' : 'default'}
                  />
                ))}
              </Box>
            </>
          )}
        </Grid2>

        {/* カテゴリ */}
        <Grid2 size={{ xs: 12, md: 6 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            カテゴリ
          </Typography>

          <FormGroup
            row={!isMobile}
            sx={{
              mt: 0.5,
              display: isMobile ? 'grid' : 'flex',
              gridTemplateColumns: isMobile ? '1fr 1fr' : undefined,
              columnGap: isMobile ? 1 : undefined,
              flexWrap: 'wrap',
            }}
          >
            {allCats.map((c) => (
              <FormControlLabel
                key={c}
                sx={{ m: 0, mr: isMobile ? 0 : 1.5 }}
                control={
                  <Checkbox
                    checked={!!catSel[c]}
                    onChange={() => setCatSel((s) => ({ ...s, [c]: !s[c] }))}
                  />
                }
                label={CAT_LABEL[c]}
              />
            ))}
          </FormGroup>
        </Grid2>
      </Grid2>

      {/* ===== 3段目：実行（並び替え + 検索） ===== */}
      <Grid2 container spacing={2} sx={{ mt: 2 }} alignItems="flex-start">
        <Grid2 size={{ xs: 12 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            justifyContent="flex-start"
            alignItems="stretch"
            sx={{
              maxWidth: { sm: 520 }, 
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: { xs: 'auto', sm: 280 } }}>
              <SortIcon sx={{ opacity: 0.6 }} />
              <TextField
                select
                label="並び替え"
                size="small"
                value={`${sortKey}/${sortOrder}`}
                onChange={(e) => {
                  const [k, o] = e.target.value.split('/') as ['price' | 'time', 'asc' | 'desc']
                  setSortKey(k)
                  setSortOrder(o)
                }}
                SelectProps={{ native: true }}
                sx={{ flexGrow: 1, minWidth: 0 }}
              >
                <option value="price/asc">安い順</option>
                <option value="price/desc">高い順</option>
                <option value="time/asc">早い順</option>
                <option value="time/desc">遅い順</option>
              </TextField>
            </Stack>

            <Button
              variant="contained"
              size="large"
              onClick={doSearch}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : undefined}
              sx={{
                minHeight: 48,
                px: 4,
                whiteSpace: 'nowrap',
              }}
            >
              {loading ? '検索中…' : '検索'}
            </Button>
          </Stack>
        </Grid2>
      </Grid2>
    </Paper>
  )
}