import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Box,
  Chip,
  Tooltip,
  TablePagination
} from '@mui/material';
import ErrorOutlinedIcon from '@mui/icons-material/ErrorOutlined';

const TransactionTable = ({
  transactions,
  totalRows,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  onRowClick,
  getStatusChip
}) => {
  return (
    <>
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          borderRadius: 3,
          border: '1px solid #e2e8f0',
          overflow: 'hidden',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.02)'
        }}
      >
        <Table sx={{ minWidth: 650 }}>
          <TableHead sx={{ backgroundColor: '#1e293b' }}>
            <TableRow>
              <TableCell sx={{ color: '#ffffff', fontWeight: 600, py: 2 }}>TX ID</TableCell>
              <TableCell sx={{ color: '#ffffff', fontWeight: 600, py: 2 }}>DATE</TableCell>
              <TableCell sx={{ color: '#ffffff', fontWeight: 600, py: 2 }}>REIMBURSE(D) TO</TableCell>
              <TableCell sx={{ color: '#ffffff', fontWeight: 600, py: 2 }}>DESCRIPTION</TableCell>
              <TableCell align="center" sx={{ color: '#ffffff', fontWeight: 600, py: 2 }}>TYPE</TableCell>
              <TableCell align="right" sx={{ color: '#ffffff', fontWeight: 600, py: 2, whiteSpace: 'nowrap' }}>AMOUNT (₹)</TableCell>
              <TableCell align="center" sx={{ color: '#ffffff', fontWeight: 600, py: 2 }}>STATUS</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {transactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 8, color: '#64748b' }}>
                  <Typography variant="body1">No transactions found.</Typography>
                </TableCell>
              </TableRow>
            ) : (
              transactions.map((tx) => (
                <TableRow
                  key={tx.id}
                  hover
                  sx={{
                    cursor: 'pointer',
                    '&:last-child td, &:last-child th': { border: 0 },
                    transition: 'background-color 0.15s ease',
                    backgroundColor: tx.status === 'ALERT_RAISED' ? '#f8fec4ff' : 'inherit',
                    '&:hover': {
                      backgroundColor: tx.status === 'ALERT_RAISED' ? '#fef08a !important' : 'rgba(0, 0, 0, 0.04)'
                    }
                  }}
                  onClick={() => onRowClick(tx)}
                >
                  <TableCell sx={{ color: '#475569', fontWeight: 500 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {tx.status === 'ISSUE_RAISED' && (
                        <Tooltip title="Payment issue has been raised">
                          <ErrorOutlinedIcon sx={{ color: '#ef4444', fontSize: '1.2rem' }} />
                        </Tooltip>
                      )}
                      <span>{tx.getFormattedId || tx.id}</span>
                    </Box>
                  </TableCell>
                  <TableCell sx={{ color: '#475569', fontWeight: 500 }}>
                    {tx.transactionDate}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#0f172a' }}>
                    {tx.personName}
                  </TableCell>
                  <TableCell sx={{ color: '#334155', maxWidth: '300px' }}>
                    {tx.description}
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={tx.recordType}
                      size="small"
                      sx={{
                        fontWeight: 600,
                        minWidth: '40px',
                        backgroundColor: tx.recordType === 'NA' ? '#e5f1fcff' : (tx.recordType === 'D' ? '#b8ddf5ff' : '#c096edff'),
                        color: tx.recordType === 'NA' ? '#475569' : (tx.recordType === 'D' ? '#0369a1' : '#ffffffff'),
                        border: 'none'
                      }}
                    />
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: '#0f172a', fontSize: '0.95rem' }}>
                    ₹{Number(tx.amount).toLocaleString('en-IN')}
                  </TableCell>
                  <TableCell align="center">
                    {getStatusChip(tx.status)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={totalRows}
        page={page}
        onPageChange={onPageChange}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={onRowsPerPageChange}
        rowsPerPageOptions={[5, 10, 25]}
        sx={{ borderTop: '1px solid #e2e8f0' }}
      />
    </>
  );
};

export default TransactionTable;
