import {
    Box,
    Typography,
    Chip,
    TextField,
    FormControl,
    Select,
    MenuItem,
    Button
} from '@mui/material';
import LaunchIcon from '@mui/icons-material/Launch';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import TransactionLogs from './TransactionLogs';

const TransactionDetailsBody = ({
    transaction,
    isEditing,
    editAmount,
    setEditAmount,
    editRecordType,
    setEditRecordType,
    editDescription,
    setEditDescription,
    editRemarks,
    setEditRemarks,
    editFile,
    setEditFile,
    getStatusChip,
    logs,
    logsLoading,
    setIsImageExpanded,
    modalError,
    setModalError
}) => {
    if (!transaction) return null;

    const isPdf = transaction.imageUrl?.toLowerCase().endsWith('.pdf');

    return (
        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                gap: 3
            }}
        >
            {/* --- CARD 1: Overview Summary Card (Left) --- */}
            <Box
                sx={{
                    bgcolor: '#f8fafc',
                    p: 2.5,
                    borderRadius: 2.5,
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2.5
                }}
            >
                {/* ID & DATE ROW */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                        <Typography variant="caption" style={{ fontWeight: '700', letterSpacing: '0.5px' }} color="#64748b" display="block" sx={{ mb: 0.5, textTransform: 'uppercase' }}>
                            TX ID
                        </Typography>
                        <Typography variant="body1" fontWeight="600" color="#0f172a">
                            {transaction.formattedId}
                        </Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="caption" style={{ fontWeight: '700', letterSpacing: '0.5px' }} color="#64748b" display="block" sx={{ mb: 0.5, textTransform: 'uppercase' }}>
                            DATE
                        </Typography>
                        <Typography variant="body1" fontWeight="600" color="#0f172a">
                            {transaction.transactionDate}
                        </Typography>
                    </Box>
                </Box>

                {/* AMOUNT & BILL TYPE ROW */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="caption" style={{ fontWeight: '700', letterSpacing: '0.5px' }} color="#64748b" display="block" sx={{ mb: 0.5, textTransform: 'uppercase' }}>
                            AMOUNT
                        </Typography>
                        {isEditing ? (
                            <TextField
                                size="small"
                                type="number"
                                fullWidth
                                value={editAmount}
                                onChange={(e) => setEditAmount(e.target.value)}
                            />
                        ) : (
                            <Typography variant="h5" fontWeight="800" color="#2563eb">
                                ₹{Number(transaction.amount).toLocaleString('en-IN')}
                            </Typography>
                        )}
                    </Box>

                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                        <Typography variant="caption" style={{ fontWeight: '700', letterSpacing: '0.5px' }} color="#64748b" display="block" sx={{ mb: 0.5, textTransform: 'uppercase' }}>
                            BILL TYPE
                        </Typography>
                        {isEditing && transaction.recordType !== 'NA' ? (
                            <FormControl size="small" sx={{ minWidth: 120 }}>
                                <Select
                                    value={editRecordType}
                                    onChange={(e) => setEditRecordType(e.target.value)}
                                >
                                    <MenuItem value="P">Physical</MenuItem>
                                    <MenuItem value="D">Digital</MenuItem>
                                </Select>
                            </FormControl>
                        ) : (
                            <Chip
                                label={
                                    transaction.recordType === 'D' ? "Digital" :
                                        transaction.recordType === 'P' ? "Physical" : "Not Available (NA)"
                                }
                                size="small"
                                sx={{
                                    fontWeight: 600,
                                    borderRadius: '6px',
                                    px: 1.5,
                                    backgroundColor: transaction.recordType === 'NA' ? '#f1f5f9' : (transaction.recordType === 'D' ? '#e0f2fe' : '#f3e8ff'),
                                    color: transaction.recordType === 'NA' ? '#475569' : (transaction.recordType === 'D' ? '#0369a1' : '#6b21a8'),
                                    border: 'none'
                                }}
                            />
                        )}
                    </Box>
                </Box>

                {/* STATUS ROW */}
                <Box>
                    <Typography variant="caption" style={{ fontWeight: '700', letterSpacing: '0.5px' }} color="#64748b" display="block" sx={{ mb: 0.5, textTransform: 'uppercase' }}>
                        STATUS
                    </Typography>
                    <Box sx={{ mt: 0.5 }}>
                        {getStatusChip(transaction.status)}
                    </Box>
                </Box>
            </Box>

            {/* --- CARD 2: Activity Logs Card (Right) --- */}
            <Box
                sx={{
                    bgcolor: '#ffffff',
                    p: 2.5,
                    borderRadius: 2.5,
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    flexDirection: 'column'
                }}
            >
                <TransactionLogs logs={logs} logsLoading={logsLoading} />
            </Box>

            {/* --- CARD 3: Detailed Information Panel (Full Width Bottom) --- */}
            <Box
                sx={{
                    gridColumn: '1 / -1',
                    bgcolor: '#f8fafc',
                    p: 2.5,
                    borderRadius: 2.5,
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2.5
                }}
            >
                {/* REIMBURSE(D) TO */}
                <Box>
                    <Typography variant="caption" style={{ fontWeight: '700', letterSpacing: '0.5px' }} color="#64748b" display="block" sx={{ mb: 0.5, textTransform: 'uppercase' }}>
                        REIMBURSE(D) TO
                    </Typography>
                    <Typography variant="body1" fontWeight="600" color="#0f172a">
                        {transaction.personName}
                    </Typography>
                </Box>

                {/* DESCRIPTION */}
                <Box>
                    <Typography variant="caption" style={{ fontWeight: '700', letterSpacing: '0.5px' }} color="#64748b" display="block" sx={{ mb: 0.5, textTransform: 'uppercase' }}>
                        DESCRIPTION
                    </Typography>
                    {isEditing ? (
                        <TextField
                            size="small"
                            fullWidth
                            multiline
                            rows={2}
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                        />
                    ) : (
                        <Typography variant="body2" color="#334155" sx={{ bgcolor: '#ffffff', p: 2, borderRadius: 2, border: '1px solid #e2e8f0', lineHeight: 1.6 }}>
                            {transaction.description}
                        </Typography>
                    )}
                </Box>

                {/* REMARKS (EDITABLE) */}
                {(transaction.remarks || isEditing) && (
                    <Box>
                        <Typography
                            variant="caption"
                            color={transaction.recordType === 'NA' ? "error.main" : "#64748b"}
                            style={{ fontWeight: '700', letterSpacing: '0.5px' }}
                            display="block"
                            sx={{ mb: 0.5, textTransform: 'uppercase' }}
                        >
                            {transaction.recordType === 'NA' ? "REMARKS (MANDATORY)" : "REMARKS"}
                        </Typography>
                        {isEditing ? (
                            <TextField
                                size="small"
                                fullWidth
                                multiline
                                rows={2}
                                value={editRemarks}
                                onChange={(e) => setEditRemarks(e.target.value)}
                            />
                        ) : (
                            <Typography
                                variant="body2"
                                color={transaction.recordType === 'NA' ? "error.dark" : "#334155"}
                                sx={{
                                    bgcolor: transaction.recordType === 'NA' ? '#fef2f2' : '#ffffff',
                                    p: 2,
                                    borderRadius: 2,
                                    border: transaction.recordType === 'NA' ? '1px solid #fca5a5' : '1px solid #e2e8f0',
                                    lineHeight: 1.6
                                }}
                            >
                                {transaction.remarks || "N/A"}
                            </Typography>
                        )}
                    </Box>
                )}

                {/* SUPPORTING DOCUMENT */}
                {transaction.recordType !== 'NA' && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                        <Typography variant="caption" style={{ fontWeight: '700', letterSpacing: '0.5px' }} color="#64748b" display="block" sx={{ mb: 1, textTransform: 'uppercase' }}>
                            SUPPORTING DOCUMENT
                        </Typography>

                        {transaction.imageUrl ? (
                            isPdf ? (
                                <Box sx={{ width: '100%', height: '350px', border: '1px solid #e2e8f0', borderRadius: 2, overflow: 'hidden', bgcolor: '#ffffff' }}>
                                    <iframe src={transaction.imageUrl} title="PDF Preview" width="100%" height="100%" style={{ border: 'none' }} />
                                </Box>
                            ) : (
                                <Box
                                    onClick={() => !isEditing && setIsImageExpanded(true)}
                                    sx={{
                                        position: 'relative', display: 'inline-block', cursor: isEditing ? 'default' : 'pointer',
                                        borderRadius: 2, overflow: 'hidden', border: '2px solid #e2e8f0',
                                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                                        '&:hover .zoom-overlay': { opacity: isEditing ? 0 : 1 }
                                    }}
                                >
                                    <Box component="img" src={transaction.imageUrl} alt="Bill Thumbnail" sx={{ height: 130, width: 130, objectFit: 'cover', display: 'block' }} />
                                    <Box className="zoom-overlay" sx={{
                                        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                                        backgroundColor: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center',
                                        justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s ease-in-out'
                                    }}>
                                        <ZoomInIcon sx={{ color: 'white', fontSize: 32 }} />
                                    </Box>
                                </Box>
                            )
                        ) : (
                            <Typography variant="body2" color="text.secondary" fontStyle="italic">
                                No document URL found.
                            </Typography>
                        )}

                        {/* FILE REPLACEMENT INPUT WHEN EDITING */}
                        {isEditing && (
                            <Box sx={{ mt: 2, p: 2, width: '100%', border: '1px dashed #1976d2', borderRadius: 1.5, textAlign: 'center', bgcolor: '#f0f7ff' }}>
                                <Typography variant="body2" sx={{ mb: 1, color: '#1976d2', fontWeight: 500 }}>Upload a new receipt to replace the current one (Optional)</Typography>
                                <Button variant="outlined" component="label" size="small">
                                    {editFile ? `Selected: ${editFile.name}` : "Select New File"}
                                    <input
                                        type="file"
                                        hidden
                                        accept="image/*,application/pdf"
                                        onChange={(e) => setEditFile(e.target.files[0])}
                                    />
                                </Button>
                            </Box>
                        )}
                    </Box>
                )}

                {/* PAYMENT PROOF DISPLAY */}
                {transaction.paymentProofUrl && (
                    <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Typography variant="caption" color="success.main" style={{ fontWeight: '700', letterSpacing: '0.5px' }} sx={{ textTransform: 'uppercase' }}>
                            PAYMENT PROOF
                        </Typography>
                        <Button
                            variant="outlined" color="success" size="small" href={transaction.paymentProofUrl} target="_blank"
                            startIcon={<LaunchIcon />} sx={{ textTransform: 'none', fontWeight: 'bold' }}
                        >
                            View Payment Receipt
                        </Button>
                    </Box>
                )}
            </Box>
        </Box>
    );
};

export default TransactionDetailsBody;
