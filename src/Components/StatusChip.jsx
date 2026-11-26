import React from 'react';
import { Chip } from '@mui/material';

const StatusChip = ({ status }) => {
  switch (status) {
    case 'COMPLETED':
      return (
        <Chip label="Transaction Complete" color="success" size="small" sx={{ fontWeight: 600, borderRadius: '6px' }} />
      );
    case 'VERIFIED':
      return (
        <Chip label="Ready for Payment" color="info" size="small" sx={{ fontWeight: 600, borderRadius: '6px' }} />
      );
    case 'ALERT_RAISED':
      return (
        <Chip label="Alert Raised" color="error" size="small" sx={{ fontWeight: 600, borderRadius: '6px' }} />
      );
    case 'ISSUE_RAISED':
      return (
        <Chip label="Payment Issue Raised" color="error" variant="outlined" size="small" sx={{ fontWeight: 600, borderRadius: '6px', borderWidth: 1.5 }} />
      );
    case 'PENDING':
    default:
      return (
        <Chip label="Pending Verification" color="warning" size="small" variant="outlined" sx={{ fontWeight: 600, borderRadius: '6px', borderWidth: 1.5 }} />
      );
  }
};

export function getStatusChip(status) {
  return <StatusChip status={status} />;
}

export default StatusChip;
