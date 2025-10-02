import { AppBar, Toolbar, Typography } from '@mui/material'
import ExploreIcon from '@mui/icons-material/Explore'
import { useEffect, useState } from 'react'
import axios from 'axios'

export default function Header() {
  const base = import.meta.env.VITE_API_BASE ?? 'http://localhost:3001'
  const [health, setHealth] = useState('checking...')

  useEffect(() => {
    axios.get(`${base}/health`).then(res => setHealth(JSON.stringify(res.data)))
  }, [base])

  return (
    <AppBar position="sticky" elevation={1}>
      <Toolbar>
        <ExploreIcon sx={{ mr: 1 }} />
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Travel Spark – プチ旅行アドバイザー（MVP）
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.8 }}>
          Health: {health}
        </Typography>
      </Toolbar>
    </AppBar>
  )
}