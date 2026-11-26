import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    FormGroup,
    FormControlLabel,
    Checkbox,
    Typography,
    Box,
    Divider
} from '@mui/material';
import apiClient from '../Services/apiClient';

const PermissionsModal = ({ open, onClose, user, onPermissionsUpdated, onError }) => {
    // State to track which checkboxes are ticked
    const [permissions, setPermissions] = useState({
        UPLOAD_TX: false,
        VERIFY_TX: false,
        FUND_MANAGER: false,
        VIEW_ALL_TX: false
    });
    const [isSaving, setIsSaving] = useState(false);

    // Whenever the modal opens with a new user, pre-fill the checkboxes.
    // (This assumes your backend includes a 'permissions' array in the user object. 
    // If it doesn't yet, it will just default to unchecked).
    useEffect(() => {
        if (user && user.permissions) {
            setPermissions({
                UPLOAD_TX: user.permissions.includes('UPLOAD_TX'),
                VERIFY_TX: user.permissions.includes('VERIFY_TX'),
                FUND_MANAGER: user.permissions.includes('FUND_MANAGER'),
                VIEW_ALL_TX: user.permissions.includes('VIEW_ALL_TX')
            });
        } else {
            // Default reset if no permissions exist
            setPermissions({ UPLOAD_TX: false, VERIFY_TX: false, FUND_MANAGER: false, VIEW_ALL_TX: false });
        }
    }, [user, open]);

    const handleCheckboxChange = (event) => {
        setPermissions({
            ...permissions,
            [event.target.name]: event.target.checked
        });
    };

    const handleSave = async () => {
        setIsSaving(true);
        // Filter the state object to only get an array of the TRUE keys
        // Result: ["UPLOAD_TX", "FUND_MANAGER"]
        const selectedPermissionsArray = Object.keys(permissions).filter(key => permissions[key]);

        try {
            await apiClient.put(`/admin/users/${user.id}/permissions`, selectedPermissionsArray);
            onPermissionsUpdated(); // Tell the parent table to refresh or show success
            onClose(); // Close the modal
        } catch (error) {
            console.error("Error saving permissions:", error);
            onError("Failed to update permissions. Check console.");
        } finally {
            setIsSaving(false);
        }
    };

    if (!user) return null;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
            <DialogTitle sx={{ fontWeight: 'bold', color: '#0f172a' }}>
                Manage Permissions
            </DialogTitle>

            <Divider />

            <DialogContent>
                <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                    Manage access levels for <strong>{user.name}</strong> ({user.email}).
                </Typography>

                <Box sx={{ bgcolor: '#f8fafc', p: 2, borderRadius: 2, border: '1px solid #e2e8f0' }}>
                    <FormGroup>
                        <FormControlLabel
                            control={<Checkbox checked={permissions.UPLOAD_TX} onChange={handleCheckboxChange} name="UPLOAD_TX" />}
                            label={<Typography sx={{ fontWeight: 500 }}>Upload Transactions (UPLOAD_TX)</Typography>}
                        />
                        <FormControlLabel
                            control={<Checkbox checked={permissions.VERIFY_TX} onChange={handleCheckboxChange} name="VERIFY_TX" />}
                            label={<Typography sx={{ fontWeight: 500 }}>Verify Transactions (VERIFY_TX)</Typography>}
                        />
                        <FormControlLabel
                            control={<Checkbox checked={permissions.FUND_MANAGER} onChange={handleCheckboxChange} name="FUND_MANAGER" />}
                            label={<Typography sx={{ fontWeight: 500 }}>Fund Manager (FUND_MANAGER)</Typography>}
                        />
                        <FormControlLabel
                            control={<Checkbox checked={permissions.VIEW_ALL_TX} onChange={handleCheckboxChange} name="VIEW_ALL_TX" />}
                            label={<Typography sx={{ fontWeight: 500 }}>View ALL Tx (VIEW_ALL_TX)</Typography>}
                        />
                    </FormGroup>
                </Box>
            </DialogContent>

            <Divider />

            <DialogActions sx={{ p: 2 }}>
                <Button onClick={onClose} color="inherit" sx={{ fontWeight: 'bold' }}>
                    Cancel
                </Button>
                <Button
                    onClick={handleSave}
                    color="primary"
                    variant="contained"
                    disableElevation
                    disabled={isSaving}
                    sx={{ fontWeight: 'bold' }}
                >
                    {isSaving ? "Saving..." : "Save Permissions"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default PermissionsModal;