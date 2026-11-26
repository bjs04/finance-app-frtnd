import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  IconButton,
  Divider,
  Stack,
  FormControlLabel,
  Switch,
  Radio,
  RadioGroup,
  FormControl,
  FormLabel,
  Typography,
  Box,
  CircularProgress
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import apiClient from '../Services/apiClient';

// We pass 'currentUserName' as a prop so it can autofill, but remain editable
const AddTransactionModal = ({ open, onClose, onSuccess, currentUserName = "" }) => {
  // Form State
  const [personName, setpersonName] = useState(currentUserName);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  
  // Conditional Logic State
  const [hasBill, setHasBill] = useState(true);
  const [billType, setBillType] = useState('D'); // 'D' (Digital) or 'P' (Physical)
  const [remarks, setRemarks] = useState('');
  const [file, setFile] = useState(null);
  
  const [loading, setLoading] = useState(false);

  // Reset form when modal opens/closes
  useEffect(() => {
    if (open) {
      setpersonName(currentUserName);
      setAmount('');
      setDescription('');
      setHasBill(true);
      setBillType('D');
      setRemarks('');
      setFile(null);
    }
  }, [open, currentUserName]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // 1. Custom Frontend Validation based on Business Rules
    if (!hasBill && !remarks.trim()) {
      alert("Remarks are strictly mandatory when a bill is not available.");
      return;
    }
    if (hasBill && !file) {
      alert("Please upload the bill document, or toggle 'Bill Available' off.");
      return;
    }

    try {
      setLoading(true);
      
      // 2. We MUST use FormData to send a file alongside text data
      const formData = new FormData();
      formData.append('personName', personName);
      formData.append('amount', amount);
      formData.append('description', description);
      formData.append('hasBill', hasBill);
      // If no bill, force type to 'NA'
      formData.append('billType', hasBill ? billType : 'NA'); 
      formData.append('remarks', remarks);
      
      if (hasBill && file) {
        formData.append('file', file);
      }

      // 3. Send to your Spring Boot Backend
      const response = await apiClient.post('/transactions/add', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      onSuccess(response.data.message || "Transaction added successfully"); // Close modal and refresh table
    } catch (error) {
      console.error("Failed to save transaction:", error);
      alert("Failed to save transaction. Please check the console for details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogTitle sx={{ m: 0, p: 2.5, fontWeight: 700, color: '#0f172a' }}>
        Add New Transaction
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{ position: 'absolute', right: 16, top: 16, color: '#64748b' }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Divider />
      
      <form onSubmit={handleSubmit}>
        <DialogContent sx={{ p: 3 }}>
          <Stack spacing={3}>
            
            {/* Reimbursement Name (Autofilled but editable) */}
            <TextField 
              label="Reimbursement For (Name)" 
              required 
              fullWidth 
              value={personName}
              onChange={(e) => setpersonName(e.target.value)}
              helperText="Edit if reimbursing someone else."
            />

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField 
                label="Amount (₹)" 
                type="number" 
                required 
                fullWidth 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </Stack>

            <TextField 
              label="Description" 
              multiline 
              rows={2} 
              fullWidth 
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <Divider />

            {/* Bill Toggle */}
            <FormControlLabel
              control={
                <Switch 
                  checked={hasBill} 
                  onChange={(e) => {
                    setHasBill(e.target.checked);
                    if (!e.target.checked) setFile(null); // Clear file if toggled off
                  }} 
                  color="primary"
                />
              }
              label={hasBill ? "Bill Available: Yes" : "Bill Available: No (NA)"}
            />

            {/* CONDITIONAL RENDERING: Shown only if they HAVE a bill */}
            {hasBill && (
              <Box sx={{ p: 2, bgcolor: '#f8fafc', borderRadius: 2, border: '1px dashed #cbd5e1' }}>
                <FormControl component="fieldset" sx={{ width: '100%', mb: 2 }}>
                  <FormLabel component="legend" sx={{ fontWeight: 'bold', mb: 1 }}>
                    Bill Type
                  </FormLabel>
                  <RadioGroup
                    row
                    value={billType}
                    onChange={(e) => setBillType(e.target.value)}
                  >
                    <FormControlLabel value="D" control={<Radio />} label="Digital (Softcopy)" />
                    <FormControlLabel value="P" control={<Radio />} label="Physical (Hardcopy)" />
                  </RadioGroup>
                </FormControl>

                <Button
                  component="label"
                  variant="outlined"
                  startIcon={<CloudUploadIcon />}
                  fullWidth
                  sx={{ py: 1.5, textTransform: 'none' }}
                >
                  {file ? file.name : "Upload Bill Document (Image/PDF)"}
                  <input
                    type="file"
                    hidden
                    accept="image/*,application/pdf"
                    onChange={handleFileChange}
                  />
                </Button>
              </Box>
            )}

            {/* Remarks Field (Required if NO bill) */}
            <TextField 
              label="Remarks" 
              multiline 
              rows={2} 
              fullWidth 
              required={!hasBill}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              helperText={!hasBill ? "Mandatory: Please state why the bill is not available." : "Optional additional notes."}
              error={!hasBill && remarks.trim() === ''}
            />

          </Stack>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ p: 2.5, px: 3 }}>
          <Button onClick={onClose} color="inherit" disabled={loading} sx={{ fontWeight: 'bold' }}>
            Cancel
          </Button>
          <Button 
            type="submit" 
            variant="contained" 
            color="primary" 
            disabled={loading} 
            sx={{ 
              fontWeight: 'bold' 
            }}
            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
              
              >
            {loading ? "Saving..." : "Save Transaction"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default AddTransactionModal;