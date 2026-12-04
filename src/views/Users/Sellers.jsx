import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Card,
    CardContent,
    Typography,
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
    Grid,
    Button,
    Avatar,
} from '@mui/material';
import {
    Close as CloseIcon,
    Search as SearchIcon,
    Home as HomeIcon,
    NavigateNext as NavigateNextIcon,
    FirstPage as FirstPageIcon,
    KeyboardArrowLeft,
    KeyboardArrowRight,
    LastPage as LastPageIcon,
    Visibility as VisibilityIcon,
    Store as SellerIcon,
    Email as EmailIcon,
    Phone as PhoneIcon,
    LocationOn as LocationIcon,
    VerifiedUser as VerifiedIcon,
    Block as BlockIcon,
    CheckCircle as ActiveIcon,
    Cancel as InactiveIcon,
} from '@mui/icons-material';
import { IconEye, IconBan, IconCheck } from '@tabler/icons-react';
import StyledIconButton from 'src/components/shared/StyledIconButton';
import { useTheme } from '@mui/material/styles';
import axios from 'axios';

// components
import PageContainer from 'src/components/container/PageContainer';
import { URLS, imageUrl } from '../../Url';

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
 * Sellers Component
 * 
 * Displays verified sellers (users with KycStatus === 'verified')
 * Sellers are users who have completed KYC verification
 * 
 * State Management:
 * - Server cache: sellers (filtered from all users)
 * - UI state: loading, updating, error, success
 * - Pagination: page, rowsPerPage
 * - Search: searchQuery
 * - Dialogs: viewSeller, statusDialog
 */
const Sellers = () => {
    const navigate = useNavigate();

    // Server state - data fetched from API
    const [sellers, setSellers] = useState([]);

    // Search and pagination state
    const [searchQuery, setSearchQuery] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // View details dialog state
    const [openViewDialog, setOpenViewDialog] = useState(false);
    const [viewSeller, setViewSeller] = useState(null);
    const [loadingDetails, setLoadingDetails] = useState(false);

    // Status update dialog state
    const [openStatusDialog, setOpenStatusDialog] = useState(false);
    const [sellerToUpdate, setSellerToUpdate] = useState(null);
    const [newStatus, setNewStatus] = useState('');

    // UI states
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    /**
     * Get authentication token from localStorage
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
     * Fetch sellers on component mount
     */
    useEffect(() => {
        fetchSellers();
    }, []);

    /**
     * Debounced search effect
     */
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchSellers();
        }, 500);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    // Client-side filtering removed in favor of server-side search
    const filteredSellers = sellers;

    /**
     * Fetches all users and filters for verified sellers
     * A seller is defined as a user with KycStatus === 'verified'
     */
    const fetchSellers = async () => {
        const token = getAuthToken();
        if (!token) return;

        setLoading(true);
        setError('');

        try {
            let url = URLS.GetAllUser;
            if (searchQuery) {
                url += `?searchQuery=${searchQuery}`;
            }

            const response = await axios.post(
                url,
                {},
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                    },
                    timeout: 10000
                }
            );

            // Filter for verified sellers (users with verified KYC)
            const allUsers = response?.data?.user || [];
            const verifiedSellers = allUsers.filter(
                user => user.KycStatus?.toLowerCase() === 'verified'
            );

            setSellers(verifiedSellers);
            // setFilteredSellers(verifiedSellers); // Removed as filteredSellers is now derived or same as sellers
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError('Failed to load sellers');
            }
            console.error('Fetch sellers error:', err);
        } finally {
            setLoading(false);
        }
    };

    /**
     * Fetches detailed seller information by ID
     */
    const fetchSellerDetails = async (userId) => {
        const token = getAuthToken();
        if (!token) return null;

        setLoadingDetails(true);

        try {
            const response = await axios.post(
                URLS.GetUserById,
                { userId },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                    },
                    timeout: 10000
                }
            );

            return response?.data?.data || null;
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError('Failed to load seller details');
            }
            console.error('Fetch seller details error:', err);
            return null;
        } finally {
            setLoadingDetails(false);
        }
    };

    /**
     * Opens view dialog and fetches detailed seller data
     */
    const handleViewSeller = async (seller) => {
        setOpenViewDialog(true);
        setViewSeller(seller);

        const details = await fetchSellerDetails(seller._id);
        if (details) {
            setViewSeller(details);
        }
    };

    /**
     * Closes view dialog
     */
    const handleCloseViewDialog = () => {
        setOpenViewDialog(false);
        setViewSeller(null);
    };

    /**
     * Opens status update confirmation dialog
     */
    const handleOpenStatusDialog = (seller, status) => {
        setSellerToUpdate(seller);
        setNewStatus(status);
        setError('');
        setSuccess('');
        setOpenStatusDialog(true);
    };

    /**
     * Closes status update dialog
     */
    const handleCloseStatusDialog = () => {
        setOpenStatusDialog(false);
        setSellerToUpdate(null);
        setNewStatus('');
    };

    /**
     * Updates seller status
     */
    const handleUpdateStatus = async () => {
        if (!sellerToUpdate || !newStatus) return;

        const token = getAuthToken();
        if (!token) return;

        setUpdating(true);
        setError('');

        try {
            await axios.post(
                URLS.UpdateUserStatus,
                {
                    userId: sellerToUpdate._id,
                    status: newStatus
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    timeout: 10000
                }
            );

            setSuccess(`Seller status updated to ${newStatus} successfully`);
            await fetchSellers();
            handleCloseStatusDialog();
            setTimeout(() => setSuccess(''), 5000);
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError(err?.response?.data?.message || 'Failed to update seller status');
            }
            console.error('Update status error:', err);
            handleCloseStatusDialog();
        } finally {
            setUpdating(false);
        }
    };

    /**
     * Handles search input changes
     */
    const handleSearchChange = (event) => {
        setSearchQuery(event.target.value);
    };

    /**
     * Handles pagination
     */
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    /**
     * Get status color
     */
    const getStatusColor = (status) => {
        switch (status) {
            case 'active': return 'success';
            case 'inactive': return 'warning';
            case 'blocked': return 'error';
            default: return 'default';
        }
    };

    /**
     * Get status action button config
     */
    const getStatusAction = (currentStatus) => {
        switch (currentStatus) {
            case 'active':
                return [
                    { label: 'Set Inactive', icon: InactiveIcon, color: 'warning', status: 'inactive' },
                    { label: 'Block Seller', icon: BlockIcon, color: 'error', status: 'blocked' }
                ];
            case 'inactive':
                return [
                    { label: 'Activate Seller', icon: ActiveIcon, color: 'success', status: 'active' },
                    { label: 'Block Seller', icon: BlockIcon, color: 'error', status: 'blocked' }
                ];
            case 'blocked':
                return [
                    { label: 'Activate Seller', icon: ActiveIcon, color: 'success', status: 'active' }
                ];
            default:
                return [];
        }
    };

    // Calculate pagination
    const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredSellers.length) : 0;
    const paginatedSellers = rowsPerPage > 0
        ? filteredSellers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
        : filteredSellers;



    return (
        <PageContainer title="Sellers" description="Manage verified sellers">
            <Box sx={{ minHeight: '100vh', py: 3 }}>
                {/* Breadcrumb Navigation */}
                <Box sx={{ mb: 3 }}>
                    <Breadcrumbs
                        separator={<NavigateNextIcon fontSize="small" />}
                        aria-label="breadcrumb"
                    >
                        <Link
                            underline="hover"
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                color: 'text.secondary',
                                '&:hover': { color: 'primary.main' },
                                cursor: 'pointer',
                                transition: 'color 0.2s'
                            }}
                            onClick={() => navigate('/')}
                        >
                            <HomeIcon sx={{ mr: 0.5 }} fontSize="small" />
                            Home
                        </Link>
                        <Typography
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                color: 'text.primary',
                                fontWeight: 600
                            }}
                        >
                            Sellers
                        </Typography>
                    </Breadcrumbs>
                </Box>

                {/* Header Card with Search */}
                <Card
                    elevation={0}
                    sx={{
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: 'divider',
                        mb: 2
                    }}
                >
                    <CardContent sx={{ p: 0.1, '&:last-child': { pb: 0.5 } }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
                            <Stack direction="row" spacing={2} alignItems="center">
                                <SellerIcon sx={{ fontSize: 32, color: 'primary.main' }} />
                                <Typography variant="h4" fontWeight={600}>
                                    Verified Sellers
                                </Typography>
                                <Chip
                                    label={`${filteredSellers.length} Sellers`}
                                    size="small"
                                    color="primary"
                                    variant="outlined"
                                />
                            </Stack>

                            <TextField
                                size="small"
                                placeholder="Search sellers..."
                                variant="outlined"
                                value={searchQuery}
                                onChange={handleSearchChange}
                                sx={{
                                    minWidth: { xs: '100%', sm: 300 },
                                    '& .MuiOutlinedInput-root': {
                                        bgcolor: 'background.paper'
                                    }
                                }}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon fontSize="small" color="action" />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Box>
                    </CardContent>
                </Card>

                {/* Alert Messages */}
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
                        {error}
                    </Alert>
                )}

                {success && (
                    <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
                        {success}
                    </Alert>
                )}

                {/* Sellers Table */}
                <TableContainer
                    component={Paper}
                    elevation={0}
                    sx={{
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: 'divider'
                    }}
                >
                    <Table sx={{ minWidth: 900 }} aria-label="sellers table">
                        <TableHead>
                            <TableRow
                                sx={{
                                    bgcolor: 'grey.100',
                                    '& th': {
                                        fontWeight: 600,
                                        fontSize: '0.813rem',
                                        letterSpacing: '0.3px',
                                        py: 1,
                                        color: 'text.primary'
                                    }
                                }}
                            >
                                <TableCell width="60">S.No</TableCell>
                                <TableCell width="80">Avatar</TableCell>
                                <TableCell>Seller</TableCell>
                                <TableCell>Contact</TableCell>
                                <TableCell width="100">Status</TableCell>
                                <TableCell width="140">Verified Date</TableCell>
                                <TableCell width="150" align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {paginatedSellers.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                                        {loading ? (
                                            <CircularProgress />
                                        ) : (
                                            <Typography variant="body1" color="text.secondary">
                                                {searchQuery ? `No sellers found matching "${searchQuery}"` : 'No verified sellers found.'}
                                            </Typography>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                paginatedSellers.map((seller, index) => (
                                    <TableRow
                                        key={seller._id}
                                        sx={{
                                            '&:nth-of-type(odd)': { bgcolor: 'grey.50' },
                                            '&:hover': {
                                                bgcolor: 'action.hover',
                                                cursor: 'pointer'
                                            },
                                            '&:last-child td': { borderBottom: 0 }
                                        }}
                                    >
                                        <TableCell>
                                            <Typography variant="body2" fontWeight={500}>
                                                {page * rowsPerPage + index + 1}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Avatar
                                                src={seller.image ? `${imageUrl}${seller.image}` : null}
                                                alt={seller.name}
                                                sx={{ width: 45, height: 45 }}
                                            >
                                                {seller.name?.charAt(0) || 'S'}
                                            </Avatar>
                                        </TableCell>
                                        <TableCell>
                                            <Stack direction="row" spacing={1} alignItems="center">
                                                <Box>
                                                    <Typography variant="body1" fontWeight={600}>
                                                        {seller.name || 'N/A'}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {seller.userUniqueId}
                                                    </Typography>
                                                </Box>
                                                <Tooltip title="Verified Seller" arrow>
                                                    <VerifiedIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                                                </Tooltip>
                                            </Stack>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2">
                                                {seller.email || 'N/A'}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {seller.phone}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={seller.status}
                                                color={getStatusColor(seller.status)}
                                                size="small"
                                                sx={{
                                                    textTransform: 'capitalize',
                                                    fontWeight: 600,
                                                    fontSize: '0.75rem'
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" color="text.secondary">
                                                {seller.kycVerifiedDate
                                                    ? new Date(seller.kycVerifiedDate).toLocaleDateString()
                                                    : seller.logCreatedDate
                                                        ? new Date(seller.logCreatedDate).toLocaleDateString()
                                                        : '-'}
                                            </Typography>
                                        </TableCell>
                                        <TableCell align="center">
                                            <Stack direction="row" spacing={1} justifyContent="center">
                                                <Tooltip title="View Details" arrow>
                                                    <StyledIconButton
                                                        size="small"
                                                        color="info"
                                                        onClick={() => handleViewSeller(seller)}
                                                    >
                                                        <IconEye size="20" stroke={1.5} />
                                                    </StyledIconButton>
                                                </Tooltip>
                                                {getStatusAction(seller.status).map((action, idx) => (
                                                    <Tooltip key={idx} title={action.label} arrow>
                                                        <StyledIconButton
                                                            size="small"
                                                            color={action.color}
                                                            onClick={() => handleOpenStatusDialog(seller, action.status)}
                                                        >
                                                            {action.color === 'error' ? <IconBan size="20" stroke={1.5} /> : <IconCheck size="20" stroke={1.5} />}
                                                        </StyledIconButton>
                                                    </Tooltip>
                                                ))}
                                            </Stack>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                            {emptyRows > 0 && (
                                <TableRow style={{ height: 53 * emptyRows }}>
                                    <TableCell colSpan={7} />
                                </TableRow>
                            )}
                        </TableBody>
                        <TableFooter>
                            <TableRow>
                                <TablePagination
                                    rowsPerPageOptions={[5, 10, 25, { label: 'All', value: -1 }]}
                                    colSpan={7}
                                    count={filteredSellers.length}
                                    rowsPerPage={rowsPerPage}
                                    page={page}
                                    SelectProps={{
                                        inputProps: {
                                            'aria-label': 'rows per page',
                                        },
                                        native: true,
                                    }}
                                    onPageChange={handleChangePage}
                                    onRowsPerPageChange={handleChangeRowsPerPage}
                                    ActionsComponent={TablePaginationActions}
                                />
                            </TableRow>
                        </TableFooter>
                    </Table>
                </TableContainer>

                {/* View Seller Dialog */}
                <Dialog
                    open={openViewDialog}
                    onClose={handleCloseViewDialog}
                    maxWidth="md"
                    fullWidth
                    PaperProps={{
                        sx: { borderRadius: 2 }
                    }}
                >
                    <DialogTitle sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        pb: 2
                    }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                            <SellerIcon color="primary" />
                            <Typography variant="h5" fontWeight={600}>
                                Seller Details
                            </Typography>
                        </Stack>
                        <IconButton
                            onClick={handleCloseViewDialog}
                            size="small"
                            sx={{ color: 'grey.500' }}
                        >
                            <CloseIcon />
                        </IconButton>
                    </DialogTitle>

                    <DialogContent sx={{ pt: 3 }}>
                        {loadingDetails ? (
                            <Box display="flex" justifyContent="center" py={4}>
                                <CircularProgress />
                            </Box>
                        ) : viewSeller && (
                            <Grid container spacing={3}>
                                {/* Profile Section */}
                                <Grid item xs={12}>
                                    <Card variant="outlined" sx={{ p: 2 }}>
                                        <Stack direction="row" spacing={3} alignItems="center">
                                            <Avatar
                                                src={viewSeller.image ? `${imageUrl}${viewSeller.image}` : null}
                                                alt={viewSeller.name}
                                                sx={{ width: 80, height: 80 }}
                                            >
                                                {viewSeller.name?.charAt(0) || 'S'}
                                            </Avatar>
                                            <Box sx={{ flex: 1 }}>
                                                <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
                                                    <Typography variant="h5" fontWeight={600}>
                                                        {viewSeller.name || 'N/A'}
                                                    </Typography>
                                                    <Chip
                                                        label={viewSeller.status}
                                                        color={getStatusColor(viewSeller.status)}
                                                        size="small"
                                                        sx={{ textTransform: 'capitalize' }}
                                                    />
                                                    <Chip
                                                        icon={<VerifiedIcon sx={{ fontSize: 16 }} />}
                                                        label="Verified Seller"
                                                        color="success"
                                                        size="small"
                                                    />
                                                </Stack>
                                                <Typography variant="body2" color="text.secondary">
                                                    {viewSeller.userUniqueId}
                                                </Typography>
                                            </Box>
                                        </Stack>
                                    </Card>
                                </Grid>

                                {/* Contact Info */}
                                <Grid item xs={12} md={6}>
                                    <Card variant="outlined" sx={{ p: 2, height: '100%' }}>
                                        <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                                            Contact Information
                                        </Typography>
                                        <Stack spacing={2}>
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <EmailIcon color="action" fontSize="small" />
                                                <Typography variant="body1">{viewSeller.email || 'N/A'}</Typography>
                                            </Stack>
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <PhoneIcon color="action" fontSize="small" />
                                                <Typography variant="body1">{viewSeller.phone || 'N/A'}</Typography>
                                            </Stack>
                                            <Stack direction="row" spacing={2} alignItems="flex-start">
                                                <LocationIcon color="action" fontSize="small" />
                                                <Typography variant="body1">{viewSeller.address || 'N/A'}</Typography>
                                            </Stack>
                                        </Stack>
                                    </Card>
                                </Grid>

                                {/* Personal Info */}
                                <Grid item xs={12} md={6}>
                                    <Card variant="outlined" sx={{ p: 2, height: '100%' }}>
                                        <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                                            Personal Information
                                        </Typography>
                                        <Grid container spacing={2}>
                                            <Grid item xs={12}>
                                                <Typography variant="caption" color="text.secondary">
                                                    Gender
                                                </Typography>
                                                <Typography variant="body1">
                                                    {viewSeller.gender || 'N/A'}
                                                </Typography>
                                            </Grid>
                                            <Grid item xs={12}>
                                                <Typography variant="caption" color="text.secondary">
                                                    Date of Birth
                                                </Typography>
                                                <Typography variant="body1">
                                                    {viewSeller.dob ? new Date(viewSeller.dob).toLocaleDateString() : 'N/A'}
                                                </Typography>
                                            </Grid>
                                            <Grid item xs={12}>
                                                <Typography variant="caption" color="text.secondary">
                                                    Aadhaar Number
                                                </Typography>
                                                <Typography variant="body1">
                                                    {viewSeller.adharNumber || 'N/A'}
                                                </Typography>
                                            </Grid>
                                        </Grid>
                                    </Card>
                                </Grid>

                                {/* Verification Info */}
                                <Grid item xs={12}>
                                    <Card variant="outlined" sx={{ p: 2 }}>
                                        <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                                            Verification Details
                                        </Typography>
                                        <Grid container spacing={2}>
                                            <Grid item xs={6} md={3}>
                                                <Typography variant="caption" color="text.secondary">
                                                    KYC Status
                                                </Typography>
                                                <Box sx={{ mt: 0.5 }}>
                                                    <Chip
                                                        icon={<VerifiedIcon sx={{ fontSize: 16 }} />}
                                                        label="Verified"
                                                        color="success"
                                                        size="small"
                                                    />
                                                </Box>
                                            </Grid>
                                            <Grid item xs={6} md={3}>
                                                <Typography variant="caption" color="text.secondary">
                                                    Member Since
                                                </Typography>
                                                <Typography variant="body1">
                                                    {viewSeller.logCreatedDate
                                                        ? new Date(viewSeller.logCreatedDate).toLocaleDateString('en-IN', {
                                                            year: 'numeric',
                                                            month: 'long',
                                                            day: 'numeric'
                                                        })
                                                        : 'N/A'}
                                                </Typography>
                                            </Grid>
                                            <Grid item xs={12} md={3}>
                                                <Typography variant="caption" color="text.secondary">
                                                    Verified On
                                                </Typography>
                                                <Typography variant="body1">
                                                    {viewSeller.kycVerifiedDate
                                                        ? new Date(viewSeller.kycVerifiedDate).toLocaleDateString('en-IN', {
                                                            year: 'numeric',
                                                            month: 'long',
                                                            day: 'numeric'
                                                        })
                                                        : 'N/A'}
                                                </Typography>
                                            </Grid>
                                            {viewSeller.adharFrontImage && (
                                                <Grid item xs={6} md={3}>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Aadhaar Documents
                                                    </Typography>
                                                    <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                                                        <Avatar
                                                            src={`${imageUrl}${viewSeller.adharFrontImage}`}
                                                            variant="rounded"
                                                            sx={{ width: 60, height: 40, cursor: 'pointer' }}
                                                            onClick={() => window.open(`${imageUrl}${viewSeller.adharFrontImage}`, '_blank')}
                                                        />
                                                        {viewSeller.adharBackImage && (
                                                            <Avatar
                                                                src={`${imageUrl}${viewSeller.adharBackImage}`}
                                                                variant="rounded"
                                                                sx={{ width: 60, height: 40, cursor: 'pointer' }}
                                                                onClick={() => window.open(`${imageUrl}${viewSeller.adharBackImage}`, '_blank')}
                                                            />
                                                        )}
                                                    </Stack>
                                                </Grid>
                                            )}
                                        </Grid>
                                    </Card>
                                </Grid>
                            </Grid>
                        )}
                    </DialogContent>

                    <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                        <Button onClick={handleCloseViewDialog} variant="outlined">
                            Close
                        </Button>
                        {viewSeller && getStatusAction(viewSeller.status).map((action, idx) => (
                            <Button
                                key={idx}
                                variant="contained"
                                color={action.color}
                                startIcon={<action.icon />}
                                onClick={() => {
                                    handleCloseViewDialog();
                                    handleOpenStatusDialog(viewSeller, action.status);
                                }}
                            >
                                {action.label}
                            </Button>
                        ))}
                    </DialogActions>
                </Dialog>

                {/* Status Update Confirmation Dialog */}
                <Dialog
                    open={openStatusDialog}
                    onClose={handleCloseStatusDialog}
                    maxWidth="xs"
                    fullWidth
                    PaperProps={{
                        sx: { borderRadius: 2 }
                    }}
                >
                    <DialogTitle sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        pb: 2
                    }}>
                        <Typography variant="h5" fontWeight={600} color={getStatusColor(newStatus)}>
                            Update Seller Status
                        </Typography>
                        <IconButton
                            onClick={handleCloseStatusDialog}
                            size="small"
                            sx={{ color: 'grey.500' }}
                        >
                            <CloseIcon />
                        </IconButton>
                    </DialogTitle>

                    <DialogContent sx={{ pt: 3 }}>
                        <Typography variant="body1">
                            Are you sure you want to change the status of <strong>{sellerToUpdate?.name}</strong> to <strong>{newStatus}</strong>?
                        </Typography>
                    </DialogContent>

                    <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                        <Button
                            onClick={handleCloseStatusDialog}
                            variant="outlined"
                            disabled={updating}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleUpdateStatus}
                            variant="contained"
                            color={getStatusColor(newStatus)}
                            disabled={updating}
                            startIcon={updating ? <CircularProgress size={18} color="inherit" /> : null}
                        >
                            {updating ? 'Updating...' : 'Confirm Update'}
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </PageContainer>
    );
};

export default Sellers;
