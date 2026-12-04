import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Button,
    TextField,
    Alert,
    CircularProgress,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Chip,
    Stack,
    Tooltip,
    InputAdornment,
    TablePagination,
    TableFooter,
    Breadcrumbs,
    Link,
    Avatar,
    Grid,
    Snackbar,
    Divider,
} from '@mui/material';
import {
    Add as AddIcon,
    Close as CloseIcon,
    Search as SearchIcon,
    Home as HomeIcon,
    NavigateNext as NavigateNextIcon,
    FirstPage as FirstPageIcon,
    KeyboardArrowLeft,
    KeyboardArrowRight,
    LastPage as LastPageIcon,
    LocalShipping as ShippingIcon,
    Phone as PhoneIcon,
    Email as EmailIcon,
    CloudUpload as CloudUploadIcon,
    Description as DocumentIcon,
    CheckCircle as CheckCircleIcon,
    Cancel as CancelIcon,
    OpenInNew as OpenInNewIcon,
} from '@mui/icons-material';
import { IconEye, IconPencil, IconTrash } from '@tabler/icons-react';
import { useTheme } from '@mui/material/styles';
import axios from 'axios';
import StyledIconButton from 'src/components/shared/StyledIconButton';

// components
import PageContainer from 'src/components/container/PageContainer';
import { URLS, imageUrl } from 'src/Url';

/**
 * Custom Pagination Actions Component
 */
function TablePaginationActions(props) {
    const theme = useTheme();
    const { count, page, rowsPerPage, onPageChange } = props;

    const handleFirstPageButtonClick = (event) => {
        onPageChange(event, 0);
    };

    const handleBackButtonClick = (event) => {
        onPageChange(event, page - 1);
    };

    const handleNextButtonClick = (event) => {
        onPageChange(event, page + 1);
    };

    const handleLastPageButtonClick = (event) => {
        onPageChange(event, Math.max(0, Math.ceil(count / rowsPerPage) - 1));
    };

    return (
        <Box sx={{ flexShrink: 0, ml: 2.5 }}>
            <IconButton
                onClick={handleFirstPageButtonClick}
                disabled={page === 0}
                aria-label="first page"
            >
                {theme.direction === 'rtl' ? <LastPageIcon /> : <FirstPageIcon />}
            </IconButton>
            <IconButton
                onClick={handleBackButtonClick}
                disabled={page === 0}
                aria-label="previous page"
            >
                {theme.direction === 'rtl' ? <KeyboardArrowRight /> : <KeyboardArrowLeft />}
            </IconButton>
            <IconButton
                onClick={handleNextButtonClick}
                disabled={page >= Math.ceil(count / rowsPerPage) - 1}
                aria-label="next page"
            >
                {theme.direction === 'rtl' ? <KeyboardArrowLeft /> : <KeyboardArrowRight />}
            </IconButton>
            <IconButton
                onClick={handleLastPageButtonClick}
                disabled={page >= Math.ceil(count / rowsPerPage) - 1}
                aria-label="last page"
            >
                {theme.direction === 'rtl' ? <FirstPageIcon /> : <LastPageIcon />}
            </IconButton>
        </Box>
    );
}

/**
 * Helper to construct full URL for images/files
 */
export const getFullFileUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    const cleanBase = imageUrl ? (imageUrl.endsWith('/') ? imageUrl.slice(0, -1) : imageUrl) : '';
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${cleanBase}${cleanPath}`;
};

/**
 * Document upload field component for forms
 */
const FileUploadField = ({
    label,
    fileKey,
    currentFile,
    previewUrl,
    existingPath,
    onFileSelect,
    onFileClear,
    accept = 'image/*,application/pdf',
}) => {
    const inputRef = useRef(null);

    const isImage = (url) => {
        if (!url) return false;
        return /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(url) || url.startsWith('data:image/');
    };

    const effectivePreview = previewUrl || (existingPath ? getFullFileUrl(existingPath) : null);
    const hasValue = Boolean(currentFile || existingPath);

    return (
        <Paper
            variant="outlined"
            sx={{
                p: 1.5,
                borderRadius: 2,
                borderColor: hasValue ? 'primary.light' : 'divider',
                bgcolor: hasValue ? 'action.hover' : 'background.paper',
                transition: 'all 0.2s',
            }}
        >
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="subtitle2" fontWeight={600} color="text.primary">
                    {label}
                </Typography>
                {hasValue ? (
                    <Chip
                        icon={<CheckCircleIcon sx={{ fontSize: '14px !important' }} />}
                        label={currentFile ? 'Selected' : 'Uploaded'}
                        size="small"
                        color="success"
                        variant="outlined"
                        sx={{ height: 20, fontSize: '0.65rem' }}
                    />
                ) : (
                    <Chip
                        label="Optional"
                        size="small"
                        color="default"
                        variant="outlined"
                        sx={{ height: 20, fontSize: '0.65rem' }}
                    />
                )}
            </Box>

            <input
                ref={inputRef}
                type="file"
                accept={accept}
                style={{ display: 'none' }}
                onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                        onFileSelect(fileKey, e.target.files[0]);
                    }
                }}
            />

            {effectivePreview && isImage(effectivePreview) ? (
                <Box sx={{ position: 'relative', width: '100%', height: 100, mb: 1, borderRadius: 1, overflow: 'hidden', bgcolor: 'grey.100' }}>
                    <img
                        src={effectivePreview}
                        alt={label}
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                </Box>
            ) : effectivePreview ? (
                <Box
                    display="flex"
                    alignItems="center"
                    gap={1}
                    p={1}
                    mb={1}
                    sx={{ bgcolor: 'grey.100', borderRadius: 1 }}
                >
                    <DocumentIcon color="primary" />
                    <Typography variant="caption" noWrap sx={{ maxWidth: 160 }}>
                        {currentFile ? currentFile.name : (existingPath.split('/').pop() || 'Document file')}
                    </Typography>
                </Box>
            ) : null}

            <Stack direction="row" spacing={1}>
                <Button
                    size="small"
                    variant="outlined"
                    startIcon={<CloudUploadIcon />}
                    onClick={() => inputRef.current && inputRef.current.click()}
                    sx={{ textTransform: 'none', fontSize: '0.75rem', flexGrow: 1 }}
                >
                    {hasValue ? 'Change' : 'Upload'}
                </Button>
                {hasValue && (
                    <Button
                        size="small"
                        color="error"
                        onClick={() => {
                            if (inputRef.current) inputRef.current.value = '';
                            onFileClear(fileKey);
                        }}
                        sx={{ textTransform: 'none', fontSize: '0.75rem', minWidth: 'auto', px: 1 }}
                    >
                        Remove
                    </Button>
                )}
            </Stack>
        </Paper>
    );
};

const INITIAL_FORM_STATE = {
    name: '',
    email: '',
    phone: '',
    profilePic: null,
    aadhaarCard: null,
    panCard: null,
    drivingLicense: null,
    vehicleRc: null,
};

const DOCUMENT_FIELDS = [
    { key: 'profilePic', label: 'Profile Photo' },
    { key: 'aadhaarCard', label: 'Aadhaar Card' },
    { key: 'panCard', label: 'PAN Card' },
    { key: 'drivingLicense', label: 'Driving License' },
    { key: 'vehicleRc', label: 'Vehicle RC' },
];

/**
 * DeliveryAgents Component
 */
const DeliveryAgents = () => {
    const navigate = useNavigate();

    // Data state
    const [agents, setAgents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    // Pagination state
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // Dialogs state
    const [openFormDialog, setOpenFormDialog] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editingAgentId, setEditingAgentId] = useState(null);
    const [formData, setFormData] = useState(INITIAL_FORM_STATE);
    const [existingDocs, setExistingDocs] = useState({});
    const [previews, setPreviews] = useState({});
    const [validationErrors, setValidationErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [dialogError, setDialogError] = useState('');

    // View Details state
    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [selectedAgent, setSelectedAgent] = useState(null);

    // Document Preview Modal state
    const [previewModalOpen, setPreviewModalOpen] = useState(false);
    const [previewDocUrl, setPreviewDocUrl] = useState('');
    const [previewDocTitle, setPreviewDocTitle] = useState('');

    // Snackbar state
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    /**
     * Auth token getter
     */
    const getAuthToken = () => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/auth/login', { replace: true });
            return null;
        }
        return token;
    };

    /**
     * Fetch all delivery agents
     */
    const fetchDeliveryAgents = async () => {
        const token = getAuthToken();
        if (!token) return;

        setLoading(true);
        setError('');

        try {
            const response = await axios.post(
                URLS.GetAllDeliveryAgents,
                {},
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    timeout: 10000,
                }
            );

            if (response.data?.success) {
                setAgents(response.data.data || []);
            } else {
                setError(response.data?.message || 'Failed to fetch delivery agents');
            }
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError(err.response?.data?.message || 'Failed to load delivery agents');
            }
            console.error('Fetch delivery agents error:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDeliveryAgents();
    }, []);

    // Filter agents by search query
    const filteredAgents = agents.filter((agent) => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (
            (agent.name && agent.name.toLowerCase().includes(q)) ||
            (agent.email && agent.email.toLowerCase().includes(q)) ||
            (agent.phone && agent.phone.includes(q)) ||
            (agent._id && agent._id.toLowerCase().includes(q))
        );
    });

    /**
     * Open Add Agent Dialog
     */
    const handleOpenAddDialog = () => {
        setIsEditMode(false);
        setEditingAgentId(null);
        setFormData(INITIAL_FORM_STATE);
        setExistingDocs({});
        setPreviews({});
        setValidationErrors({});
        setDialogError('');
        setOpenFormDialog(true);
    };

    /**
     * Open Edit Agent Dialog
     */
    const handleOpenEditDialog = (agent) => {
        setIsEditMode(true);
        setEditingAgentId(agent._id);
        setFormData({
            name: agent.name || '',
            email: agent.email || '',
            phone: agent.phone || '',
            profilePic: null,
            aadhaarCard: null,
            panCard: null,
            drivingLicense: null,
            vehicleRc: null,
        });
        setExistingDocs({
            profilePic: agent.profilePic || '',
            aadhaarCard: agent.aadhaarCard || '',
            panCard: agent.panCard || '',
            drivingLicense: agent.drivingLicense || '',
            vehicleRc: agent.vehicleRc || '',
        });
        setPreviews({});
        setValidationErrors({});
        setDialogError('');
        setOpenFormDialog(true);
    };

    /**
     * Open View Details Dialog
     */
    const handleOpenViewDialog = (agent) => {
        setSelectedAgent(agent);
        setViewDialogOpen(true);
    };

    /**
     * Open Preview Document Modal
     */
    const handleOpenDocPreview = (url, title) => {
        setPreviewDocUrl(getFullFileUrl(url));
        setPreviewDocTitle(title);
        setPreviewModalOpen(true);
    };

    /**
     * Handle File Selection for Form
     */
    const handleFileSelect = (fieldKey, file) => {
        setFormData((prev) => ({ ...prev, [fieldKey]: file }));

        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviews((prev) => ({ ...prev, [fieldKey]: reader.result }));
            };
            reader.readAsDataURL(file);
        } else {
            setPreviews((prev) => ({ ...prev, [fieldKey]: null }));
        }

        if (validationErrors[fieldKey]) {
            setValidationErrors((prev) => ({ ...prev, [fieldKey]: '' }));
        }
    };

    /**
     * Handle File Clear
     */
    const handleFileClear = (fieldKey) => {
        setFormData((prev) => ({ ...prev, [fieldKey]: null }));
        setPreviews((prev) => ({ ...prev, [fieldKey]: null }));
        setExistingDocs((prev) => ({ ...prev, [fieldKey]: '' }));
    };

    /**
     * Validate Form
     */
    const validateForm = () => {
        const errors = {};
        let isValid = true;

        if (!formData.name.trim()) {
            errors.name = 'Agent name is required';
            isValid = false;
        }

        if (!formData.email.trim()) {
            errors.email = 'Email address is required';
            isValid = false;
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            errors.email = 'Please enter a valid email address';
            isValid = false;
        }

        if (!formData.phone.trim()) {
            errors.phone = 'Phone number is required';
            isValid = false;
        } else if (!/^[0-9]{10}$/.test(formData.phone.trim().replace(/\D/g, ''))) {
            errors.phone = 'Phone number must be exactly 10 digits';
            isValid = false;
        }

        setValidationErrors(errors);
        return isValid;
    };

    /**
     * Form Submit (Add or Edit)
     */
    const handleSubmitForm = async () => {
        if (!validateForm()) return;

        const token = getAuthToken();
        if (!token) return;

        setSubmitting(true);
        setDialogError('');

        try {
            const data = new FormData();
            data.append('name', formData.name.trim());
            data.append('email', formData.email.trim());
            data.append('phone', formData.phone.trim().replace(/\D/g, ''));

            DOCUMENT_FIELDS.forEach(({ key }) => {
                if (formData[key] instanceof File) {
                    data.append(key, formData[key]);
                }
            });

            let response;
            if (isEditMode) {
                const url = `${URLS.UpdateDeliveryAgent}/${editingAgentId}`;
                response = await axios.put(url, data, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data',
                    },
                    timeout: 20000,
                });
            } else {
                response = await axios.post(URLS.AddDeliveryAgent, data, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data',
                    },
                    timeout: 20000,
                });
            }

            if (response.data?.success) {
                setSnackbar({
                    open: true,
                    message: response.data?.message || (isEditMode ? 'Delivery agent updated successfully' : 'Delivery agent added successfully'),
                    severity: 'success',
                });
                setOpenFormDialog(false);
                fetchDeliveryAgents();
            } else {
                setDialogError(response.data?.message || 'Failed to save delivery agent');
            }
        } catch (err) {
            console.error('Submit delivery agent error:', err);
            setDialogError(err.response?.data?.message || 'Error occurred while saving agent');
        } finally {
            setSubmitting(false);
        }
    };

    /**
     * Format Date
     */
    const formatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        try {
            const d = new Date(dateStr);
            return isNaN(d.getTime())
                ? dateStr
                : d.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                });
        } catch {
            return dateStr;
        }
    };

    // Render loading screen if initial load
    if (loading && agents.length === 0) {
        return (
            <PageContainer title="Delivery Agents" description="Manage delivery agents">
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
                    <CircularProgress size={50} />
                </Box>
            </PageContainer>
        );
    }

    return (
        <PageContainer title="Delivery Agents" description="Manage delivery agents and documents">
            <Box sx={{ minHeight: '100vh', py: 3 }}>
                {/* Breadcrumbs */}
                <Box sx={{ mb: 3 }}>
                    <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
                        <Link
                            underline="hover"
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                color: 'text.secondary',
                                '&:hover': { color: 'primary.main' },
                                cursor: 'pointer',
                            }}
                            onClick={() => navigate('/')}
                        >
                            <HomeIcon sx={{ mr: 0.5 }} fontSize="small" />
                            Home
                        </Link>
                        <Link
                            underline="hover"
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                color: 'text.secondary',
                                '&:hover': { color: 'primary.main' },
                                cursor: 'pointer',
                            }}
                            onClick={() => navigate('/orders')}
                        >
                            Order Management
                        </Link>
                        <Typography sx={{ display: 'flex', alignItems: 'center', color: 'text.primary', fontWeight: 600 }}>
                            Delivery Agents
                        </Typography>
                    </Breadcrumbs>
                </Box>

                {/* Header Card */}
                <Card elevation={0} sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider', mb: 3 }}>
                    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
                            <Stack direction="row" spacing={1.5} alignItems="center">
                                <Box
                                    sx={{
                                        width: 40,
                                        height: 40,
                                        borderRadius: 2,
                                        bgcolor: 'primary.light',
                                        color: 'primary.main',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <ShippingIcon />
                                </Box>
                                <Box>
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <Typography variant="h5" fontWeight={700}>
                                            Delivery Agents
                                        </Typography>
                                        <Chip
                                            label={`${filteredAgents.length} Agents`}
                                            size="small"
                                            color="primary"
                                            variant="outlined"
                                        />
                                    </Stack>
                                    <Typography variant="caption" color="text.secondary">
                                        Manage delivery partners and their onboarding documents
                                    </Typography>
                                </Box>
                            </Stack>

                            <Stack direction="row" spacing={1.5} alignItems="center">
                                <TextField
                                    size="small"
                                    placeholder="Search by name, email, phone..."
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setPage(0);
                                    }}
                                    sx={{ minWidth: { xs: '100%', sm: 260 } }}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <SearchIcon fontSize="small" color="action" />
                                            </InputAdornment>
                                        ),
                                    }}
                                />

                                <Button
                                    variant="contained"
                                    color="primary"
                                    startIcon={<AddIcon />}
                                    onClick={handleOpenAddDialog}
                                    sx={{ fontWeight: 600, textTransform: 'none', px: 2 }}
                                >
                                    Add Agent
                                </Button>
                            </Stack>
                        </Box>
                    </CardContent>
                </Card>

                {/* Top Error Alert */}
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
                        {error}
                    </Alert>
                )}

                {/* Delivery Agents Table */}
                <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                    <Table sx={{ minWidth: 900 }} aria-label="delivery agents table">
                        <TableHead>
                            <TableRow
                                sx={{
                                    bgcolor: 'grey.100',
                                    '& th': {
                                        fontWeight: 600,
                                        fontSize: '0.813rem',
                                        py: 1.5,
                                        color: 'text.primary',
                                    },
                                }}
                            >
                                <TableCell width="60">S.No</TableCell>
                                <TableCell>Agent Details</TableCell>
                                <TableCell>Contact</TableCell>
                                <TableCell>Documents Status</TableCell>
                                <TableCell width="140">Created Date</TableCell>
                                <TableCell width="120" align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredAgents.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                                        <Typography variant="body1" color="text.secondary">
                                            {searchQuery ? `No delivery agents found matching "${searchQuery}"` : 'No delivery agents added yet.'}
                                        </Typography>
                                        {!searchQuery && (
                                            <Button
                                                sx={{ mt: 1.5, textTransform: 'none' }}
                                                variant="outlined"
                                                startIcon={<AddIcon />}
                                                onClick={handleOpenAddDialog}
                                            >
                                                Add First Agent
                                            </Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredAgents
                                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                    .map((agent, index) => {
                                        const profileUrl = agent.profilePic ? getFullFileUrl(agent.profilePic) : '';
                                        const hasAadhaar = Boolean(agent.aadhaarCard);
                                        const hasPan = Boolean(agent.panCard);
                                        const hasDL = Boolean(agent.drivingLicense);
                                        const hasRC = Boolean(agent.vehicleRc);

                                        return (
                                            <TableRow
                                                key={agent._id || index}
                                                sx={{
                                                    '&:nth-of-type(odd)': { bgcolor: 'grey.50' },
                                                    '&:hover': { bgcolor: 'action.hover' },
                                                }}
                                            >
                                                <TableCell>
                                                    <Typography variant="body2" fontWeight={500}>
                                                        {page * rowsPerPage + index + 1}
                                                    </Typography>
                                                </TableCell>

                                                <TableCell>
                                                    <Stack direction="row" spacing={1.5} alignItems="center">
                                                        <Avatar
                                                            src={profileUrl}
                                                            alt={agent.name}
                                                            sx={{
                                                                width: 44,
                                                                height: 44,
                                                                bgcolor: 'primary.light',
                                                                color: 'primary.main',
                                                                fontWeight: 700,
                                                                border: '1px solid',
                                                                borderColor: 'divider',
                                                            }}
                                                        >
                                                            {agent.name ? agent.name.charAt(0).toUpperCase() : 'A'}
                                                        </Avatar>
                                                        <Box>
                                                            <Typography variant="subtitle2" fontWeight={600} color="text.primary">
                                                                {agent.name}
                                                            </Typography>
                                                            <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                                                                ID: {agent._id ? agent._id.slice(-8) : 'N/A'}
                                                            </Typography>
                                                        </Box>
                                                    </Stack>
                                                </TableCell>

                                                <TableCell>
                                                    <Stack spacing={0.5}>
                                                        <Stack direction="row" spacing={0.5} alignItems="center">
                                                            <PhoneIcon fontSize="inherit" color="action" />
                                                            <Typography variant="body2" fontWeight={500}>
                                                                {agent.phone || 'N/A'}
                                                            </Typography>
                                                        </Stack>
                                                        <Stack direction="row" spacing={0.5} alignItems="center">
                                                            <EmailIcon fontSize="inherit" color="action" />
                                                            <Typography variant="caption" color="text.secondary">
                                                                {agent.email || 'N/A'}
                                                            </Typography>
                                                        </Stack>
                                                    </Stack>
                                                </TableCell>

                                                <TableCell>
                                                    <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                                                        <Chip
                                                            label="Aadhaar"
                                                            size="small"
                                                            color={hasAadhaar ? 'success' : 'default'}
                                                            variant={hasAadhaar ? 'filled' : 'outlined'}
                                                            onClick={hasAadhaar ? () => handleOpenDocPreview(agent.aadhaarCard, `${agent.name} - Aadhaar Card`) : undefined}
                                                            sx={{ fontSize: '0.7rem', height: 22, cursor: hasAadhaar ? 'pointer' : 'default' }}
                                                        />
                                                        <Chip
                                                            label="PAN"
                                                            size="small"
                                                            color={hasPan ? 'success' : 'default'}
                                                            variant={hasPan ? 'filled' : 'outlined'}
                                                            onClick={hasPan ? () => handleOpenDocPreview(agent.panCard, `${agent.name} - PAN Card`) : undefined}
                                                            sx={{ fontSize: '0.7rem', height: 22, cursor: hasPan ? 'pointer' : 'default' }}
                                                        />
                                                        <Chip
                                                            label="DL"
                                                            size="small"
                                                            color={hasDL ? 'info' : 'default'}
                                                            variant={hasDL ? 'filled' : 'outlined'}
                                                            onClick={hasDL ? () => handleOpenDocPreview(agent.drivingLicense, `${agent.name} - Driving License`) : undefined}
                                                            sx={{ fontSize: '0.7rem', height: 22, cursor: hasDL ? 'pointer' : 'default' }}
                                                        />
                                                        <Chip
                                                            label="RC"
                                                            size="small"
                                                            color={hasRC ? 'info' : 'default'}
                                                            variant={hasRC ? 'filled' : 'outlined'}
                                                            onClick={hasRC ? () => handleOpenDocPreview(agent.vehicleRc, `${agent.name} - Vehicle RC`) : undefined}
                                                            sx={{ fontSize: '0.7rem', height: 22, cursor: hasRC ? 'pointer' : 'default' }}
                                                        />
                                                    </Stack>
                                                </TableCell>

                                                <TableCell>
                                                    <Typography variant="body2" color="text.secondary">
                                                        {formatDate(agent.logCreatedDate)}
                                                    </Typography>
                                                </TableCell>

                                                <TableCell align="center">
                                                    <Stack direction="row" spacing={0.5} justifyContent="center">
                                                        <Tooltip title="View Details" arrow>
                                                            <StyledIconButton
                                                                size="small"
                                                                color="info"
                                                                onClick={() => handleOpenViewDialog(agent)}
                                                            >
                                                                <IconEye size="18" stroke={1.5} />
                                                            </StyledIconButton>
                                                        </Tooltip>
                                                        <Tooltip title="Edit Agent" arrow>
                                                            <StyledIconButton
                                                                size="small"
                                                                color="primary"
                                                                onClick={() => handleOpenEditDialog(agent)}
                                                            >
                                                                <IconPencil size="18" stroke={1.5} />
                                                            </StyledIconButton>
                                                        </Tooltip>
                                                    </Stack>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                            )}
                        </TableBody>
                        <TableFooter>
                            <TableRow>
                                <TablePagination
                                    rowsPerPageOptions={[5, 10, 25, 50]}
                                    colSpan={6}
                                    count={filteredAgents.length}
                                    rowsPerPage={rowsPerPage}
                                    page={page}
                                    onPageChange={(e, p) => setPage(p)}
                                    onRowsPerPageChange={(e) => {
                                        setRowsPerPage(parseInt(e.target.value, 10));
                                        setPage(0);
                                    }}
                                    ActionsComponent={TablePaginationActions}
                                />
                            </TableRow>
                        </TableFooter>
                    </Table>
                </TableContainer>

                {/* ADD / EDIT DIALOG */}
                <Dialog
                    open={openFormDialog}
                    onClose={() => !submitting && setOpenFormDialog(false)}
                    maxWidth="md"
                    fullWidth
                    PaperProps={{ sx: { borderRadius: 2 } }}
                >
                    <DialogTitle sx={{ m: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h5" fontWeight={700}>
                            {isEditMode ? 'Edit Delivery Agent' : 'Add Delivery Agent'}
                        </Typography>
                        <IconButton
                            aria-label="close"
                            onClick={() => !submitting && setOpenFormDialog(false)}
                            disabled={submitting}
                            sx={{ color: (theme) => theme.palette.grey[500] }}
                        >
                            <CloseIcon />
                        </IconButton>
                    </DialogTitle>

                    <Divider />

                    <DialogContent sx={{ p: 3 }}>
                        {dialogError && (
                            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setDialogError('')}>
                                {dialogError}
                            </Alert>
                        )}

                        <Typography variant="subtitle2" color="primary" fontWeight={600} mb={1.5}>
                            AGENT PERSONAL DETAILS
                        </Typography>

                        <Grid container spacing={2} mb={3}>
                            <Grid item xs={12} sm={4}>
                                <TextField
                                    fullWidth
                                    label="Full Name"
                                    placeholder="Enter agent name"
                                    value={formData.name}
                                    onChange={(e) => {
                                        setFormData({ ...formData, name: e.target.value });
                                        if (validationErrors.name) setValidationErrors({ ...validationErrors, name: '' });
                                    }}
                                    error={Boolean(validationErrors.name)}
                                    helperText={validationErrors.name}
                                    required
                                    size="small"
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField
                                    fullWidth
                                    label="Email Address"
                                    type="email"
                                    placeholder="agent@example.com"
                                    value={formData.email}
                                    onChange={(e) => {
                                        setFormData({ ...formData, email: e.target.value });
                                        if (validationErrors.email) setValidationErrors({ ...validationErrors, email: '' });
                                    }}
                                    error={Boolean(validationErrors.email)}
                                    helperText={validationErrors.email}
                                    required
                                    size="small"
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField
                                    fullWidth
                                    label="Phone Number"
                                    placeholder="10-digit mobile number"
                                    value={formData.phone}
                                    onChange={(e) => {
                                        setFormData({ ...formData, phone: e.target.value });
                                        if (validationErrors.phone) setValidationErrors({ ...validationErrors, phone: '' });
                                    }}
                                    error={Boolean(validationErrors.phone)}
                                    helperText={validationErrors.phone}
                                    required
                                    size="small"
                                    inputProps={{ maxLength: 10 }}
                                />
                            </Grid>
                        </Grid>

                        <Divider sx={{ my: 2 }} />

                        <Typography variant="subtitle2" color="primary" fontWeight={600} mb={0.5}>
                            DOCUMENT & PHOTO UPLOADS
                        </Typography>
                        <Typography variant="caption" color="text.secondary" display="block" mb={2}>
                            Upload agent verification documents and profile photo. Supported formats: JPG, PNG, PDF (up to 5MB).
                        </Typography>

                        <Grid container spacing={2}>
                            {DOCUMENT_FIELDS.map(({ key, label }) => (
                                <Grid item xs={12} sm={6} md={4} key={key}>
                                    <FileUploadField
                                        label={label}
                                        fileKey={key}
                                        currentFile={formData[key]}
                                        previewUrl={previews[key]}
                                        existingPath={existingDocs[key]}
                                        onFileSelect={handleFileSelect}
                                        onFileClear={handleFileClear}
                                    />
                                </Grid>
                            ))}
                        </Grid>
                    </DialogContent>

                    <Divider />

                    <DialogActions sx={{ p: 2, px: 3 }}>
                        <Button
                            variant="outlined"
                            color="inherit"
                            onClick={() => setOpenFormDialog(false)}
                            disabled={submitting}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={handleSubmitForm}
                            disabled={submitting}
                            startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : null}
                            sx={{ minWidth: 120, fontWeight: 600 }}
                        >
                            {submitting ? 'Saving...' : isEditMode ? 'Update Agent' : 'Add Agent'}
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* VIEW DETAILS DIALOG */}
                <Dialog
                    open={viewDialogOpen}
                    onClose={() => setViewDialogOpen(false)}
                    maxWidth="md"
                    fullWidth
                    PaperProps={{ sx: { borderRadius: 2 } }}
                >
                    <DialogTitle sx={{ m: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h5" fontWeight={700}>
                            Agent Profile & Documents
                        </Typography>
                        <IconButton
                            aria-label="close"
                            onClick={() => setViewDialogOpen(false)}
                            sx={{ color: (theme) => theme.palette.grey[500] }}
                        >
                            <CloseIcon />
                        </IconButton>
                    </DialogTitle>

                    <Divider />

                    <DialogContent sx={{ p: 3 }}>
                        {selectedAgent && (
                            <Box>
                                {/* Agent Header Info */}
                                <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, mb: 3, bgcolor: 'grey.50' }}>
                                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.5} alignItems="center">
                                        <Avatar
                                            src={selectedAgent.profilePic ? getFullFileUrl(selectedAgent.profilePic) : ''}
                                            alt={selectedAgent.name}
                                            sx={{ width: 72, height: 72, fontSize: '1.8rem', bgcolor: 'primary.light', color: 'primary.main', border: '2px solid #fff' }}
                                        >
                                            {selectedAgent.name ? selectedAgent.name.charAt(0).toUpperCase() : 'A'}
                                        </Avatar>
                                        <Box sx={{ flexGrow: 1, textAlign: { xs: 'center', sm: 'left' } }}>
                                            <Typography variant="h5" fontWeight={700}>
                                                {selectedAgent.name}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary" display="block">
                                                Agent ID: {selectedAgent._id}
                                            </Typography>
                                            <Stack
                                                direction={{ xs: 'column', sm: 'row' }}
                                                spacing={{ xs: 1, sm: 3 }}
                                                mt={1}
                                                justifyContent={{ xs: 'center', sm: 'flex-start' }}
                                            >
                                                <Stack direction="row" spacing={0.5} alignItems="center">
                                                    <PhoneIcon fontSize="small" color="primary" />
                                                    <Typography variant="body2" fontWeight={500}>
                                                        {selectedAgent.phone}
                                                    </Typography>
                                                </Stack>
                                                <Stack direction="row" spacing={0.5} alignItems="center">
                                                    <EmailIcon fontSize="small" color="primary" />
                                                    <Typography variant="body2" fontWeight={500}>
                                                        {selectedAgent.email}
                                                    </Typography>
                                                </Stack>
                                            </Stack>
                                        </Box>
                                        <Button
                                            variant="outlined"
                                            startIcon={<IconPencil size="16" />}
                                            onClick={() => {
                                                setViewDialogOpen(false);
                                                handleOpenEditDialog(selectedAgent);
                                            }}
                                            sx={{ textTransform: 'none' }}
                                        >
                                            Edit Agent
                                        </Button>
                                    </Stack>
                                </Paper>

                                {/* Verification Documents Grid */}
                                <Typography variant="subtitle1" fontWeight={700} mb={1.5}>
                                    Verification Documents
                                </Typography>

                                <Grid container spacing={2}>
                                    {DOCUMENT_FIELDS.map(({ key, label }) => {
                                        const docPath = selectedAgent[key];
                                        const hasDoc = Boolean(docPath);
                                        const fullUrl = hasDoc ? getFullFileUrl(docPath) : '';
                                        const isImg = hasDoc && /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(docPath);

                                        return (
                                            <Grid item xs={12} sm={6} md={4} key={key}>
                                                <Paper
                                                    variant="outlined"
                                                    sx={{
                                                        p: 2,
                                                        borderRadius: 2,
                                                        height: '100%',
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        justifyContent: 'space-between',
                                                    }}
                                                >
                                                    <Box>
                                                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                                                            <Typography variant="subtitle2" fontWeight={600}>
                                                                {label}
                                                            </Typography>
                                                            <Chip
                                                                label={hasDoc ? 'Uploaded' : 'Missing'}
                                                                size="small"
                                                                color={hasDoc ? 'success' : 'default'}
                                                                sx={{ height: 20, fontSize: '0.65rem' }}
                                                            />
                                                        </Box>

                                                        {hasDoc && isImg ? (
                                                            <Box
                                                                sx={{
                                                                    height: 120,
                                                                    borderRadius: 1,
                                                                    overflow: 'hidden',
                                                                    bgcolor: 'grey.100',
                                                                    cursor: 'pointer',
                                                                    mb: 1.5,
                                                                }}
                                                                onClick={() => handleOpenDocPreview(docPath, `${selectedAgent.name} - ${label}`)}
                                                            >
                                                                <img
                                                                    src={fullUrl}
                                                                    alt={label}
                                                                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                                                />
                                                            </Box>
                                                        ) : hasDoc ? (
                                                            <Box
                                                                display="flex"
                                                                alignItems="center"
                                                                justifyContent="center"
                                                                height={120}
                                                                bgcolor="grey.100"
                                                                borderRadius={1}
                                                                mb={1.5}
                                                            >
                                                                <DocumentIcon sx={{ fontSize: 48, color: 'text.secondary' }} />
                                                            </Box>
                                                        ) : (
                                                            <Box
                                                                display="flex"
                                                                flexDirection="column"
                                                                alignItems="center"
                                                                justifyContent="center"
                                                                height={120}
                                                                bgcolor="grey.50"
                                                                borderRadius={1}
                                                                mb={1.5}
                                                                border="1px dashed"
                                                                borderColor="divider"
                                                            >
                                                                <Typography variant="caption" color="text.secondary">
                                                                    No document uploaded
                                                                </Typography>
                                                            </Box>
                                                        )}
                                                    </Box>

                                                    {hasDoc && (
                                                        <Stack direction="row" spacing={1}>
                                                            <Button
                                                                fullWidth
                                                                size="small"
                                                                variant="outlined"
                                                                startIcon={<OpenInNewIcon />}
                                                                onClick={() => window.open(fullUrl, '_blank')}
                                                                sx={{ textTransform: 'none', fontSize: '0.75rem' }}
                                                            >
                                                                Open File
                                                            </Button>
                                                        </Stack>
                                                    )}
                                                </Paper>
                                            </Grid>
                                        );
                                    })}
                                </Grid>
                            </Box>
                        )}
                    </DialogContent>

                    <Divider />

                    <DialogActions sx={{ p: 2 }}>
                        <Button variant="outlined" onClick={() => setViewDialogOpen(false)}>
                            Close
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* IMAGE PREVIEW MODAL */}
                <Dialog
                    open={previewModalOpen}
                    onClose={() => setPreviewModalOpen(false)}
                    maxWidth="md"
                    PaperProps={{ sx: { borderRadius: 2, bgcolor: 'background.paper' } }}
                >
                    <DialogTitle sx={{ m: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            {previewDocTitle}
                        </Typography>
                        <IconButton onClick={() => setPreviewModalOpen(false)}>
                            <CloseIcon />
                        </IconButton>
                    </DialogTitle>
                    <DialogContent sx={{ p: 2, textAlign: 'center', bgcolor: 'grey.100' }}>
                        {previewDocUrl && (
                            <img
                                src={previewDocUrl}
                                alt={previewDocTitle}
                                style={{ maxWidth: '100%', maxHeight: '75vh', objectFit: 'contain', borderRadius: 4 }}
                            />
                        )}
                    </DialogContent>
                    <DialogActions sx={{ p: 1.5, justifyContent: 'space-between' }}>
                        <Button
                            size="small"
                            startIcon={<OpenInNewIcon />}
                            onClick={() => window.open(previewDocUrl, '_blank')}
                        >
                            Open in New Tab
                        </Button>
                        <Button size="small" variant="outlined" onClick={() => setPreviewModalOpen(false)}>
                            Close
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* SNACKBAR */}
                <Snackbar
                    open={snackbar.open}
                    autoHideDuration={4000}
                    onClose={() => setSnackbar({ ...snackbar, open: false })}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                >
                    <Alert
                        onClose={() => setSnackbar({ ...snackbar, open: false })}
                        severity={snackbar.severity}
                        sx={{ width: '100%', boxShadow: 3 }}
                    >
                        {snackbar.message}
                    </Alert>
                </Snackbar>
            </Box>
        </PageContainer>
    );
};

export default DeliveryAgents;
