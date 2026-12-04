import React, { useState } from 'react';
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogContentText,
  DialogTitle, Menu, MenuItem,
} from '@mui/material';
import { deleteMyData } from '../api/me';

export default function PrivacyMenu({ buttonSx }) {
  const [anchor, setAnchor] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  function closeConfirmation() {
    if (!pending) setConfirming(false);
  }

  async function confirmDeletion() {
    setPending(true);
    setFailed(false);
    try {
      await deleteMyData();
    } catch {
      setFailed(true);
      setPending(false);
    }
  }

  return (
    <>
      <Box component="button" type="button" aria-haspopup="menu" aria-expanded={Boolean(anchor)}
        onClick={event => setAnchor(event.currentTarget)} sx={buttonSx}>
        설정
      </Box>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        <MenuItem onClick={() => { setAnchor(null); setFailed(false); setConfirming(true); }}>
          내 데이터 삭제
        </MenuItem>
      </Menu>
      <Dialog open={confirming} onClose={closeConfirmation} aria-labelledby="delete-data-title"
        aria-describedby="delete-data-description">
        <DialogTitle id="delete-data-title">내 데이터를 삭제할까요?</DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-data-description">
            이 기기의 사용자 ID에 연결된 문장, 되새기기, 누브, 엽서, 단단이 이용 기록을 삭제해요.
            다른 사람들에게 표시되던 내 문장도 내려가고, 이 기기에 저장된 단단이 데이터가 지워져요.
            삭제한 데이터는 복구할 수 없어요.
          </DialogContentText>
          {failed && <Alert severity="error">삭제를 확인하지 못했어요. 연결을 확인하고 다시 시도해 주세요.</Alert>}
        </DialogContent>
        <DialogActions>
          <Button autoFocus onClick={closeConfirmation} disabled={pending}>취소</Button>
          <Button color="error" onClick={confirmDeletion} disabled={pending}>
            {pending ? '삭제 중…' : '삭제하기'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
