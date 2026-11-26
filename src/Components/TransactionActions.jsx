import { Box, Button, TextField, CircularProgress } from '@mui/material';

const TransactionActions = ({
    isEditing,
    showAlertInput,
    showIssueInput,
    alertRemarks,
    setAlertRemarks,
    handleRaiseAlertSubmit,
    handleSaveEdits,
    handleCancelEdits,
    issueRemarks,
    setIssueRemarks,
    handleRaiseIssue,
    isRaisingIssue,
    setShowAlertInput,
    setShowIssueInput,
    setIsEditing,
    showEditButton,
    transaction,
    permissions = [],
    onVerify,
    paymentFile,
    setPaymentFile,
    handlePaySubmit,
    isPaying,
    modalError,
    setModalError,
    onClose
}) => {
    return (
        <Box sx={{ p: 2.5, backgroundColor: '#e7f3f7ff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <Box sx={{ display: 'flex', gap: 1, flexGrow: 1 }}>

                {/* MODE 1: EDITING */}
                {isEditing && (
                    <>
                        <Button variant="contained" color="primary" onClick={handleSaveEdits} sx={{ fontWeight: 600, textTransform: 'none' }}>
                            Save
                        </Button>
                        <Button variant="text" color="inherit" onClick={handleCancelEdits} sx={{ fontWeight: 600, textTransform: 'none' }}>
                            Cancel
                        </Button>
                    </>
                )}

                {/* MODE 2: RAISING ALERT */}
                {showAlertInput && (
                    <Box sx={{ display: 'flex', gap: 1, width: '100%', alignItems: 'center' }}>
                        <TextField
                            size="small" fullWidth placeholder="Reason for alert..."
                            value={alertRemarks} onChange={(e) => setAlertRemarks(e.target.value)} autoFocus
                        />
                        <Button variant="contained" color="error" onClick={handleRaiseAlertSubmit} disabled={!alertRemarks.trim()} sx={{ fontWeight: 600, textTransform: 'none' }}>
                            Submit
                        </Button>
                        <Button color="inherit" onClick={() => { setShowAlertInput(false); setAlertRemarks(""); }} sx={{ fontWeight: 600, textTransform: 'none' }}>
                            Cancel
                        </Button>
                    </Box>
                )}

                {/* MODE 3: RAISING ISSUE */}
                {showIssueInput && (
                    <Box sx={{ display: 'flex', gap: 1, width: '100%', alignItems: 'center' }}>
                        <TextField
                            size="small" fullWidth placeholder="Describe the issue..."
                            value={issueRemarks} onChange={(e) => setIssueRemarks(e.target.value)} autoFocus
                            error={!!modalError} helperText={modalError}
                        />
                        <Button
                            variant="contained" color="warning" onClick={handleRaiseIssue}
                            disabled={!issueRemarks.trim() || isRaisingIssue}
                            startIcon={isRaisingIssue ? <CircularProgress size={20} color="inherit" /> : null}
                        >
                            {isRaisingIssue ? "Submitting..." : "Submit"}
                        </Button>
                        <Button
                            color="inherit"
                            onClick={() => {
                                setShowIssueInput(false);
                                setModalError("");
                                setIssueRemarks("");
                            }}
                        >
                            Cancel
                        </Button>
                    </Box>
                )}

                {/* MODE 4: DEFAULT VIEW */}
                {!isEditing && !showAlertInput && !showIssueInput && (
                    <>
                        {showEditButton && (
                            <Button variant="outlined" color="primary" onClick={() => setIsEditing(true)} sx={{ fontWeight: 600, textTransform: 'none', px: 2 }}>
                                Edit
                            </Button>
                        )}

                        {/* VERIFIER CONTROLS */}
                        {(transaction.status === 'PENDING' || transaction.status === 'ALERT_RAISED') && permissions.includes('VERIFY_TX') && (
                            <>
                                <Button
                                    variant="contained" color="success" onClick={() => onVerify(transaction.id)} disableElevation
                                    sx={{ fontWeight: 600, textTransform: 'none', borderRadius: 2, px: 3 }}
                                >
                                    Approve
                                </Button>
                                <Button
                                    variant="outlined" color="error" onClick={() => setShowAlertInput(true)}
                                    sx={{ fontWeight: 600, textTransform: 'none', borderRadius: 2, px: 3 }}
                                >
                                    Raise Alert
                                </Button>
                            </>
                        )}

                        {/* FUND MANAGER CONTROLS */}
                        {(transaction.status === 'VERIFIED' || transaction.status === 'ISSUE_RAISED') && permissions.includes('FUND_MANAGER') && (
                            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', width: '100%' }}>
                                <Button
                                    variant="outlined" component="label" color={paymentFile ? "success" : "primary"}
                                    sx={{ textTransform: 'none', fontWeight: 'bold' }}
                                >
                                    {transaction.status === 'VERIFIED' ? (paymentFile ? `File: ${paymentFile.name}` : "Select Proof of Payment") : (paymentFile ? `File: ${paymentFile.name}` : "Re-upload Proof of Payment")}
                                    <input type="file" hidden accept="image/*,application/pdf" onChange={(e) => setPaymentFile(e.target.files[0])} />
                                </Button>
                                <Button
                                    variant="contained" color="primary" onClick={handlePaySubmit}
                                    disabled={!paymentFile || isPaying}
                                    startIcon={isPaying ? <CircularProgress size={20} color="inherit" /> : null}
                                    sx={{ fontWeight: 'bold', textTransform: 'none' }}
                                >
                                    {isPaying ? "Processing..." : "Mark as Paid"}
                                </Button>
                            </Box>
                        )}

                        {/* COMPLETED CONTROLS */}
                        {transaction?.status === 'COMPLETED' && (
                            <Button variant="outlined" color="warning" onClick={() => setShowIssueInput(true)}>
                                Raise Issue
                            </Button>
                        )}
                    </>
                )}
            </Box>

            {/* Standard Close button */}
            {/* {!showAlertInput && !isEditing && !showIssueInput && (
                <Button onClick={onClose} sx={{ fontWeight: 600, color: '#475569', textTransform: 'none', borderRadius: 2, px: 3, '&:hover': { backgroundColor: '#e2e8f0' } }}>
                    Close
                </Button>
            )} */}
        </Box>
    );
};

export default TransactionActions;