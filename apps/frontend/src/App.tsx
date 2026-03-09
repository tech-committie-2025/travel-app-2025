// apps/frontend/src/App.tsx
import { useState } from 'react'
import { AppBar, Toolbar, Typography, Container, Box, Fab, Tabs, Tab, Badge } from '@mui/material'
import TuneIcon from '@mui/icons-material/Tune'
import SearchDrawer from './components/SearchDrawer'
import MapPanel from './components/map/MapPanel'
import SearchPanel from './components/SearchPanel'
import Results from './components/Results'
import FavoritesPanel from './components/FavoritesPanel'
import { useFavorites } from './features/favorites/FavoritesContext'

export default function App() {
  const [searchOpen, setSearchOpen] = useState(false)
  const [tab, setTab] = useState(0)
  const { favorites } = useFavorites()

  return (
    <Box sx={{ width: '100%', overflowX: 'hidden' }}>
      <AppBar position="sticky" elevation={1}>
        <Container maxWidth="lg" sx={{ px: { xs: 1.5, sm: 2 } }}>
          <Toolbar disableGutters>
            <Typography variant="h6" noWrap>
              Travel Spark
            </Typography>
          </Toolbar>
        </Container>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: { xs: 1.5, sm: 3 }, px: { xs: 1.5, sm: 2 } }}>
        {/* PCだけ検索パネルを出す */}
        <Box sx={{ display: { xs: 'none', md: 'block' }, mb: 2 }}>
          <SearchPanel />
        </Box>

        <Box sx={{ position: 'relative', minWidth: 0 }}>
          <MapPanel />
        </Box>

        {/* ★PCだけ：地図の下に候補地一覧（カード） */}
        <Box sx={{ display: { xs: 'none', md: 'block' } }}>
          <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider', mt: 2 }}>
            <Tab label="検索結果" />
            <Tab label={
              <Badge badgeContent={favorites.length} color="warning" max={99}>
                お気に入り
              </Badge>
            } />
          </Tabs>
          {tab === 0 ? <Results /> : <FavoritesPanel />}
        </Box>

        {/* スマホだけFABで検索を開く */}
        <Fab
          color="primary"
          aria-label="条件で探す"
          onClick={() => setSearchOpen(true)}
          sx={{
            position: 'fixed',
            right: 16,
            bottom: 16,
            zIndex: 1300,
            display: {
              xs: searchOpen ? 'none' : 'inline-flex',
              md: 'none',
            },
          }}
        >
          <TuneIcon />
        </Fab>
      </Container>

      <SearchDrawer
        open={searchOpen}
        onOpen={() => setSearchOpen(true)}
        onClose={() => setSearchOpen(false)}
        onSearched={() => setSearchOpen(false)}
      />
    </Box>
  )
}