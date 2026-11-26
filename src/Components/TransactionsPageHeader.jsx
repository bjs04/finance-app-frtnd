import React from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';

const TransactionsPageHeader = ({
  currrUserName,
  onLogoutClick,
  permissions = [],
  onAddTransactionClick,
  searchTerm,
  onSearchChange,
  userRole,
  onAdminPanelClick
}) => {
  return (
    <>
      {/* 1. Greeting Header with Logout Button */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="body1" color="textSecondary">
          Logged in as: <strong style={{ color: '#1e293b' }}>{currrUserName}</strong>
        </Typography>
        <Button
          variant="outlined"
          color="error"
          onClick={onLogoutClick}
          sx={{
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: 2,
            px: 2,
            py: 0.75,
            fontSize: '1rem'
          }}
        >
          Logout
        </Button>
      </Box>

      {/* 2. Top Header Bar: Title centered, Toolbar on a new row below */}
      <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', mb: 4, gap: 3 }}>
        <Typography
          variant="h4"
          component="h1"
          fontWeight="700"
          sx={{
            color: '#0f172a',
            letterSpacing: '-0.5px',
            m: 0,
            textAlign: 'center',
            width: '100%'
          }}
        >
          Church Transactions Log
        </Typography>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: 2 }}>
          {/* LEFT: Add Transaction Button */}
          <Box sx={{ flex: 1, display: 'flex', justifyContent: 'flex-start' }}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              disabled={!permissions.includes('UPLOAD_TX')}
              onClick={onAddTransactionClick}
              sx={{
                whiteSpace: 'nowrap',
                px: 3,
                py: 1,
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 600,
                boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)',
                flexShrink: 0
              }}
            >
              Add Transaction
            </Button>
          </Box>

          {/* CENTER: Search Bar */}
          <Box sx={{ flex: 2, display: 'flex', justifyContent: 'center' }}>
            <TextField
              variant="outlined"
              size="small"
              placeholder="Search by ID, Name, or Description..."
              value={searchTerm}
              onChange={onSearchChange}
              sx={{
                width: '100%',
                maxWidth: '500px',
                bgcolor: '#ffffff',
                borderRadius: 1,
                boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: '#94a3b8' }} />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Box>

          {/* RIGHT: Admin Panel Button */}
          <Box sx={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>
            {userRole && (userRole.toLowerCase() === 'admin' || userRole.toLowerCase() === 'master_admin') && (
              <Button
                variant="outlined"
                color="secondary"
                onClick={onAdminPanelClick}
                sx={{
                  whiteSpace: 'nowrap',
                  px: 3,
                  py: 1,
                  borderRadius: 2,
                  textTransform: 'none',
                  fontWeight: 600,
                  flexShrink: 0
                }}
              >
                Admin Panel
              </Button>
            )}
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default TransactionsPageHeader;
