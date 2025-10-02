import { Box, Paper, Grid2 } from '@mui/material'
import { useSearchContext } from '../features/search/SearchContext'
import ResultCard from './ResultCard'

export default function Results() {
  const { results } = useSearchContext() // 状態管理を外に出すなら Context 化も可

  return (
    <Box>
      {results.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
          条件に合致する候補がありません。上の条件を調整して再検索してください。
        </Paper>
      ) : (
        <Grid2 container spacing={2}>
          {results.map(r => (
            <Grid2 size={{ xs: 12, sm: 6, md: 4 }} key={r.id}>
              <ResultCard r={r} />
            </Grid2>
          ))}
        </Grid2>
      )}
    </Box>
  )
}