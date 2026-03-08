import { Box, Grid2, Typography, Paper, Button } from '@mui/material'
import StarIcon from '@mui/icons-material/Star'
import { useFavorites } from '../features/favorites/FavoritesContext'
import ResultCard from './ResultCard'

export default function FavoritesPanel() {
  const { favorites, clear } = useFavorites()

  if (favorites.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', color: 'text.secondary', mt: 2 }}>
        <StarIcon sx={{ fontSize: 48, mb: 1, opacity: 0.3 }} />
        <Typography>お気に入りはまだありません。</Typography>
        <Typography variant="body2">候補地カードの ★ ボタンで追加できます。</Typography>
      </Paper>
    )
  }

  return (
    <Box sx={{ mt: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="subtitle1">
          お気に入り（{favorites.length}件）
        </Typography>
        <Button size="small" color="inherit" onClick={clear} sx={{ color: 'text.secondary' }}>
          すべて削除
        </Button>
      </Box>
      <Grid2 container spacing={2}>
        {favorites.map(r => (
          <Grid2 size={{ xs: 12, sm: 6, md: 4 }} key={r.id}>
            <ResultCard r={r} />
          </Grid2>
        ))}
      </Grid2>
    </Box>
  )
}
