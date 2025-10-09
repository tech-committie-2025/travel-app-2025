import { Container } from '@mui/material'
import { Header, SearchPanel, Results, MapPanel } from './components'
import { SearchProvider } from './features/search/SearchContext'

export default function App() {
  return (
    <SearchProvider>
      <Header />
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <SearchPanel />
        <MapPanel />
        <Results />
      </Container>
    </SearchProvider>
  )
}