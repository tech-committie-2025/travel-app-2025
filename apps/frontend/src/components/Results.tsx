// apps/frontend/src/components/Results.tsx
import { useMemo, useState, useEffect } from 'react'
import { Box, Paper, Grid2, Typography, Skeleton, Card, CardContent, Stack, Pagination } from '@mui/material'
import { useSearchContext } from '../features/search' // ★barrel統一
import ResultCard from './ResultCard'
import { haversineKm } from '../lib/geo'

const PAGE_SIZE = 12

function ResultCardSkeleton() {
  return (
    <Card variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
          <Skeleton variant="rectangular" width={80} height={24} sx={{ borderRadius: 3 }} />
          <Skeleton variant="rectangular" width={100} height={24} sx={{ borderRadius: 3 }} />
        </Stack>
        <Skeleton variant="text" sx={{ fontSize: '1.5rem', mb: 0.5 }} width="80%" />
        <Skeleton variant="text" sx={{ fontSize: '0.875rem', mb: 1.5 }} width="90%" />
        <Skeleton variant="text" sx={{ fontSize: '0.75rem', mb: 1.5 }} width="70%" />
        <Box sx={{ height: 1, bgcolor: 'divider', my: 1.5 }} />
        <Stack direction="row" spacing={1}>
          <Skeleton variant="rectangular" width={70} height={32} sx={{ borderRadius: 4 }} />
          <Skeleton variant="rectangular" width={80} height={32} sx={{ borderRadius: 4 }} />
        </Stack>
      </CardContent>
    </Card>
  )
}

export default function Results() {
  const { results, selectedPlaceId, loading } = useSearchContext()
  const [page, setPage] = useState(1)

  // 検索結果が変わったらページをリセット
  useEffect(() => { setPage(1) }, [results])

  // 選択された候補地がある場合、それを先頭に、残りは近い順に並び替え
  const sortedResults = useMemo(() => {
    if (!selectedPlaceId || results.length === 0) return results

    const selected = results.find((r) => r.id === selectedPlaceId)
    if (!selected) return results

    const others = results.filter((r) => r.id !== selectedPlaceId)

    // 選択された場所からの距離で並び替え
    const sorted = others
      .map((r) => ({
        ...r,
        distance: haversineKm(selected.lat, selected.lng, r.lat, r.lng),
      }))
      .sort((a, b) => a.distance - b.distance)

    return [selected, ...sorted]
  }, [results, selectedPlaceId])

  const pageCount = Math.ceil(sortedResults.length / PAGE_SIZE)
  const pagedResults = sortedResults.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <Box sx={{ mt: 2 }}>
      {loading ? (
        <>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>
            検索中...
          </Typography>
          <Grid2 container spacing={2}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Grid2 size={{ xs: 12, sm: 6, md: 4 }} key={i}>
                <ResultCardSkeleton />
              </Grid2>
            ))}
          </Grid2>
        </>
      ) : sortedResults.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
          条件に合致する候補がありません。上の条件を調整して再検索してください。
        </Paper>
      ) : (
        <>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>
            候補地一覧（{sortedResults.length}件）
            {selectedPlaceId && (
              <Typography component="span" variant="caption" sx={{ ml: 1, color: 'primary.main' }}>
                ※ 選択中の候補地を中心に近い順で表示
              </Typography>
            )}
          </Typography>

          <Grid2 container spacing={2}>
            {pagedResults.map((r) => (
              <Grid2 size={{ xs: 12, sm: 6, md: 4 }} key={r.id}>
                <ResultCard r={r} />
              </Grid2>
            ))}
          </Grid2>

          {pageCount > 1 && (
            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
              <Pagination
                count={pageCount}
                page={page}
                onChange={(_, value) => { setPage(value); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                color="primary"
                showFirstButton
                showLastButton
              />
            </Box>
          )}
        </>
      )}
    </Box>
  )
}