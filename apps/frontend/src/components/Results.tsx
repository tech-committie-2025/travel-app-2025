// apps/frontend/src/components/Results.tsx
import { Box, Paper, Grid2, Typography } from '@mui/material'
import { useSearchContext } from '../features/search' // ★barrel統一
import ResultCard from './ResultCard'

export default function Results() {
  const { results } = useSearchContext()

  return (
    <Box sx={{ mt: 2 }}>
      {results.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
          条件に合致する候補がありません。上の条件を調整して再検索してください。
        </Paper>
      ) : (
        <>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>
            候補地一覧（{results.length}件）
          </Typography>

          <Grid2 container spacing={2}>
            {results.map((r) => (
              <Grid2 size={{ xs: 12, sm: 6, md: 4 }} key={r.id}>
                <ResultCard r={r} />
              </Grid2>
            ))}
          </Grid2>
        </>
      )}
    </Box>
  )
}