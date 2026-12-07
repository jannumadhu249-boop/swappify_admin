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
    FormControl,
    InputLabel,
    Select,
    MenuItem,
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
    People as CustomersIcon,
    Person as PersonIcon,
    Email as EmailIcon,
    Phone as PhoneIcon,
    LocationOn as LocationIcon,
    CalendarToday as CalendarIcon,
    Block as BlockIcon,
    CheckCircle as CheckCircleIcon,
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
 * Provides first, previous, next, and last page navigation buttons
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
 * Customers Component
 * 
 * Manages all users/customers with view and status update capabilities
 * 
 * State Management:
 * - Server cache: customers (data from API)
 * - UI state: loading, updating, error, success
 * - Pagination: page, rowsPerPage
 * - Search: searchQuery
 * - Dialogs: viewCustomer, statusDialog
 */
const Customers = () => {
    const navigate = useNavigate();

    // Server state - data fetched from API
    const [customers, setCustomers] = useState([]);

    // Search and pagination state
    const [searchQuery, setSearchQuery] = useState('');
    const [kycStatusFilter, setKycStatusFilter] = useState('all');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // Status update dialog state
    const [openStatusDialog, setOpenStatusDialog] = useState(false);
    const [customerToUpdate, setCustomerToUpdate] = useState(null);
    const [newStatus, setNewStatus] = useState('');

    // UI states
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    /**
     * Get authentication token from localStorage
     * Redirects to login if token is missing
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
     * Fetch customers on component mount
     */
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchCustomers();
        }, 500);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    /**
     * Filter customers when search query changes
     * Searches across userUniqueId, name, email, phone
     */
    // Apply client-side KYC status filtering
    const filteredCustomers = kycStatusFilter === 'all' 
        ? customers 
        : customers.filter(customer => {
            const customerKycStatus = (customer.KycStatus || '').toLowerCase();
            return customerKycStatus === kycStatusFilter;
        });

    /**
     * Fetches all customers from API
     * Note: API accepts status and date filters, currently fetching all
     */
    const fetchCustomers = async () => {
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

            setCustomers(response?.data?.user || []);
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError('Failed to load customers');
            }
            console.error('Fetch customers error:', err);
        } finally {
            setLoading(false);
        }
    };

    /**
     * Opens status update confirmation dialog
     */
    const handleOpenStatusDialog = (customer, status) => {
        setCustomerToUpdate(customer);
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
        setCustomerToUpdate(null);
        setNewStatus('');
    };

    /**
     * Updates customer status (active/inactive/blocked)
     */
    const handleUpdateStatus = async () => {
        if (!customerToUpdate || !newStatus) return;

        const token = getAuthToken();
        if (!token) return;

        setUpdating(true);
        setError('');

        try {
            await axios.post(
                URLS.UpdateUserStatus,
                {
                    userId: customerToUpdate._id,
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

            setSuccess(`User status updated to ${newStatus} successfully`);
            await fetchCustomers();
            handleCloseStatusDialog();
            setTimeout(() => setSuccess(''), 5000);
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError(err?.response?.data?.message || 'Failed to update user status');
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
        setPage(0);
    };

    /**
     * Handles KYC status filter changes
     */
    const handleKycStatusFilterChange = (event) => {
        setKycStatusFilter(event.target.value);
        setPage(0);
    };

    /**
     * Handles pagination page change
     */
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    /**
     * Handles rows per page change
     */
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    /**
     * Get status color for chips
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
     * Get KYC status color
     */
    const getKycStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'verified': return 'success';
            case 'pending': return 'warning';
            case 'rejected': return 'error';
            default: return 'default';
        }
    };

    /**
     * Format KYC status display
     */
    const formatKycStatus = (status) => {
        if (!status) return 'Not Applied';
        return status.charAt(0).toUpperCase() + status.slice(1);
    };

    /**
     * Get status action button config
     */
    const getStatusAction = (currentStatus) => {
        switch (currentStatus) {
            case 'active':
                return [
                    { label: 'Set Inactive', icon: InactiveIcon, color: 'warning', status: 'inactive' },
                    { label: 'Block User', icon: BlockIcon, color: 'error', status: 'blocked' }
                ];
            case 'inactive':
                return [
                    { label: 'Activate User', icon: ActiveIcon, color: 'success', status: 'active' },
                    { label: 'Block User', icon: BlockIcon, color: 'error', status: 'blocked' }
                ];
            case 'blocked':
                return [
                    { label: 'Activate User', icon: ActiveIcon, color: 'success', status: 'active' }
                ];
            default:
                return [];
        }
    };

    // Calculate pagination
    const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredCustomers.length) : 0;
    const paginatedCustomers = rowsPerPage > 0
        ? filteredCustomers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
        : filteredCustomers;

    return (
        <PageContainer title="Customers" description="Manage customers">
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
                            Customers / Buyers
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
                    <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
                            <Stack direction="row" spacing={2} alignItems="center">
                                <CustomersIcon sx={{ fontSize: 32, color: 'primary.main' }} />
                                <Box>
                                    <Typography variant="h4" fontWeight={600}>
                                        Customers / Buyers
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                        Manage and monitor customer accounts
                                    </Typography>
                                </Box>
                            </Stack>

                            <Stack direction="row" spacing={1.5} flexWrap="wrap" alignItems="center">
                                <TextField
                                    size="small"
                                    placeholder="Search customers..."
                                    variant="outlined"
                                    value={searchQuery}
                                    onChange={handleSearchChange}
                                    sx={{
                                        minWidth: { xs: '100%', sm: 230 },
                                        '& .MuiOutlinedInput-root': {
                                            bgcolor: 'background.paper',
                                            borderRadius: 2,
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

                                <FormControl size="small" sx={{ minWidth: 145 }}>
                                    <InputLabel>KYC Status</InputLabel>
                                    <Select
                                        value={kycStatusFilter}
                                        label="KYC Status"
                                        onChange={handleKycStatusFilterChange}
                                        sx={{ borderRadius: 2, bgcolor: 'background.paper' }}
                                    >
                                        <MenuItem value="all">All Status</MenuItem>
                                        <MenuItem value="verified">Verified</MenuItem>
                                        <MenuItem value="pending">Pending</MenuItem>
                                        <MenuItem value="rejected">Rejected</MenuItem>
                                    </Select>
                                </FormControl>

                                <Chip
                                    label={`${filteredCustomers.length} Users`}
                                    size="small"
                                    color="primary"
                                    variant="outlined"
                                    sx={{ fontWeight: 600 }}
                                />
                            </Stack>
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

                {/* Customers Table */}
                <TableContainer
                    component={Paper}
                    elevation={0}
                    sx={{
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: 'divider'
                    }}
                >
                    <Table sx={{ minWidth: 1000 }} aria-label="customers table">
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
                                <TableCell>Customer</TableCell>
                                <TableCell>Contact</TableCell>
                                <TableCell width="100">KYC</TableCell>
                                <TableCell width="100">Status</TableCell>
                                <TableCell width="140">Joined Date</TableCell>
                                <TableCell width="150" align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {paginatedCustomers.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                                        {loading ? (
                                            <CircularProgress />
                                        ) : (
                                            <Typography variant="body1" color="text.secondary">
                                                {searchQuery ? `No customers found matching "${searchQuery}"` : 'No customers found.'}
                                            </Typography>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                paginatedCustomers.map((customer, index) => (
                                    <TableRow
                                        key={customer._id}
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
                                                src={customer.image ? `${imageUrl}${customer.image}` : null}
                                                alt={customer.name}
                                                sx={{ width: 45, height: 45 }}
                                            >
                                                {customer.name?.charAt(0) || 'U'}
                                            </Avatar>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body1" fontWeight={600}>
                                                {customer.name || 'N/A'}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {customer.userUniqueId}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2">
                                                {customer.email || 'N/A'}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {customer.phone}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={formatKycStatus(customer.KycStatus)}
                                                color={getKycStatusColor(customer.KycStatus)}
                                                size="small"
                                                sx={{
                                                    fontWeight: 600,
                                                    fontSize: '0.7rem'
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={customer.status}
                                                color={getStatusColor(customer.status)}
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
                                                {customer.logCreatedDate
                                                    ? new Date(customer.logCreatedDate).toLocaleDateString()
                                                    : '-'}
                                            </Typography>
                                        </TableCell>
                                        <TableCell align="center">
                                            <Stack direction="row" spacing={1} justifyContent="center">
                                                <Tooltip title="View Details" arrow>
                                                    <StyledIconButton
                                                        size="small"
                                                        color="info"
                                                        onClick={() => navigate(`/users/${customer._id}`)}
                                                    >
                                                        <IconEye size="20" stroke={1.5} />
                                                    </StyledIconButton>
                                                </Tooltip>
                                                {getStatusAction(customer.status).map((action, idx) => (
                                                    <Tooltip key={idx} title={action.label} arrow>
                                                        <StyledIconButton
                                                            size="small"
                                                            color={action.color}
                                                            onClick={() => handleOpenStatusDialog(customer, action.status)}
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
                                    <TableCell colSpan={8} />
                                </TableRow>
                            )}
                        </TableBody>
                        <TableFooter>
                            <TableRow>
                                <TablePagination
                                    rowsPerPageOptions={[5, 10, 25, { label: 'All', value: -1 }]}
                                    colSpan={8}
                                    count={filteredCustomers.length}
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
                            Update User Status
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
                            Are you sure you want to change the status of <strong>{customerToUpdate?.name}</strong> to <strong>{newStatus}</strong>?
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

export default Customers;
