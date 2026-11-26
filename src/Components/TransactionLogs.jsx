import { Box, Typography, CircularProgress } from '@mui/material';

const TransactionLogs = ({ logs = [], logsLoading }) => {
    return (
        <Box>
            <Typography variant="caption" style={{ fontWeight: '700', letterSpacing: '0.5px' }} color="#64748b" display="block" sx={{ mb: 0.5, textTransform: 'uppercase' }}>
                LOGS
            </Typography>

            {logsLoading ? (
                <Typography variant="body2" color="text.secondary">Loading logs...</Typography>
            ) : !logs || logs.length === 0 ? (
                <Typography variant="body2" color="text.secondary">No logs available yet...</Typography>
            ) : (
                <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                    maxHeight: '150px',
                    overflowY: 'auto',
                    pr: 1,
                    '&::-webkit-scrollbar': { width: '6px' },
                    '&::-webkit-scrollbar-track': { background: 'transparent' },
                    '&::-webkit-scrollbar-thumb': { background: '#cbd5e1', borderRadius: '4px' },
                    '&::-webkit-scrollbar-thumb:hover': { background: '#94a3b8' }
                }}>
                    {logs.map((log) => (
                        <Box key={log.id} sx={{ p: 2, bgcolor: '#ffffff', borderRadius: 2, border: '1px solid #e2e8f0', borderLeft: '4px solid #3b82f6', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}>
                            <Box sx={{ mb: 1, display: 'flex', flexDirection: 'column' }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: '700', color: '#1e293b' }}>
                                    {log.actionType}
                                </Typography>
                                <Typography variant="caption" color="#64748b" sx={{ fontWeight: 500, mt: 0.25 }}>
                                    {new Date(log.timestamp).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                                </Typography>
                            </Box>
                            <Typography variant="body2" sx={{ fontWeight: '600', color: '#334155', mb: 0.5 }}>
                                By: {log.actionByName}
                            </Typography>
                            <Typography variant="body2" color="#475569" sx={{ fontStyle: 'italic' }}>
                                {log.details}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            )}
        </Box>
    );
};

export default TransactionLogs;