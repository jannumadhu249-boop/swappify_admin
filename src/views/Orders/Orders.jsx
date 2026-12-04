import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Card,
    CardContent,
    Typography,
    TextField,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    Chip,
    Stack,
    Tooltip,
    InputAdornment,
    TablePagination,
    TableFooter,
    Breadcrumbs,
    Link,
    Tabs,
    Tab,
    Alert,
    CircularProgress,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Divider,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Snackbar,
    Avatar,
} from '@mui/material';
import {
    Search as SearchIcon,
    Home as HomeIcon,
    NavigateNext as NavigateNextIcon,
    FirstPage as FirstPageIcon,
    KeyboardArrowLeft,
    KeyboardArrowRight,
    LastPage as LastPageIcon,
    Visibility as VisibilityIcon,
    ShoppingCart as OrderIcon,
    Download as DownloadIcon,
    Close as CloseIcon,
    LocalShipping as ShippingIcon,
} from '@mui/icons-material';
import { IconEye, IconDownload, IconTruckDelivery } from '@tabler/icons-react';
import StyledIconButton from 'src/components/shared/StyledIconButton';
import { useTheme } from '@mui/material/styles';
import axios from 'axios';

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

export const DELIVERY_STATUSES = [
    "pending",
    "pickedup",
    "ontheway",
    "delivered",
    "cancelled",
    "returned",
];

export const DELIVERY_STATUS_CONFIG = {
    pending: { label: 'Pending', color: 'warning' },
    pickedup: { label: 'Picked Up', color: 'primary' },
    ontheway: { label: 'On The Way', color: 'info' },
    delivered: { label: 'Delivered', color: 'success' },
    cancelled: { label: 'Cancelled', color: 'error' },
    returned: { label: 'Returned', color: 'default' },
};

/**
 * Format status label
 */
export const formatStatusLabel = (status) => {
    if (!status) return 'N/A';
    const key = String(status).toLowerCase();
    return DELIVERY_STATUS_CONFIG[key]?.label || status;
};

/**
 * Orders Component
 * 
 * Displays all orders with status filtering, search, and pagination
 */
const Orders = () => {
    const navigate = useNavigate();

    // Server state
    const [orders, setOrders] = useState([]);
    const [totalRecords, setTotalRecords] = useState(0);

    // UI state
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    // Search and pagination state
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // Assign delivery agent state
    const [assignModalOpen, setAssignModalOpen] = useState(false);
    const [selectedOrderForAssign, setSelectedOrderForAssign] = useState(null);
    const [selectedAgentId, setSelectedAgentId] = useState('');
    const [deliveryAgents, setDeliveryAgents] = useState([]);
    const [loadingAgents, setLoadingAgents] = useState(false);
    const [assigning, setAssigning] = useState(false);
    const [assignError, setAssignError] = useState('');
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    /**
     * Get authentication token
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
     * Debounce search input
     */
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchQuery);
        }, 400);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    /**
     * Fetches orders using getAdminOrderDetails API with server-side pagination & filters
     */
    const fetchOrders = async () => {
        const token = getAuthToken();
        if (!token) return;

        setLoading(true);
        setError('');

        try {
            const apiPage = page + 1;
            const apiLimit = rowsPerPage === -1 ? 1000 : rowsPerPage;
            const apiStatus = statusFilter === 'All' ? '' : statusFilter;
            const apiSearch = (debouncedSearch || '').trim();

            const params = new URLSearchParams({
                orderId: '',
                userId: '',
                search: apiSearch,
                status: apiStatus,
                page: String(apiPage),
                limit: String(apiLimit)
            });

            const url = `${URLS.GetAdminOrderDetails}?${params.toString()}`;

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

            if (response.data?.success) {
                const fetchedData = response.data.data || [];
                setOrders(fetchedData);
                const count = response.data.pagination?.totalRecords !== undefined
                    ? response.data.pagination.totalRecords
                    : fetchedData.length;
                setTotalRecords(count);
            } else {
                setError(response.data?.message || 'Failed to fetch orders');
                setOrders([]);
                setTotalRecords(0);
            }
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError('Failed to load orders');
            }
            console.error('Fetch orders error:', err);
        } finally {
            setLoading(false);
        }
    };

    /**
     * Trigger fetch when filters, pagination, or debounced search changes
     */
    useEffect(() => {
        fetchOrders();
    }, [page, rowsPerPage, statusFilter, debouncedSearch]);

    /**
     * Handle status filter change
     */
    const handleStatusFilterChange = (event, newValue) => {
        setStatusFilter(newValue);
        setPage(0);
    };

    /**
     * Handle search
     */
    const handleSearchChange = (event) => {
        setSearchQuery(event.target.value);
        setPage(0);
    };

    /**
     * Handle pagination
     */
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    /**
     * Navigate to order details
     */
    const handleViewOrder = (orderId) => {
        navigate(`/orders/${orderId}`);
    };

    /**
     * Download invoice
     */
    const handleDownloadInvoice = (invoicePath) => {
        if (!invoicePath) {
            alert('Invoice not available for this order');
            return;
        }
        const fullUrl = invoicePath.startsWith('http')
            ? invoicePath
            : `${imageUrl}${invoicePath}`;
        window.open(fullUrl, '_blank');
    };

    /**
     * Format price
     */
    const formatPrice = (price) => {
        const val = typeof price === 'string' ? parseFloat(price.replace(/,/g, '')) : Number(price);
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(isNaN(val) ? 0 : val);
    };

    /**
     * Get status color
     */
    const getStatusColor = (status) => {
        const key = status?.toLowerCase();
        return DELIVERY_STATUS_CONFIG[key]?.color || 'default';
    };

    /**
     * Format date and time
     */
    const formatDateTime = (date, time) => {
        if (!date) return 'N/A';
        try {
            const d = new Date(date);
            const formattedDate = isNaN(d.getTime())
                ? date
                : d.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                });
            return time ? `${formattedDate} at ${time}` : formattedDate;
        } catch {
            return date;
        }
    };

    /**
     * Fetch delivery agents for assignment
     */
    const fetchDeliveryAgents = async () => {
        const token = getAuthToken();
        if (!token) return;

        setLoadingAgents(true);
        setAssignError('');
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
                setDeliveryAgents(response.data.data || []);
            } else {
                setAssignError(response.data?.message || 'Failed to load delivery agents');
            }
        } catch (err) {
            console.error('Fetch agents error:', err);
            setAssignError('Failed to load delivery agents');
        } finally {
            setLoadingAgents(false);
        }
    };

    /**
     * Open assign modal
     */
    const handleOpenAssignModal = (order) => {
        setSelectedOrderForAssign(order);
        setSelectedAgentId(order.deliveryAgentId || '');
        setAssignError('');
        setAssignModalOpen(true);
        fetchDeliveryAgents();
    };

    /**
     * Handle confirm agent assignment
     */
    const handleConfirmAssign = async () => {
        if (!selectedAgentId) {
            setAssignError('Please select a delivery agent');
            return;
        }

        const token = getAuthToken();
        if (!token) return;

        setAssigning(true);
        setAssignError('');

        try {
            const response = await axios.post(
                URLS.AssignDeliveryAgent,
                {
                    orderId: selectedOrderForAssign._id,
                    deliveryAgentId: selectedAgentId,
                },
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    timeout: 10000,
                }
            );

            if (response.data?.success) {
                const updatedData = response.data.data;
                const assignedAgentObj = deliveryAgents.find((a) => a._id === selectedAgentId);

                // Update orders in place
                setOrders((prev) =>
                    prev.map((o) =>
                        o._id === selectedOrderForAssign._id
                            ? {
                                  ...o,
                                  deliveryAgentId: updatedData.deliveryAgentId || selectedAgentId,
                                  deliveryAgentName: updatedData.deliveryAgentName || assignedAgentObj?.name,
                                  deliveryAgentPhone: updatedData.deliveryAgentPhone || assignedAgentObj?.phone,
                                  status: updatedData.deliveryStatus || o.status,
                              }
                            : o
                    )
                );

                setSnackbar({
                    open: true,
                    message: response.data.message || 'Delivery agent assigned successfully',
                    severity: 'success',
                });
                setAssignModalOpen(false);
            } else {
                setAssignError(response.data?.message || 'Failed to assign agent');
            }
        } catch (err) {
            console.error('Assign agent error:', err);
            setAssignError(err.response?.data?.message || 'Failed to assign delivery agent');
        } finally {
            setAssigning(false);
        }
    };

    // Loading state
    if (loading && orders.length === 0) {
        return (
            <PageContainer title="Orders" description="Manage orders">
                <Box
                    display="flex"
                    justifyContent="center"
                    alignItems="center"
                    minHeight="60vh"
                    sx={{ bgcolor: 'grey.50' }}
                >
                    <CircularProgress size={60} />
                </Box>
            </PageContainer>
        );
    }

    return (
        <PageContainer title="Orders" description="Manage orders">
            <Box sx={{ minHeight: '100vh', py: 3 }}>
                {/* Breadcrumb */}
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
                            Orders
                        </Typography>
                    </Breadcrumbs>
                </Box>

                {/* Header Card */}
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
                            <Stack direction="row" spacing={1} alignItems="center">
                                <OrderIcon sx={{ fontSize: 20, color: 'primary.main' }} />
                                <Typography variant="h4" fontWeight={600}>
                                    Order Management
                                </Typography>
                                <Chip
                                    label={`${totalRecords} Orders`}
                                    size="small"
                                    color="primary"
                                    variant="outlined"
                                />
                            </Stack>

                            <TextField
                                size="small"
                                placeholder="Search orders..."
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

                {/* Error Alert */}
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
                        {error}
                    </Alert>
                )}

                {/* Status Filter Tabs */}
                <Card
                    elevation={0}
                    sx={{
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: 'divider',
                        mb: 2
                    }}
                >
                    <Tabs
                        value={statusFilter}
                        onChange={handleStatusFilterChange}
                        variant="scrollable"
                        scrollButtons="auto"
                        sx={{
                            px: 2,
                            '& .MuiTabs-flexContainer': {
                                gap: 1
                            }
                        }}
                    >
                        <Tab label="All Orders" value="All" />
                        {DELIVERY_STATUSES.map((status) => (
                            <Tab
                                key={status}
                                label={DELIVERY_STATUS_CONFIG[status]?.label || status}
                                value={status}
                            />
                        ))}
                    </Tabs>
                </Card>

                {/* Orders Table */}
                <TableContainer
                    component={Paper}
                    elevation={0}
                    sx={{
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: 'divider'
                    }}
                >
                    <Table sx={{ minWidth: 1000 }} aria-label="orders table">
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
                                <TableCell>Order ID</TableCell>
                                <TableCell>Date & Time</TableCell>
                                <TableCell>Customer</TableCell>
                                <TableCell>Seller</TableCell>
                                <TableCell width="100">Price</TableCell>
                                <TableCell width="120">Total</TableCell>
                                <TableCell width="120">Status</TableCell>
                                <TableCell width="130" align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {orders.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={9} align="center" sx={{ py: 8 }}>
                                        <Typography variant="body1" color="text.secondary">
                                            {searchQuery ? `No orders found matching "${searchQuery}"` : 'No orders found.'}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                orders.map((order, index) => (
                                    <TableRow
                                        key={order._id || index}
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
                                            <Typography variant="body2" fontWeight={600} color="primary.main">
                                                {order.orderUniqueId || order.orderNumber || order.orderId || order._id}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2">
                                                {formatDateTime(order.date || order.orderDate || order.logCreatedDate, order.time || order.orderTime)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" fontWeight={500}>
                                                {order.userName || order.buyerName || (order.userId && typeof order.userId === 'object' ? order.userId.name : (order.userId ? (typeof order.userId === 'string' && order.userId.length === 24 ? `User (${order.userId.slice(-6)})` : order.userId) : 'N/A'))}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                                {order.userMobile || order.buyerPhone || (order.userId && typeof order.userId === 'object' ? order.userId.phone : '')}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" fontWeight={500}>
                                                {order.sellerName || (order.sellerId && typeof order.sellerId === 'object' ? order.sellerId.name : (order.sellerId ? (typeof order.sellerId === 'string' && order.sellerId.length === 24 ? `Seller (${order.sellerId.slice(-6)})` : order.sellerId) : 'N/A'))}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                                {order.sellerMobile || order.sellerPhone || (order.sellerId && typeof order.sellerId === 'object' ? order.sellerId.phone : '')}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" fontWeight={500}>
                                                {formatPrice(order.price || order.productListingPrice || 0)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" fontWeight={700} color="success.main">
                                                {formatPrice(order.totalAmount || 0)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Stack spacing={0.5} alignItems="flex-start">
                                                <Chip
                                                    label={formatStatusLabel(order.status)}
                                                    color={getStatusColor(order.status)}
                                                    size="small"
                                                    sx={{
                                                        fontWeight: 600,
                                                        fontSize: '0.75rem'
                                                    }}
                                                />
                                                {order.deliveryAgentName ? (
                                                    <Tooltip title={`Delivery Agent: ${order.deliveryAgentName}${order.deliveryAgentPhone ? ` (${order.deliveryAgentPhone})` : ''} - Click to reassign`}>
                                                        <Chip
                                                            label={`Agent: ${order.deliveryAgentName}`}
                                                            size="small"
                                                            variant="outlined"
                                                            color="primary"
                                                            onClick={() => handleOpenAssignModal(order)}
                                                            sx={{ fontSize: '0.7rem', height: 20, cursor: 'pointer' }}
                                                        />
                                                    </Tooltip>
                                                ) : (
                                                    <Chip
                                                        label="+ Assign Agent"
                                                        size="small"
                                                        variant="outlined"
                                                        color="default"
                                                        onClick={() => handleOpenAssignModal(order)}
                                                        sx={{ fontSize: '0.68rem', height: 20, cursor: 'pointer', borderStyle: 'dashed' }}
                                                    />
                                                )}
                                            </Stack>
                                        </TableCell>
                                        <TableCell align="center">
                                            <Stack direction="row" spacing={0.5} justifyContent="center">
                                                <Tooltip title="View Details" arrow>
                                                    <StyledIconButton
                                                        size="small"
                                                        color="info"
                                                        onClick={() => handleViewOrder(order._id)}
                                                    >
                                                        <IconEye size="20" stroke={1.5} />
                                                    </StyledIconButton>
                                                </Tooltip>
                                                <Tooltip title={order.deliveryAgentName ? `Reassign Agent (${order.deliveryAgentName})` : "Assign Delivery Agent"} arrow>
                                                    <StyledIconButton
                                                        size="small"
                                                        color="warning"
                                                        onClick={() => handleOpenAssignModal(order)}
                                                    >
                                                        <IconTruckDelivery size="20" stroke={1.5} />
                                                    </StyledIconButton>
                                                </Tooltip>
                                                {order.invoice && (
                                                    <Tooltip title="Download Invoice" arrow>
                                                        <StyledIconButton
                                                            size="small"
                                                            color="success"
                                                            onClick={() => handleDownloadInvoice(order.invoice)}
                                                        >
                                                            <IconDownload size="20" stroke={1.5} />
                                                        </StyledIconButton>
                                                    </Tooltip>
                                                )}
                                            </Stack>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                        <TableFooter>
                            <TableRow>
                                <TablePagination
                                    rowsPerPageOptions={[5, 10, 25, 50]}
                                    colSpan={9}
                                    count={totalRecords}
                                    rowsPerPage={rowsPerPage}
                                    page={page}
                                    onPageChange={handleChangePage}
                                    onRowsPerPageChange={handleChangeRowsPerPage}
                                    ActionsComponent={TablePaginationActions}
                                />
                            </TableRow>
                        </TableFooter>
                    </Table>
                </TableContainer>

                {/* ASSIGN DELIVERY AGENT DIALOG */}
                <Dialog
                    open={assignModalOpen}
                    onClose={() => !assigning && setAssignModalOpen(false)}
                    maxWidth="xs"
                    fullWidth
                    PaperProps={{ sx: { borderRadius: 2 } }}
                >
                    <DialogTitle sx={{ m: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h6" fontWeight={700}>
                            Assign Delivery Agent
                        </Typography>
                        <IconButton
                            onClick={() => !assigning && setAssignModalOpen(false)}
                            disabled={assigning}
                            size="small"
                        >
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    </DialogTitle>
                    <Divider />
                    <DialogContent sx={{ p: 2.5 }}>
                        {assignError && (
                            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setAssignError('')}>
                                {assignError}
                            </Alert>
                        )}

                        {selectedOrderForAssign && (
                            <Box mb={2.5} p={1.5} sx={{ bgcolor: 'grey.50', borderRadius: 1.5, border: '1px solid', borderColor: 'divider' }}>
                                <Typography variant="caption" color="text.secondary" display="block">
                                    ORDER ID
                                </Typography>
                                <Typography variant="subtitle2" fontWeight={700} color="primary.main">
                                    #{selectedOrderForAssign.orderUniqueId || selectedOrderForAssign._id}
                                </Typography>
                                <Stack direction="row" justifyContent="space-between" mt={1}>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary" display="block">
                                            CUSTOMER
                                        </Typography>
                                        <Typography variant="body2" fontWeight={500}>
                                            {selectedOrderForAssign.userName || selectedOrderForAssign.buyerName || 'N/A'}
                                        </Typography>
                                    </Box>
                                    <Box textAlign="right">
                                        <Typography variant="caption" color="text.secondary" display="block">
                                            AMOUNT
                                        </Typography>
                                        <Typography variant="body2" fontWeight={700} color="success.main">
                                            {formatPrice(selectedOrderForAssign.totalAmount || 0)}
                                        </Typography>
                                    </Box>
                                </Stack>
                                {selectedOrderForAssign.deliveryAgentName && (
                                    <Box mt={1} pt={1} borderTop="1px dashed #e0e0e0">
                                        <Typography variant="caption" color="text.secondary">
                                            Currently Assigned To:{' '}
                                            <strong>{selectedOrderForAssign.deliveryAgentName}</strong>
                                            {selectedOrderForAssign.deliveryAgentPhone && ` (${selectedOrderForAssign.deliveryAgentPhone})`}
                                        </Typography>
                                    </Box>
                                )}
                            </Box>
                        )}

                        <FormControl fullWidth size="small" required>
                            <InputLabel id="select-agent-label">Select Delivery Agent</InputLabel>
                            <Select
                                labelId="select-agent-label"
                                id="select-agent"
                                value={selectedAgentId}
                                label="Select Delivery Agent"
                                onChange={(e) => {
                                    setSelectedAgentId(e.target.value);
                                    if (assignError) setAssignError('');
                                }}
                                disabled={loadingAgents || assigning}
                            >
                                {loadingAgents ? (
                                    <MenuItem disabled value="">
                                        <CircularProgress size={16} sx={{ mr: 1 }} /> Loading agents...
                                    </MenuItem>
                                ) : deliveryAgents.length === 0 ? (
                                    <MenuItem disabled value="">
                                        No delivery agents found
                                    </MenuItem>
                                ) : (
                                    deliveryAgents.map((agent) => (
                                        <MenuItem key={agent._id} value={agent._id}>
                                            <Box display="flex" alignItems="center" gap={1}>
                                                <Avatar
                                                    src={agent.profilePic ? (agent.profilePic.startsWith('http') ? agent.profilePic : `${imageUrl}${agent.profilePic.startsWith('/') ? agent.profilePic : `/${agent.profilePic}`}`) : ''}
                                                    sx={{ width: 24, height: 24, fontSize: '0.75rem' }}
                                                >
                                                    {agent.name?.charAt(0).toUpperCase()}
                                                </Avatar>
                                                <Typography variant="body2" fontWeight={500}>
                                                    {agent.name}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    ({agent.phone})
                                                </Typography>
                                            </Box>
                                        </MenuItem>
                                    ))
                                )}
                            </Select>
                        </FormControl>
                    </DialogContent>
                    <Divider />
                    <DialogActions sx={{ p: 2 }}>
                        <Button
                            variant="outlined"
                            color="inherit"
                            onClick={() => setAssignModalOpen(false)}
                            disabled={assigning}
                            size="small"
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={handleConfirmAssign}
                            disabled={assigning || !selectedAgentId || loadingAgents}
                            size="small"
                            startIcon={assigning ? <CircularProgress size={14} color="inherit" /> : <ShippingIcon />}
                            sx={{ fontWeight: 600 }}
                        >
                            {assigning ? 'Assigning...' : 'Assign Agent'}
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

export default Orders;
