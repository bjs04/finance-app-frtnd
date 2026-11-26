import { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Typography,
    IconButton,
    Divider,
    Alert
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

import apiClient from '../Services/apiClient';

import ExpandedImageViewer from './ExpandedImageViewer';
import TransactionActions from './TransactionActions';
import TransactionDetailsBody from './TransactionDetailsBody';

const TransactionDetailsModal = ({
    open,
    onClose,
    transaction,
    getStatusChip,
    permissions = [],
    onVerify,
    onRaiseAlert,
    onPay,
    onUpdate,
    onRaiseIssue
}) => {
    const [isImageExpanded, setIsImageExpanded] = useState(false);

    // Verifier States
    const [showAlertInput, setShowAlertInput] = useState(false);
    const [alertRemarks, setAlertRemarks] = useState("");

    const currentUserEmail = localStorage.getItem("userEmail");
    const currentUserRole = localStorage.getItem("userRole");
    const isOwner = transaction?.user?.email === currentUserEmail;
    const isAdmin = currentUserRole === "ADMIN" || currentUserRole === "MASTER_ADMIN";

    // Check if the transaction is in an editable state for normal users
    const isPendingOrAlert = transaction?.status === 'PENDING' || transaction?.status === 'ALERT_RAISED';

    // Owner can edit ONLY if it's Pending/Alert AND they have the UPLOAD_TX permission
    const ownerCanEdit = isOwner && isPendingOrAlert && permissions.includes('UPLOAD_TX');

    // Final condition: Show the button if they are an Admin OR a valid Owner, as long as the alert input isn't open
    const showEditButton = (isAdmin || ownerCanEdit) && !showAlertInput;



    // Fund Manager States
    const [paymentFile, setPaymentFile] = useState(null);

    // NEW: Uploader Edit States
    const [isEditing, setIsEditing] = useState(false);
    const [editAmount, setEditAmount] = useState("");
    const [editRemarks, setEditRemarks] = useState("");
    const [editRecordType, setEditRecordType] = useState("");
    const [editDescription, setEditDescription] = useState("");
    const [editFile, setEditFile] = useState(null);

    const [modalError, setModalError] = useState("");

    const [logs, setLogs] = useState([]);
    const [logsLoading, setLogsLoading] = useState(false);
    const [showIssueInput, setShowIssueInput] = useState(false);
    const [issueRemarks, setIssueRemarks] = useState("");

    const [isRaisingIssue, setIsRaisingIssue] = useState(false);
    const [isPaying, setIsPaying] = useState(false);

    useEffect(() => {
        if (!open) {
            setShowAlertInput(false);
            setAlertRemarks("");
            setPaymentFile(null);
            setIsEditing(false);
            setEditFile(null);
            setEditDescription("");
            setModalError("");
            setLogs([]);
            setShowIssueInput(false);
            setIssueRemarks("");
            setIsRaisingIssue(false);
            setIsPaying(false);
        } else if (transaction) {
            // When opening, populate the edit states with current transaction data
            setEditAmount(transaction.amount || "");
            setEditRemarks(transaction.remarks || "");
            setEditRecordType(transaction.recordType || "");
            setEditDescription(transaction.description || "");
            setIsEditing(false);
            setEditFile(null);

            const fetchLogs = async () => {
                setLogsLoading(true);
                try {
                    const response = await apiClient.get(`/transactions/${transaction.id}/logs`);
                    //console.log("Tx Logs: ", response.data);
                    setLogs(response.data);
                } catch (error) {
                    setModalError("Failed to fetch logs:" + (error.response?.data?.error || error.message));
                } finally {
                    setLogsLoading(false);
                }
            };
            fetchLogs();
        }
    }, [open, transaction]);

    if (!transaction) return null;

    const isPdf = transaction.imageUrl?.toLowerCase().endsWith('.pdf');

    const handleRaiseAlertSubmit = async () => {
        if (!alertRemarks.trim()) return;
        try {
            setModalError("");
            // Await the parent function
            await onRaiseAlert(transaction.id, alertRemarks);

            // Only close and clear IF it succeeds
            setShowAlertInput(false);
            setAlertRemarks("");
        } catch (error) {
            // If the backend rejects the alert, show it in the modal!
            setModalError(error.message || "Failed to raise alert.");
        }
    };

    // NEW: Handler for saving edits
    const handleSaveEdits = async () => {
        setModalError(""); // Clear previous errors
        try {
            await onUpdate(transaction.id, {
                amount: editAmount,
                remarks: editRemarks,
                recordType: editRecordType,
                description: editDescription,
                file: editFile
            });
        } catch (err) {
            setModalError(err.message); // Show the error INSIDE the modal
        }
    };

    const handleRaiseIssue = async () => {
        if (!issueRemarks.trim()) {
            setModalError("Please provide a reason for the issue.");
            return;
        }

        try {
            setModalError("");
            setIsRaisingIssue(true);
            await onRaiseIssue(transaction.id, issueRemarks);
        } catch (error) {
            setModalError(error.message || "Failed to raise issue.");
        } finally {
            setIsRaisingIssue(false); // Stop loading spinner (if it fails)
        }
    };

    const handlePaySubmit = async () => {
        try {
            setModalError("");
            setIsPaying(true); // 1. Start loading spinner

            await onPay(transaction.id, paymentFile);

        } catch (error) {
            setModalError(error.message || "Failed to mark as paid.");
        } finally {
            setIsPaying(false); // 2. Stop loading spinner
        }
    };

    const handleCancelEdits = () => {
        setEditAmount(transaction.amount || "");
        setEditRemarks(transaction.remarks || "");
        setEditRecordType(transaction.recordType || "");
        setEditDescription(transaction.description || "");
        setEditFile(null);
        setModalError("");
        setIsEditing(false);
    };

    return (
        <>
            <Dialog
                open={open}
                onClose={onClose}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                        m: 2,
                        overflow: 'hidden'
                    }
                }}
                slotProps={{
                    backdrop: {
                        sx: {
                            backgroundColor: 'rgba(15, 23, 42, 0.6)',
                            backdropFilter: 'blur(4px)'
                        }
                    }
                }}
            >
                <DialogTitle sx={{ m: 0, mb: 2, p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#ddeff5ff', borderBottom: '1px solid #e2e8f0' }}>
                    <Typography variant="h6" fontWeight="700" color="#0f172a">
                        Transaction Details
                    </Typography>
                    <IconButton onClick={onClose} sx={{ color: '#64748b', '&:hover': { backgroundColor: '#f1f5f9', color: '#0f172a' } }}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent sx={{ p: 3, pt: 3 }}>
                    {modalError && (
                        <Alert
                            severity="error"
                            onClose={() => setModalError("")}
                            sx={{
                                mb: 3,
                                borderRadius: 2,
                                fontWeight: 500,
                                border: '1px solid #fca5a5',
                                boxShadow: '0 2px 8px rgba(239, 68, 68, 0.12)',
                                '& .MuiAlert-message': {
                                    fontSize: '0.9rem',
                                    lineHeight: 1.5,
                                },
                            }}
                        >
                            {modalError}
                        </Alert>
                    )}
                    <TransactionDetailsBody
                        transaction={transaction}
                        isEditing={isEditing}
                        editAmount={editAmount}
                        setEditAmount={setEditAmount}
                        editRecordType={editRecordType}
                        setEditRecordType={setEditRecordType}
                        editDescription={editDescription}
                        setEditDescription={setEditDescription}
                        editRemarks={editRemarks}
                        setEditRemarks={setEditRemarks}
                        editFile={editFile}
                        setEditFile={setEditFile}
                        getStatusChip={getStatusChip}
                        logs={logs}
                        logsLoading={logsLoading}
                        setIsImageExpanded={setIsImageExpanded}
                        modalError={modalError}
                        setModalError={setModalError}
                    />
                </DialogContent>

                <Divider sx={{ borderColor: '#e2e8f0' }} />

                {/* --- CONDITIONAL ACTION BAR --- */}
                <DialogActions sx={{ p: 0, backgroundColor: '#f8fafc' }}>
                    <TransactionActions
                        isEditing={isEditing}
                        showAlertInput={showAlertInput}
                        showIssueInput={showIssueInput}
                        alertRemarks={alertRemarks}
                        setAlertRemarks={setAlertRemarks}
                        handleRaiseAlertSubmit={handleRaiseAlertSubmit}
                        handleSaveEdits={handleSaveEdits}
                        handleCancelEdits={handleCancelEdits}
                        issueRemarks={issueRemarks}
                        setIssueRemarks={setIssueRemarks}
                        handleRaiseIssue={handleRaiseIssue}
                        isRaisingIssue={isRaisingIssue}
                        setShowAlertInput={setShowAlertInput}
                        setShowIssueInput={setShowIssueInput}
                        setIsEditing={setIsEditing}
                        showEditButton={showEditButton}
                        transaction={transaction}
                        permissions={permissions}
                        onVerify={onVerify}
                        paymentFile={paymentFile}
                        setPaymentFile={setPaymentFile}
                        handlePaySubmit={handlePaySubmit}
                        isPaying={isPaying}
                        modalError={modalError}
                        setModalError={setModalError}
                        onClose={onClose}
                    />
                </DialogActions>
            </Dialog>

            {/* ENLARGED IMAGE MODAL REMAINS EXACTLY THE SAME */}
            <ExpandedImageViewer
                open={isImageExpanded}
                onClose={() => setIsImageExpanded(false)}
                imageUrl={transaction?.imageUrl}
            />
        </>
    );
};

export default TransactionDetailsModal;