import React from 'react';
import { Container, Box, Typography, Button, Paper } from '@mui/material';
import { useNavigate } from 'react-router-dom';

export default function AccessDeniedPage() {
  const navigate = useNavigate();

  return (
    <Container maxWidth="sm" sx={{ mt: 10 }}>
      <Paper 
        elevation={6} 
        sx={{ 
          p: 5, 
          textAlign: 'center', 
          borderRadius: 4,
          borderTop: '8px solid #d32f2f' // Red warning border
        }}
      >
        <Typography 
          variant="h1" 
          sx={{ 
            fontSize: '6rem', 
            fontWeight: 900, 
            color: '#d32f2f',
            mb: 0
          }}
        >
          403
        </Typography>
        
        <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 2, color: '#1e293b' }}>
          Access Denied
        </Typography>
        
        <Typography variant="body1" sx={{ color: '#64748b', mb: 4 }}>
          You do not have the required permissions to view this page. 
          If you believe this is an error, please contact your administrator.
        </Typography>
        
        <Button 
          variant="contained" 
          size="large" 
          onClick={() => navigate('/transactions')}
          sx={{ 
            fontWeight: 'bold', 
            textTransform: 'none',
            px: 4,
            py: 1.5,
            backgroundColor: '#1e293b'
          }}
        >
          Return to Dashboard
        </Button>
      </Paper>
    </Container>
  );
}