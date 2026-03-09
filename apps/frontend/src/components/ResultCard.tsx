import { Card, CardContent, CardActions, Typography, Chip, Divider, Stack, Button, IconButton, Tooltip } from '@mui/material'
import PlaceIcon from '@mui/icons-material/Place'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import PaymentsIcon from '@mui/icons-material/Payments'
import StarIcon from '@mui/icons-material/Star'
import StarBorderIcon from '@mui/icons-material/StarBorder'
import { Result, CAT_LABEL } from '../features/search/types'
import { formatPrice } from '../lib/format'
import { useSearchContext } from '../features/search'
import { useFavorites } from '../features/favorites/FavoritesContext'

export default function ResultCard({ r }: { r: Result }) {
  const { hoveredPlaceId, setHoveredPlaceId, selectedPlaceId, setSelectedPlaceId } = useSearchContext()
  const { toggle, isFavorite } = useFavorites()
  const favorited = isFavorite(r.id)

  const isHovered = hoveredPlaceId === r.id
  const isSelected = selectedPlaceId === r.id

  const mapsUrl = (place: Result) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${place.name} ${place.nearestStation.name}`
    )}`

  return (
    <Card
      variant="outlined"
      onMouseEnter={() => setHoveredPlaceId(r.id)}
      onMouseLeave={() => setHoveredPlaceId(null)}
      onClick={() => setSelectedPlaceId((prev: string | null) => prev === r.id ? null : r.id)}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
        transition: 'all 0.2s ease-in-out',
        ...(isHovered && {
          boxShadow: 3,
          transform: 'translateY(-4px)',
        }),
        ...(isSelected && {
          borderColor: 'primary.main',
          borderWidth: 2,
          boxShadow: 4,
        }),
      }}
    >
      <CardContent sx={{ flexGrow: 1 }}>
        <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
          <Chip label={CAT_LABEL[r.categoryInternal]} size="small" color="primary" variant="outlined" />
          <Chip icon={<PlaceIcon />} label={r.nearestStation.name} size="small" variant="outlined" />
        </Stack>
        <Typography variant="h6" sx={{ mb: 0.5 }}>
          {r.name}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {r.city || '所在地不明'} / 所要 {r.estMinutes} 分 ・ 概算 {formatPrice(r.priceYen)}
        </Typography>
        {r.path && r.path.length > 1 && (
          <Typography variant="caption" sx={{ display: 'block', mt: 0.5, color: 'primary.main' }}>
            経路: {r.path.join(' → ')}
          </Typography>
        )}
        <Divider sx={{ my: 1.5 }} />
        <Stack direction="row" spacing={1}>
          <Chip icon={<AccessTimeIcon />} label={`${r.estMinutes}分`} size="small" />
          <Chip icon={<PaymentsIcon />} label={formatPrice(r.priceYen)} size="small" />
        </Stack>
      </CardContent>
      <CardActions sx={{ p: 2, pt: 0, display: 'flex', justifyContent: 'space-between' }}>
        <Button
          href={mapsUrl(r)}
          target="_blank"
          rel="noopener noreferrer"
          variant="text"
          onClick={(e) => e.stopPropagation()}
        >
          Googleマップで開く
        </Button>
        <Tooltip title={favorited ? 'お気に入りから削除' : 'お気に入りに追加'}>
          <IconButton
            onClick={(e) => { e.stopPropagation(); toggle(r) }}
            color={favorited ? 'warning' : 'default'}
            size="small"
          >
            {favorited ? <StarIcon /> : <StarBorderIcon />}
          </IconButton>
        </Tooltip>
      </CardActions>
    </Card>
  )
}