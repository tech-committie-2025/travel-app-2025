import { SwipeableDrawer, Box, Divider, Typography } from '@mui/material'
import SearchPanel from './SearchPanel'

export default function SearchDrawer(props: {
  open: boolean
  onOpen: () => void
  onClose: () => void
  onSearched: () => void
}) {
  const { open, onOpen, onClose, onSearched } = props

  return (
    <SwipeableDrawer
      anchor="bottom"
      open={open}
      onOpen={onOpen}
      onClose={onClose}
      disableSwipeToOpen={false}
      ModalProps={{ keepMounted: true }}
      PaperProps={{
        sx: {
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          maxHeight: '85vh',
        },
      }}
    >
      {/* 取っ手 */}
      <Box sx={{ p: 1, display: 'flex', justifyContent: 'center' }}>
        <Box sx={{ width: 44, height: 5, borderRadius: 999, bgcolor: 'action.disabledBackground' }} />
      </Box>
      <Divider />

      <Box sx={{ p: 2 }}>
        {/* 検索ボタン押下で drawer を閉じるためにコールバックを渡す */}
        <SearchPanel onSearched={onSearched} />
      </Box>
    </SwipeableDrawer>
  )
}