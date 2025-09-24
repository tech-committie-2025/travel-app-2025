import { Paper, Typography, Grid2, Button, Stack, FormGroup, FormControlLabel, Checkbox, TextField, Chip, InputAdornment } from '@mui/material'
import SortIcon from '@mui/icons-material/Sort'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import PaymentsIcon from '@mui/icons-material/Payments'
import { useSearchContext } from '../features/search/SearchContext'
import StationInput from './station/StationInput'
import { CAT_LABEL } from '../features/search/types'

export default function SearchPanel() {
  const {
    minutes, setMinutes,
    yen, setYen,
    catSel, setCatSel,
    allCats, search, loading,
    sortKey, sortOrder, setSortKey, setSortOrder,
    MINUTE_PRESETS, YEN_PRESETS,
  } = useSearchContext()

  return (
    <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
      <Typography variant="subtitle1" sx={{ mb: 1 }}>
        条件で探す
      </Typography>
      <Grid2 container spacing={2} alignItems="flex-end">
        {/* 時間 */}
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <TextField
            fullWidth
            label="時間(分・上限)"
            type="number"
            value={minutes}
            onChange={e => setMinutes(e.target.value === '' ? '' : Number(e.target.value))}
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
            inputProps={{ min: 0, 'aria-label': '時間(分) 上限' }}
          />
          <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap' }}>
            {MINUTE_PRESETS.map(m => (
              <Chip key={m} label={`${m}分`} size="small"
                clickable onClick={() => setMinutes(m)}
                variant={minutes === m ? 'filled' : 'outlined'} />
            ))}
          </Stack>
        </Grid2>

        {/* 金額 */}
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <TextField
            fullWidth
            label="金額(円・上限)"
            type="number"
            value={yen}
            onChange={e => setYen(e.target.value === '' ? '' : Number(e.target.value))}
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
            inputProps={{ min: 0, 'aria-label': '金額(円) 上限' }}
          />
          <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap' }}>
            {YEN_PRESETS.map(v => (
              <Chip key={v} label={`¥${v.toLocaleString()}`} size="small"
                clickable onClick={() => setYen(v)}
                variant={yen === v ? 'filled' : 'outlined'} />
            ))}
          </Stack>
        </Grid2>

        {/* カテゴリ */}
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <FormGroup row>
            {allCats.map(c => (
              <FormControlLabel
                key={c}
                control={<Checkbox checked={!!catSel[c]} onChange={() => setCatSel(s => ({ ...s, [c]: !s[c] }))} />}
                label={CAT_LABEL[c]}
              />
            ))}
          </FormGroup>
        </Grid2>

        {/* 並び替え + 検索 */}
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <Stack direction="row" spacing={1} justifyContent="flex-end">
            <TextField
              select label="並び替え" size="small"
              value={`${sortKey}/${sortOrder}`}
              onChange={(e) => {
                const [k, o] = e.target.value.split('/') as ['price' | 'time', 'asc' | 'desc']
                setSortKey(k)
                setSortOrder(o)
              }}
              SelectProps={{ native: true }}
              sx={{ minWidth: 140 }}
            >
              <option value="price/asc">安い順</option>
              <option value="price/desc">高い順</option>
              <option value="time/asc">早い順</option>
              <option value="time/desc">遅い順</option>
            </TextField>
            <Button variant="contained" size="large" onClick={search} disabled={loading}>
              {loading ? '検索中…' : '検索'}
            </Button>
          </Stack>
        </Grid2>

        {/* 出発駅 */}
        <Grid2 size={{ xs: 12, md: 6 }}>
          <StationInput />
        </Grid2>
      </Grid2>
    </Paper>
  )
}