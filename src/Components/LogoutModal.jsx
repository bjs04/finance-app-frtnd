import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography
} from '@mui/material';

const LogoutModal = ({ open, onClose, onConfirm }) => {
  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle sx={{ fontWeight: 'bold' }}>Confirm Logout</DialogTitle>
      <DialogContent>
        <Typography>
          Are you sure you want to log out?
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={() => {
            onClose();
            onConfirm();
          }}
          color="error"
          variant="contained"
          disableElevation
          sx={{ fontWeight: 'bold' }}
        >
          Logout
        </Button>
        <Button onClick={onClose} color="inherit" sx={{ fontWeight: 'bold' }}>
          Cancel
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default LogoutModal;
