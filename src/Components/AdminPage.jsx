import React, { useEffect, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Container,
  Alert,
  CircularProgress,
  Box,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Menu,
  MenuItem
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import apiClient from '../Services/apiClient';
import PermissionsModal from './PermissionsModal'; // IMPORT THE NEW MODAL

const AdminPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Approval Dialog State
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Permissions Dialog State
  const [openPermissionsDialog, setOpenPermissionsDialog] = useState(false);
  const [userToManage, setUserToManage] = useState(null);

  // Remove Access Menu & Dialog State
  const [anchorEl, setAnchorEl] = useState(null);
  const [menuUser, setMenuUser] = useState(null);
  const [openRemoveDialog, setOpenRemoveDialog] = useState(false);
  const [userToRemove, setUserToRemove] = useState(null);

  // Role Menu State
  const [roleAnchorEl, setRoleAnchorEl] = useState(null);
  const [roleMenuUser, setRoleMenuUser] = useState(null);
  const [openDemoteDialog, setOpenDemoteDialog] = useState(false);
  const [userToDemote, setUserToDemote] = useState(null);

  const currentLoggedInUserEmail = localStorage.getItem("userEmail");
  const currentLoggedInUserRole = localStorage.getItem("userRole");

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/admin/users');
      setUsers(response.data);
    } catch (error) {
      console.error("Error fetching users:", error);
      if (error.response) {
        const status = error.response.status;
        const backendMessage = typeof error.response.data === 'string'
          ? error.response.data
          : error.response.data?.message || "Failed to fetch users.";
        if (status === 401 || status === 403) {
          setErrorMessage(backendMessage);
        } else {
          setErrorMessage("Failed to load users.");
        }
      } else {
        setErrorMessage("Network error or server unreachable.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleApproveUser = async (userId) => {
    try {
      const response = await apiClient.post(`/admin/users/${userId}/approve`);
      fetchUsers();
      setSuccessMessage(response.data?.message)
    } catch (error) {
      console.error("Error approving user:", error);
      setErrorMessage("Failed to approve user. Please try again.");
    } finally {
      setOpenDialog(false);
      setSelectedUser(null);
    }
  };

  const removeApproval = async (userId) => {
    try {
      const response = await apiClient.put(`/admin/users/${userId}/revoke-approval`);
      fetchUsers();
      setSuccessMessage(response.data?.message)
    } catch (error) {
      console.error("Error revoking approval:", error);
      setErrorMessage("Failed to revoke approval.");
    } finally {
      setOpenRemoveDialog(false);
      setUserToRemove(null);
    }
  };

  const handlePromotion = async (userId) => {
    try {
      const response = await apiClient.put(`/admin/users/${userId}/promote-to-admin`);
      fetchUsers();
      setSuccessMessage(response.data?.message || "User successfully promoted to Admin.");
    } catch (error) {
      console.error("Error promoting user:", error);
      setErrorMessage("Failed to promote user to admin.");
    } finally {
      setRoleAnchorEl(null);
      setRoleMenuUser(null);
    }
  };

  const handleDemotion = async (userId) => {
    try {
      const response = await apiClient.put(`/admin/users/${userId}/demote-from-admin`);
      fetchUsers();
      setSuccessMessage(response.data?.message || "User successfully demoted from admin.");
    } catch (error) {
      console.error("Error demoting user:", error);
      setErrorMessage("Failed to demote user from admin.");
    } finally {
      setOpenDemoteDialog(false);
      setUserToDemote(null);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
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
          Admin User Management
        </Typography>
      </Box>

      {errorMessage && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setErrorMessage("")}>
          {errorMessage}
        </Alert>
      )}

      {successMessage && (
        <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setSuccessMessage("")}>
          {successMessage}
        </Alert>
      )}

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
          <CircularProgress size={40} thickness={4} />
        </Box>
      ) : (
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
                <TableCell sx={{ color: '#ffffff', fontWeight: 600, py: 2 }}>ID</TableCell>
                <TableCell align="center" sx={{ color: '#ffffff', fontWeight: 600, py: 2 }}>APPROVED</TableCell>
                <TableCell sx={{ color: '#ffffff', fontWeight: 600, py: 2 }}>EMAIL</TableCell>
                <TableCell sx={{ color: '#ffffff', fontWeight: 600, py: 2 }}>NAME</TableCell>
                <TableCell align="center" sx={{ color: '#ffffff', fontWeight: 600, py: 2 }}>ROLE</TableCell>
                <TableCell align="center" sx={{ color: '#ffffff', fontWeight: 600, py: 2 }}>ACTIONS</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 8, color: '#64748b' }}>
                    <Typography variant="body1">No users found.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => (
                  <TableRow
                    key={user.id || user.email}
                    hover
                    sx={{ '&:last-child td, &:last-child th': { border: 0 }, transition: 'background-color 0.15s ease' }}
                  >
                    <TableCell sx={{ color: '#475569', fontWeight: 500 }}>
                      {user.id || '-'}
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Chip
                          label={user.approved ? 'Yes' : 'No'}
                          size="small"
                          color={user.approved ? 'success' : 'default'}
                          variant={user.approved ? 'filled' : 'outlined'}
                          sx={{ fontWeight: 'bold', minWidth: '50px' }}
                        />
                        {Boolean(user.approved) ? (
                          <IconButton
                            size="small"
                            onClick={(event) => {
                              setAnchorEl(event.currentTarget);
                              setMenuUser(user);
                            }}
                            sx={{ ml: 0.5 }}
                          >
                            <MoreVertIcon fontSize="small" />
                          </IconButton>
                        ) : (
                          <Box sx={{ width: 30, ml: 0.5 }} />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell sx={{ color: '#334155' }}>
                      {user.email || '-'}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#0f172a' }}>
                      {user.name}
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Chip
                          label={user.role || 'USER'}
                          size="small"
                          color={user.role === 'ADMIN' || user.role === 'MASTER_ADMIN' ? 'error' : 'primary'}
                          variant="filled"
                          sx={{ fontWeight: 'bold', minWidth: '60px' }}
                        />
                        {currentLoggedInUserRole === 'MASTER_ADMIN' && (
                          user.email !== currentLoggedInUserEmail ? (
                            <IconButton
                              size="small"
                              onClick={(event) => {
                                setRoleAnchorEl(event.currentTarget);
                                setRoleMenuUser(user);
                              }}
                              sx={{ ml: 0.5 }}
                            >
                              <MoreVertIcon fontSize="small" />
                            </IconButton>
                          ) : (
                            <Box sx={{ width: 30, ml: 0.5 }} />
                          )
                        )}
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      {!user.approved && (
                        <Button
                          variant="contained"
                          color="success"
                          size="small"
                          onClick={() => {
                            setSelectedUser(user);
                            setOpenDialog(true);
                          }}
                          sx={{ fontWeight: 'bold', textTransform: 'none' }}
                        >
                          Approve
                        </Button>
                      )}

                      {/* THIS IS THE NEW MANAGE BUTTON FOR APPROVED USERS */}
                      {user.approved === 1 && (
                        <Button
                          variant="outlined"
                          size="small"
                          disabled={(user.email === currentLoggedInUserEmail || user.role === 'MASTER_ADMIN' || user.role === 'ADMIN')}
                          onClick={() => {
                            setUserToManage(user);
                            setOpenPermissionsDialog(true);
                          }}
                          sx={{ fontWeight: 'bold', textTransform: 'none', color: '#64748b', borderColor: '#cbd5e1' }}
                        >
                          Manage
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* EXISTING APPROVAL DIALOG */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Confirm Approval</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to approve <strong>{selectedUser?.name}</strong>?
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
            This will grant them the default UPLOAD_TX permission and allow them to start uploading transactions.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenDialog(false)} color="inherit" sx={{ fontWeight: 'bold' }}>
            Cancel
          </Button>
          <Button
            onClick={() => handleApproveUser(selectedUser.id)}
            color="success"
            variant="contained"
            disableElevation
            sx={{ fontWeight: 'bold' }}
          >
            Yes, Approve
          </Button>
        </DialogActions>
      </Dialog>

      {/* NEW PERMISSIONS MODAL RENDERED ONCE HERE */}
      <PermissionsModal
        open={openPermissionsDialog}
        onClose={() => setOpenPermissionsDialog(false)}
        user={userToManage}
        onPermissionsUpdated={() => {
          setSuccessMessage(`Permissions successfully updated for ${userToManage?.name}`);
          fetchUsers(); // Refresh the table to get latest permissions
        }}
        onError={(msg) => setErrorMessage(msg)}
      />

      {/* REMOVE ACCESS MENU */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => {
          setAnchorEl(null);
          setMenuUser(null);
        }}
        slotProps={{ paper: { sx: { borderRadius: 2, minWidth: 140 } } }}
      >
        <MenuItem
          dense
          disabled={menuUser?.role === 'ADMIN' || menuUser?.role === 'MASTER_ADMIN'}
          onClick={() => {
            setUserToRemove(menuUser);
            setOpenRemoveDialog(true);
            setAnchorEl(null);
            setMenuUser(null);
          }}
          sx={{
            fontSize: '0.8125rem',
            py: 0.75,
            px: 2,
            color: menuUser?.role === 'ADMIN' || menuUser?.role === 'MASTER_ADMIN' ? 'text.disabled' : 'error.main'
          }}
        >
          Remove access
        </MenuItem>
      </Menu>

      {/* ROLE MENU FOR MASTER ADMIN */}
      <Menu
        anchorEl={roleAnchorEl}
        open={Boolean(roleAnchorEl)}
        onClose={() => {
          setRoleAnchorEl(null);
          setRoleMenuUser(null);
        }}
        slotProps={{ paper: { sx: { borderRadius: 2, minWidth: 180 } } }}
      >
        <MenuItem
          dense
          disabled={roleMenuUser?.role === 'ADMIN' || roleMenuUser?.role === 'MASTER_ADMIN'}
          onClick={() => {
            handlePromotion(roleMenuUser?.id);
          }}
          sx={{
            fontSize: '0.8125rem',
            py: 0.75,
            px: 2
          }}
        >
          Promote to admin
        </MenuItem>
        <MenuItem
          dense
          disabled={roleMenuUser?.role !== 'ADMIN'}
          onClick={() => {
            setUserToDemote(roleMenuUser);
            setOpenDemoteDialog(true);
            setRoleAnchorEl(null);
            setRoleMenuUser(null);
          }}
          sx={{
            fontSize: '0.8125rem',
            py: 0.75,
            px: 2,
            color: roleMenuUser?.role === 'ADMIN' ? 'error.main' : 'text.disabled'
          }}
        >
          Demote to normal user
        </MenuItem>
      </Menu>

      {/* REMOVE ACCESS CONFIRMATION DIALOG */}
      <Dialog
        open={openRemoveDialog}
        onClose={() => {
          setOpenRemoveDialog(false);
          setUserToRemove(null);
        }}
      >
        <DialogTitle sx={{ fontWeight: 'bold' }}>Confirm Removal of Access</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to remove access for user <strong>{userToRemove?.name}</strong> (ID: {userToRemove?.id})?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => {
              setOpenRemoveDialog(false);
              setUserToRemove(null);
            }}
            color="inherit"
            sx={{ fontWeight: 'bold' }}
          >
            Cancel
          </Button>
          <Button
            onClick={() => removeApproval(userToRemove?.id)}
            color="error"
            variant="contained"
            disableElevation
            sx={{ fontWeight: 'bold' }}
          >
            Remove Access
          </Button>
        </DialogActions>
      </Dialog>

      {/* DEMOTE FROM ADMIN CONFIRMATION DIALOG */}
      <Dialog
        open={openDemoteDialog}
        onClose={() => {
          setOpenDemoteDialog(false);
          setUserToDemote(null);
        }}
      >
        <DialogTitle sx={{ fontWeight: 'bold' }}>Confirm Demotion</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to demote user <strong>{userToDemote?.name}</strong> (ID: {userToDemote?.id}) to a normal user?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => {
              setOpenDemoteDialog(false);
              setUserToDemote(null);
            }}
            color="inherit"
            sx={{ fontWeight: 'bold' }}
          >
            Cancel
          </Button>
          <Button
            onClick={() => handleDemotion(userToDemote?.id)}
            color="error"
            variant="contained"
            disableElevation
            sx={{ fontWeight: 'bold' }}
          >
            Yes, Demote
          </Button>
        </DialogActions>
      </Dialog>

    </Container>
  );
};

export default AdminPage;