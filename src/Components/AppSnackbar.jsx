import React from 'react';
import { Snackbar, Alert, Slide } from '@mui/material';

// Helper function to define the slide direction
function SlideTransition(props) {
  return <Slide {...props} direction="down" />;
}

const AppSnackbar = ({
  open,
  message,
  severity = 'success',
  onClose,
  autoHideDuration = 6000
}) => {
  const handleClose = (event, reason) => {
    if (reason === 'clickaway') return;
    if (onClose) onClose(event, reason);
  };

  return (
    <Snackbar
      open={open}
      autoHideDuration={autoHideDuration}
      onClose={handleClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      TransitionComponent={SlideTransition}
      transitionDuration={{ enter: 400, exit: 400 }}
    >
      <Alert
        onClose={handleClose}
        severity={severity}
        variant="filled"
        elevation={6}
        sx={{
          width: '100%',
          borderRadius: 2.5,
          fontWeight: 600,
          fontSize: '1rem',
          py: 1,
          px: 2,
          alignItems: 'center',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2)'
        }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
};

export default AppSnackbar;