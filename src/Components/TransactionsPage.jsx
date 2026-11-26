import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Container,
  CircularProgress,
  Box
} from '@mui/material';
import apiClient from '../Services/apiClient';
import AddTransactionModal from './AddTransactionModal';
import TransactionDetailsModal from './TransactionDetailsModal';
import LogoutModal from './LogoutModal';
import AppSnackbar from './AppSnackbar';
import TransactionTable from './TransactionTable';
import TransactionsPageHeader from './TransactionsPageHeader';
import { getStatusChip } from './StatusChip';

const TransactionsPage = () => {
  // 1. Added state to store the fetched ledger rows
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [permissions, setPermissions] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalRows, setTotalRows] = useState(0);

  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [openLogoutDialog, setOpenLogoutDialog] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const userRole = localStorage.getItem("userRole");
  const currrUserName = localStorage.getItem("userName");

  useEffect(() => {
    if (location.state?.justLoggedIn) {
      setSnackbar({ open: true, message: `Welcome, ${currrUserName}!`, severity: "success" });
      window.history.replaceState({}, document.title);
    }
  }, [location, currrUserName]);

  const handleLogout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      console.error("Backend logout failed, but forcing local logout anyway.", error);
    }

    localStorage.removeItem("userEmail");
    localStorage.removeItem("userName");
    localStorage.removeItem("userRole");
    localStorage.removeItem("google_id_token");

    navigate('/', { state: { successfullyLoggedOut: true } });
  };

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setPage(0);
    }, 500);

    // Cleanup function cancels the timer on every keystroke
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const fetchTransactions = async () => {
    try {
      const query = `/transactions?page=${page}&size=${rowsPerPage}&search=${encodeURIComponent(debouncedSearchTerm)}`;
      const response = await apiClient.get(query);
      //console.log("Transactions data:", response.data);

      setTransactions(response.data.content);
      setTotalRows(response.data.totalElements);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      if (error.response) {
        const status = error.response.status;
        console.log("Error response:", error.response.data);
        const backendMessage = typeof error.response.data === 'string'
          ? error.response.data
          : error.response.data?.message || "Unauthorized access. Please log in again.";
        if (status === 401 || status === 403) {
          setErrorMessage(backendMessage);
          // Optional: navigate('/');
        } else {
          setErrorMessage("Failed to load transactions.");
        }
      } else {
        setErrorMessage("Network error or server unreachable.");
      }
    }
  };

  const fetchUserProfile = async () => {
    try {
      const response = await apiClient.get('/users/me');
      setPermissions(response.data.permissions || []);
    } catch (error) {
      console.error("Error fetching user profile:", error);
    }
  };

  const handleVerify = async (id) => {
    try {
      // Calls the Spring Boot PUT route
      const response = await apiClient.put(`/transactions/${id}/verify`);
      showSnackbar(response.data?.message || "Verification successful!", "success");
      setIsDetailsModalOpen(false);
      setSelectedTransaction(null);
      fetchTransactions();
    } catch (error) {
      const backendErr = error.response?.data?.error || error.response?.data?.message || "Failed to verify transaction.";
      console.error("Error verifying transaction:", backendErr);
      showSnackbar(backendErr, "error");
    }
  };

  const handleRaiseAlert = async (id, remarks) => {
    try {
      // Calls the Spring Boot PUT route and sends the remarks in the body
      const response = await apiClient.put(`/transactions/${id}/alert`, { remarks });
      showSnackbar(response.data?.message || "Alert raised successfully!", "success");
      setIsDetailsModalOpen(false);
      setSelectedTransaction(null);
      fetchTransactions();
    } catch (error) {
      const backendErr = error.response?.data?.error || error.response?.data?.message || "Failed to raise alert.";
      throw new Error(backendErr);
    }
  };

  // --- FUND MANAGER WORKFLOW ---
  const handlePay = async (id, file) => {
    try {
      // 1. We must use FormData to send a file to the backend
      const formData = new FormData();
      formData.append("file", file);

      // 2. Post to the new endpoint. Axios automatically sets the multipart boundary headers when you pass FormData.
      const response = await apiClient.post(`/transactions/${id}/pay`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      showSnackbar(response.data?.message || "Tx marked as completed!", 'success');

      // 3. Close and refresh
      setIsDetailsModalOpen(false);
      setSelectedTransaction(null);
      fetchTransactions();
    } catch (error) {
      console.error("Error paying transaction:", error);
      throw new Error(error.response?.data?.err || "Failed to finalize payment. Please try again.");
    }
  };

  useEffect(() => {
    const loadAllData = async () => {
      setLoading(true);
      await Promise.all([fetchUserProfile(), fetchTransactions()]);
      setLoading(false);
    };

    loadAllData();
  }, [page, rowsPerPage, debouncedSearchTerm, navigate]);



  const handleUpdate = async (id, updatedData) => {
    try {
      const formData = new FormData();

      // Only append fields if they actually have a value
      if (updatedData.amount) formData.append("amount", updatedData.amount);
      if (updatedData.remarks) formData.append("remarks", updatedData.remarks);
      if (updatedData.recordType) formData.append("recordType", updatedData.recordType);
      if (updatedData.description) formData.append("description", updatedData.description);

      // If they selected a new file, append it
      if (updatedData.file) {
        formData.append("file", updatedData.file);
      }

      const response = await apiClient.put(`/transactions/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      showSnackbar(response.data?.message || "Tx Edited successfully!", "success");

      setIsDetailsModalOpen(false);
      setSelectedTransaction(null);
      fetchTransactions();
    } catch (error) {
      const errorMsg = error.response?.data?.error || error.response?.data?.message || "Failed to update transaction.";

      if (errorMsg.includes("already been verified or completed")) {
        setIsDetailsModalOpen(false);
        setSelectedTransaction(null);
        fetchTransactions();
        showSnackbar("Someone already verified this transaction while you were editing it!", "error");
      }
      else {
        // Keep the modal open and throw the error to the modal's internal alert box
        throw new Error(errorMsg);
      }
    }
  };

  const handleRaiseIssue = async (txId, remarks) => {
    try {
      // The parent DOES have access to apiClient, setSuccessMessage, and fetchTransactions!
      const response = await apiClient.post(`/transactions/${txId}/issue`, { remarks });
      showSnackbar(response.data?.message || "Issue raised successfully.", "success"); setIsDetailsModalOpen(false);
      setSelectedTransaction(null);
      fetchTransactions(); // Refresh the table
    } catch (error) {
      console.error("Error raising issue:", error);
      const backendErr = error.response?.data?.error || error.response?.data?.message || "Failed to raise issue.";
      throw new Error(backendErr);
    }
  };

  return (

    <Container maxWidth="lg" sx={{ py: 5 }}>

      <TransactionsPageHeader
        currrUserName={currrUserName}
        onLogoutClick={() => setOpenLogoutDialog(true)}
        permissions={permissions}
        onAddTransactionClick={() => setIsModalOpen(true)}
        searchTerm={searchTerm}
        onSearchChange={(e) => setSearchTerm(e.target.value)}
        userRole={userRole}
        onAdminPanelClick={() => navigate("/admin-panel")}
      />

      {/* Loading Spinner */}
      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
          <CircularProgress size={40} thickness={4} />
        </Box>
      ) : (
        <TransactionTable
          transactions={transactions}
          totalRows={totalRows}
          page={page}
          rowsPerPage={rowsPerPage}
          onPageChange={(event, newPage) => setPage(newPage)}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(parseInt(event.target.value, 10));
            setPage(0);
          }}
          onRowClick={(tx) => {
            setSelectedTransaction(tx);
            setIsDetailsModalOpen(true);
          }}
          getStatusChip={getStatusChip}
        />
      )}

      {/* Add Transaction Modal */}
      <AddTransactionModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={(msgFromModal) => {
          setIsModalOpen(false);
          fetchTransactions();
          showSnackbar(msgFromModal, "success")
        }}
        currentUserName={currrUserName}
      />
      {/* View Transaction Details Modal */}
      <TransactionDetailsModal
        open={isDetailsModalOpen}
        onClose={() => {
          setIsDetailsModalOpen(false);
          setSelectedTransaction(null);
        }}
        transaction={selectedTransaction}
        getStatusChip={getStatusChip}
        permissions={permissions}
        onVerify={handleVerify}
        onRaiseAlert={handleRaiseAlert}
        onPay={handlePay}
        onUpdate={handleUpdate}
        onRaiseIssue={handleRaiseIssue}
      />

      <AppSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      />

      {/* Logout Confirmation Modal */}
      <LogoutModal
        open={openLogoutDialog}
        onClose={() => setOpenLogoutDialog(false)}
        onConfirm={handleLogout}
      />
    </Container>
  );
};

export default TransactionsPage;