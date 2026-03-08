import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { SearchProvider } from './features/search'
import './index.css'
import { createTheme, ThemeProvider, CssBaseline } from '@mui/material'
import { ErrorBoundary } from './components/common/ErrorBoundary'
import { FavoritesProvider } from './features/favorites/FavoritesContext'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1976d2' },
  },
  shape: { borderRadius: 12 },
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <SearchProvider>
        <FavoritesProvider>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <App />
          </ThemeProvider>
        </FavoritesProvider>
      </SearchProvider>
    </ErrorBoundary>
  </React.StrictMode>
)