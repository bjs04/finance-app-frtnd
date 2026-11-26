import { Dialog, Box, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

const ExpandedImageViewer = ({ open, onClose, imageUrl }) => {
    return (
        <Dialog 
            open={open} 
            onClose={onClose} 
            maxWidth="lg" 
            PaperProps={{ sx: { backgroundColor: 'transparent', boxShadow: 'none' } }}
        >
            <Box sx={{ position: 'relative' }}>
                <IconButton 
                    onClick={onClose} 
                    sx={{ 
                        position: 'absolute', 
                        right: 8, 
                        top: 8, 
                        backgroundColor: 'rgba(0,0,0,0.5)', 
                        color: 'white', 
                        '&:hover': { backgroundColor: 'rgba(0,0,0,0.8)' } 
                    }}
                >
                    <CloseIcon />
                </IconButton>
                <Box 
                    component="img" 
                    src={imageUrl} 
                    alt="Enlarged Bill" 
                    sx={{ maxWidth: '100%', maxHeight: '90vh', objectFit: 'contain', borderRadius: 2, display: 'block' }} 
                />
            </Box>
        </Dialog>
    );
};

export default ExpandedImageViewer;