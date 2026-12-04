import React, { useState, useEffect, useCallback } from 'react';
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
    Alert,
    CircularProgress,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Snackbar,
    LinearProgress,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
    Search as SearchIcon,
    Home as HomeIcon,
    NavigateNext as NavigateNextIcon,
    FirstPage as FirstPageIcon,
    KeyboardArrowLeft,
    KeyboardArrowRight,
    LastPage as LastPageIcon,
    FileDownload as DownloadIcon,
    Refresh as RefreshIcon,
    FilterAltOff as ClearFilterIcon,
    ContentCopy as CopyIcon,
    ReceiptLong as ReceiptIcon,
    ShoppingCart as OrdersIcon,
    CurrencyRupee as CurrencyIcon,
    CheckCircle as CompletedIcon,
    HourglassEmpty as PendingIcon,
    LocalShipping as ShippingIcon,
    Cancel as CancelledIcon,
    Storefront as SellerIcon,
} from '@mui/icons-material';
import { IconEye, IconDownload } from '@tabler/icons-react';
import { useTheme, alpha } from '@mui/material/styles';
import axios from 'axios';

// components
import PageContainer from 'src/components/container/PageContainer';
import StyledIconButton from 'src/components/shared/StyledIconButton';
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
 * Order Reports Component
 */
const OrderReports = () => {
    const navigate = useNavigate();
    const theme = useTheme();

    // Data state
    const [reports, setReports] = useState([]);
    const [summary, setSummary] = useState({
        totalOrders: 0,
        pendingOrders: 0,
        deliveredOrders: 0,
        cancelledOrders: 0,
        completedPayments: 0,
        totalOrderValue: 0,
        totalCollected: 0,
    });
    const [pagination, setPagination] = useState({
        currentPage: 1,
        limit: 10,
        totalRecords: 0,
        totalPages: 0,
    });

    // UI state
    const [loading, setLoading] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [error, setError] = useState('');
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

    // Filter states
    const [searchQuery, setSearchQuery] = useState('');
    const [paymentStatus, setPaymentStatus] = useState('All');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [page, setPage] = useState(0); // MUI 0-indexed
    const [rowsPerPage, setRowsPerPage] = useState(10);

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
     * Fetch order reports from API
     */
    const fetchOrderReports = useCallback(async (targetPage = page, targetLimit = rowsPerPage) => {
        const token = getAuthToken();
        if (!token) return;

        setLoading(true);
        setError('');

        try {
            const params = new URLSearchParams();
            if (searchQuery.trim()) {
                params.append('search', searchQuery.trim());
            } else {
                params.append('search', '');
            }

            if (paymentStatus && paymentStatus !== 'All') {
                params.append('paymentStatus', paymentStatus);
            } else {
                params.append('paymentStatus', '');
            }

            if (fromDate) {
                params.append('fromDate', fromDate);
            } else {
                params.append('fromDate', '');
            }

            if (toDate) {
                params.append('toDate', toDate);
            } else {
                params.append('toDate', '');
            }

            params.append('page', (targetPage + 1).toString());
            params.append('limit', targetLimit.toString());

            const url = `${URLS.OrderReports}?${params.toString()}`;

            const response = await axios.post(
                url,
                {},
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                    },
                    timeout: 15000,
                }
            );

            if (response.data && response.data.success) {
                setReports(response.data.data || []);
                if (response.data.summary) {
                    setSummary(response.data.summary);
                }
                if (response.data.pagination) {
                    setPagination(response.data.pagination);
                }
            } else {
                setError(response.data?.message || 'Failed to fetch order reports');
            }
        } catch (err) {
            console.error('Fetch order reports error:', err);
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError(err.response?.data?.message || 'Failed to load order reports. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    }, [searchQuery, paymentStatus, fromDate, toDate, page, rowsPerPage]);

    // Initial load and filter change trigger
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchOrderReports(page, rowsPerPage);
        }, 350);

        return () => clearTimeout(timer);
    }, [searchQuery, paymentStatus, fromDate, toDate, page, rowsPerPage]);

    /**
     * Handlers for pagination
     */
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        const newLimit = parseInt(event.target.value, 10);
        setRowsPerPage(newLimit);
        setPage(0);
    };

    /**
     * Clear all filters
     */
    const handleClearFilters = () => {
        setSearchQuery('');
        setPaymentStatus('All');
        setFromDate('');
        setToDate('');
        setPage(0);
        setSnackbar({ open: true, message: 'Filters cleared', severity: 'info' });
    };

    /**
     * Copy to clipboard helper
     */
    const handleCopy = (text, label) => {
        if (!text) return;
        navigator.clipboard.writeText(text);
        setSnackbar({ open: true, message: `${label} copied to clipboard!`, severity: 'success' });
    };

    /**
     * Format currency (INR)
     */
    const formatPrice = (val) => {
        const num = Number(val) || 0;
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 2,
        }).format(num);
    };

    /**
     * Format date
     */
    const formatDate = (date, time) => {
        if (!date) return 'N/A';
        const formattedDate = new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
        return time ? `${formattedDate} at ${time}` : formattedDate;
    };

    /**
     * Status color mapping
     */
    const getOrderStatusColor = (status) => {
        switch (String(status).toLowerCase()) {
            case 'delivered': return 'success';
            case 'ontheway': return 'info';
            case 'pickedup': return 'primary';
            case 'pending': return 'warning';
            case 'cancelled': return 'error';
            case 'returned': return 'default';
            default: return 'default';
        }
    };

    const formatOrderStatusLabel = (status) => {
        if (!status) return 'Pending';
        switch (String(status).toLowerCase()) {
            case 'pending': return 'Pending';
            case 'pickedup': return 'Picked Up';
            case 'ontheway': return 'On The Way';
            case 'delivered': return 'Delivered';
            case 'cancelled': return 'Cancelled';
            case 'returned': return 'Returned';
            default: return status;
        }
    };

    const getPaymentStatusColor = (status) => {
        switch (String(status).toLowerCase()) {
            case 'completed': return 'success';
            case 'pending': return 'warning';
            case 'processing': return 'info';
            case 'failed': return 'error';
            default: return 'default';
        }
    };

    /**
     * Download Invoice
     */
    const handleDownloadInvoice = (invoicePath) => {
        if (!invoicePath) {
            setSnackbar({ open: true, message: 'Invoice not available for this order', severity: 'warning' });
            return;
        }
        const fullUrl = invoicePath.startsWith('http')
            ? invoicePath
            : `${imageUrl}${invoicePath}`;
        window.open(fullUrl, '_blank');
    };

    /**
     * Export reports to CSV using backend export API
     */
    const handleExportCSV = async () => {
        const token = getAuthToken();
        if (!token) return;

        setExporting(true);
        setSnackbar({ open: true, message: 'Generating order reports export...', severity: 'info' });

        try {
            const params = new URLSearchParams();
            if (searchQuery.trim()) {
                params.append('search', searchQuery.trim());
            } else {
                params.append('search', '');
            }

            if (paymentStatus && paymentStatus !== 'All') {
                params.append('paymentStatus', paymentStatus);
            } else {
                params.append('paymentStatus', '');
            }

            if (fromDate) {
                params.append('fromDate', fromDate);
            } else {
                params.append('fromDate', '');
            }

            if (toDate) {
                params.append('toDate', toDate);
            } else {
                params.append('toDate', '');
            }

            const url = `${URLS.ExportOrderReports}?${params.toString()}`;

            const response = await axios.post(
                url,
                {},
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                    },
                    timeout: 30000,
                }
            );

            if (response.data && response.data.success) {
                const exportData = response.data.data || [];
                if (exportData.length === 0) {
                    setSnackbar({ open: true, message: 'No records found to export', severity: 'warning' });
                    return;
                }

                const headers = [
                    'Order Number',
                    'Order Date',
                    'Order Time',
                    'Buyer Name',
                    'Buyer Phone',
                    'Buyer Email',
                    'Seller Name',
                    'Product Name',
                    'Product Listing Price (INR)',
                    'Service Charges (INR)',
                    'Transaction Charges (INR)',
                    'Delivery Charges (INR)',
                    'Total Amount (INR)',
                    'Order Status',
                    'Transaction Status',
                    'Razorpay Order ID',
                    'Transaction ID',
                ];

                const rows = exportData.map((r) => [
                    `"${r.orderNumber || ''}"`,
                    `"${r.orderDate || ''}"`,
                    `"${r.orderTime || ''}"`,
                    `"${(r.buyerName || '').replace(/"/g, '""')}"`,
                    `"${r.buyerPhone || ''}"`,
                    `"${r.buyerEmail || ''}"`,
                    `"${(r.sellerName || '').replace(/"/g, '""')}"`,
                    `"${(r.productName || '').replace(/"/g, '""')}"`,
                    `"${r.productListingPrice || 0}"`,
                    `"${r.serviceCharges || 0}"`,
                    `"${r.transactionCharges || 0}"`,
                    `"${r.deliveryCharges || 0}"`,
                    `"${r.totalAmount || 0}"`,
                    `"${r.orderStatus || ''}"`,
                    `"${r.transactionStatus || ''}"`,
                    `"${r.razorpayOrderId || ''}"`,
                    `"${r.transactionId || ''}"`,
                ]);

                const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
                const encodedUri = encodeURI(csvContent);
                const link = document.createElement('a');
                link.setAttribute('href', encodedUri);
                link.setAttribute('download', `Order_Reports_${new Date().toISOString().slice(0, 10)}.csv`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);

                setSnackbar({
                    open: true,
                    message: `Successfully exported ${exportData.length} order report records!`,
                    severity: 'success',
                });
            } else {
                setSnackbar({
                    open: true,
                    message: response.data?.message || 'Failed to export order reports',
                    severity: 'error',
                });
            }
        } catch (err) {
            console.error('Export error:', err);
            setSnackbar({
                open: true,
                message: err.response?.data?.message || 'Failed to export order reports',
                severity: 'error',
            });
        } finally {
            setExporting(false);
        }
    };

    return (
        <PageContainer title="Order Reports" description="Comprehensive order reports and financial summary">
            <Box sx={{ minHeight: '100vh', py: 3 }}>
                {/* Breadcrumb Navigation */}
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
                                transition: 'color 0.2s',
                            }}
                            onClick={() => navigate('/')}
                        >
                            <HomeIcon sx={{ mr: 0.5 }} fontSize="small" />
                            Home
                        </Link>
                        <Typography color="text.secondary">Reports</Typography>
                        <Typography sx={{ display: 'flex', alignItems: 'center', color: 'text.primary', fontWeight: 600 }}>
                            Order Reports
                        </Typography>
                    </Breadcrumbs>
                </Box>

                {/* Hero Header Card */}
                <Card
                    elevation={0}
                    sx={{
                        borderRadius: 3,
                        border: '1px solid',
                        borderColor: 'divider',
                        mb: 3,
                        p: 2.5,
                        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.light, 0.4)} 0%, ${alpha(
                            theme.palette.background.paper,
                            1
                        )} 100%)`,
                    }}
                >
                    <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                            <Box
                                sx={{
                                    p: 1.2,
                                    borderRadius: 2,
                                    bgcolor: 'primary.main',
                                    color: 'white',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <ReceiptIcon fontSize="medium" />
                            </Box>
                            <Box>
                                <Stack direction="row" spacing={1} alignItems="center">
                                    <Typography variant="h4" fontWeight={700}>
                                        Order Reports
                                    </Typography>
                                    <Chip
                                        label={`${pagination.totalRecords || 0} Records`}
                                        size="small"
                                        color="primary"
                                        variant="filled"
                                        sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                                    />
                                </Stack>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                                    Comprehensive overview of orders, revenue collection, and fulfillment status
                                </Typography>
                            </Box>
                        </Stack>

                        <Stack direction="row" spacing={1.5} alignItems="center">
                            <Button
                                variant="outlined"
                                color="primary"
                                startIcon={<RefreshIcon />}
                                onClick={() => fetchOrderReports(page, rowsPerPage)}
                                disabled={loading}
                                sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                            >
                                Refresh
                            </Button>
                            <Button
                                variant="contained"
                                color="primary"
                                startIcon={exporting ? <CircularProgress size={16} color="inherit" /> : <DownloadIcon />}
                                onClick={handleExportCSV}
                                disabled={loading || exporting}
                                sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600, boxShadow: 2 }}
                            >
                                {exporting ? 'Exporting...' : 'Export CSV'}
                            </Button>
                        </Stack>
                    </Box>
                </Card>

                {/* KPI Metric Summary Cards */}
                <Grid container spacing={2.5} sx={{ mb: 3 }}>
                    {/* Total Orders */}
                    <Grid size={{ xs: 12, sm: 6, md: 3, lg: 1.71 }}>
                        <Card
                            elevation={0}
                            sx={{
                                p: 2,
                                borderRadius: 2.5,
                                border: '1px solid',
                                borderColor: 'divider',
                                bgcolor: 'background.paper',
                                transition: 'transform 0.2s',
                                '&:hover': { transform: 'translateY(-3px)', boxShadow: theme.shadows[3] },
                            }}
                        >
                            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                                <Box>
                                    <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                        Total Orders
                                    </Typography>
                                    <Typography variant="h4" fontWeight={700} sx={{ mt: 0.5, color: 'text.primary' }}>
                                        {summary.totalOrders || 0}
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 1, borderRadius: 2, bgcolor: alpha(theme.palette.primary.main, 0.1), color: 'primary.main' }}>
                                    <OrdersIcon fontSize="small" />
                                </Box>
                            </Stack>
                        </Card>
                    </Grid>

                    {/* Total Order Value */}
                    <Grid size={{ xs: 12, sm: 6, md: 3, lg: 1.71 }}>
                        <Card
                            elevation={0}
                            sx={{
                                p: 2,
                                borderRadius: 2.5,
                                border: '1px solid',
                                borderColor: 'divider',
                                bgcolor: 'background.paper',
                                transition: 'transform 0.2s',
                                '&:hover': { transform: 'translateY(-3px)', boxShadow: theme.shadows[3] },
                            }}
                        >
                            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                                <Box>
                                    <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                        Total Value
                                    </Typography>
                                    <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5, color: 'primary.main' }}>
                                        {formatPrice(summary.totalOrderValue)}
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 1, borderRadius: 2, bgcolor: alpha(theme.palette.info.main, 0.1), color: 'info.main' }}>
                                    <CurrencyIcon fontSize="small" />
                                </Box>
                            </Stack>
                        </Card>
                    </Grid>

                    {/* Total Collected */}
                    <Grid size={{ xs: 12, sm: 6, md: 3, lg: 1.71 }}>
                        <Card
                            elevation={0}
                            sx={{
                                p: 2,
                                borderRadius: 2.5,
                                border: '1px solid',
                                borderColor: 'divider',
                                bgcolor: 'background.paper',
                                transition: 'transform 0.2s',
                                '&:hover': { transform: 'translateY(-3px)', boxShadow: theme.shadows[3] },
                            }}
                        >
                            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                                <Box>
                                    <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                        Collected
                                    </Typography>
                                    <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5, color: 'success.main' }}>
                                        {formatPrice(summary.totalCollected)}
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 1, borderRadius: 2, bgcolor: alpha(theme.palette.success.main, 0.1), color: 'success.main' }}>
                                    <CompletedIcon fontSize="small" />
                                </Box>
                            </Stack>
                        </Card>
                    </Grid>

                    {/* Completed Payments */}
                    <Grid size={{ xs: 12, sm: 6, md: 3, lg: 1.71 }}>
                        <Card
                            elevation={0}
                            sx={{
                                p: 2,
                                borderRadius: 2.5,
                                border: '1px solid',
                                borderColor: 'divider',
                                bgcolor: 'background.paper',
                                transition: 'transform 0.2s',
                                '&:hover': { transform: 'translateY(-3px)', boxShadow: theme.shadows[3] },
                            }}
                        >
                            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                                <Box>
                                    <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                        Completed Payments
                                    </Typography>
                                    <Typography variant="h4" fontWeight={700} sx={{ mt: 0.5, color: 'success.dark' }}>
                                        {summary.completedPayments || 0}
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 1, borderRadius: 2, bgcolor: alpha(theme.palette.success.main, 0.1), color: 'success.main' }}>
                                    <CompletedIcon fontSize="small" />
                                </Box>
                            </Stack>
                        </Card>
                    </Grid>

                    {/* Pending Orders */}
                    <Grid size={{ xs: 12, sm: 6, md: 3, lg: 1.71 }}>
                        <Card
                            elevation={0}
                            sx={{
                                p: 2,
                                borderRadius: 2.5,
                                border: '1px solid',
                                borderColor: 'divider',
                                bgcolor: 'background.paper',
                                transition: 'transform 0.2s',
                                '&:hover': { transform: 'translateY(-3px)', boxShadow: theme.shadows[3] },
                            }}
                        >
                            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                                <Box>
                                    <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                        Pending Orders
                                    </Typography>
                                    <Typography variant="h4" fontWeight={700} sx={{ mt: 0.5, color: 'warning.main' }}>
                                        {summary.pendingOrders || 0}
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 1, borderRadius: 2, bgcolor: alpha(theme.palette.warning.main, 0.1), color: 'warning.main' }}>
                                    <PendingIcon fontSize="small" />
                                </Box>
                            </Stack>
                        </Card>
                    </Grid>

                    {/* Delivered Orders */}
                    <Grid size={{ xs: 12, sm: 6, md: 3, lg: 1.71 }}>
                        <Card
                            elevation={0}
                            sx={{
                                p: 2,
                                borderRadius: 2.5,
                                border: '1px solid',
                                borderColor: 'divider',
                                bgcolor: 'background.paper',
                                transition: 'transform 0.2s',
                                '&:hover': { transform: 'translateY(-3px)', boxShadow: theme.shadows[3] },
                            }}
                        >
                            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                                <Box>
                                    <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                        Delivered
                                    </Typography>
                                    <Typography variant="h4" fontWeight={700} sx={{ mt: 0.5, color: 'info.main' }}>
                                        {summary.deliveredOrders || 0}
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 1, borderRadius: 2, bgcolor: alpha(theme.palette.info.main, 0.1), color: 'info.main' }}>
                                    <ShippingIcon fontSize="small" />
                                </Box>
                            </Stack>
                        </Card>
                    </Grid>

                    {/* Cancelled Orders */}
                    <Grid size={{ xs: 12, sm: 6, md: 3, lg: 1.71 }}>
                        <Card
                            elevation={0}
                            sx={{
                                p: 2,
                                borderRadius: 2.5,
                                border: '1px solid',
                                borderColor: 'divider',
                                bgcolor: 'background.paper',
                                transition: 'transform 0.2s',
                                '&:hover': { transform: 'translateY(-3px)', boxShadow: theme.shadows[3] },
                            }}
                        >
                            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                                <Box>
                                    <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                        Cancelled
                                    </Typography>
                                    <Typography variant="h4" fontWeight={700} sx={{ mt: 0.5, color: 'error.main' }}>
                                        {summary.cancelledOrders || 0}
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 1, borderRadius: 2, bgcolor: alpha(theme.palette.error.main, 0.1), color: 'error.main' }}>
                                    <CancelledIcon fontSize="small" />
                                </Box>
                            </Stack>
                        </Card>
                    </Grid>
                </Grid>

                {/* Filter and Search Card */}
                <Card
                    elevation={0}
                    sx={{
                        borderRadius: 2.5,
                        border: '1px solid',
                        borderColor: 'divider',
                        mb: 3,
                        p: 2,
                    }}
                >
                    <Grid container spacing={2} alignItems="center">
                        {/* Search Input */}
                        <Grid size={{ xs: 12, sm: 6, md: 3.5 }}>
                            <TextField
                                fullWidth
                                size="small"
                                placeholder="Search by Order #, Buyer, Seller, Product..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setPage(0);
                                }}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon fontSize="small" color="action" />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Grid>

                        {/* Payment Status Dropdown */}
                        <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
                            <FormControl fullWidth size="small">
                                <InputLabel id="payment-status-label">Payment Status</InputLabel>
                                <Select
                                    labelId="payment-status-label"
                                    value={paymentStatus}
                                    label="Payment Status"
                                    onChange={(e) => {
                                        setPaymentStatus(e.target.value);
                                        setPage(0);
                                    }}
                                >
                                    <MenuItem value="All">All Payment Statuses</MenuItem>
                                    <MenuItem value="completed">Completed</MenuItem>
                                    <MenuItem value="pending">Pending</MenuItem>
                                    <MenuItem value="processing">Processing</MenuItem>
                                    <MenuItem value="failed">Failed</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>

                        {/* From Date */}
                        <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                            <TextField
                                fullWidth
                                size="small"
                                type="date"
                                label="From Date"
                                value={fromDate}
                                onChange={(e) => {
                                    setFromDate(e.target.value);
                                    setPage(0);
                                }}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>

                        {/* To Date */}
                        <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                            <TextField
                                fullWidth
                                size="small"
                                type="date"
                                label="To Date"
                                value={toDate}
                                onChange={(e) => {
                                    setToDate(e.target.value);
                                    setPage(0);
                                }}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>

                        {/* Clear Filters Button */}
                        <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                            <Button
                                fullWidth
                                variant="outlined"
                                color="secondary"
                                startIcon={<ClearFilterIcon />}
                                onClick={handleClearFilters}
                                sx={{ borderRadius: 2, height: 40, textTransform: 'none', fontWeight: 600 }}
                            >
                                Reset Filters
                            </Button>
                        </Grid>
                    </Grid>
                </Card>

                {/* Error Banner */}
                {error && (
                    <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setError('')}>
                        {error}
                    </Alert>
                )}

                {/* Data Table */}
                <TableContainer
                    component={Paper}
                    elevation={0}
                    sx={{
                        borderRadius: 3,
                        border: '1px solid',
                        borderColor: 'divider',
                        position: 'relative',
                        overflow: 'hidden',
                    }}
                >
                    {loading && (
                        <LinearProgress
                            sx={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                zIndex: 2,
                            }}
                        />
                    )}

                    <Table sx={{ minWidth: 1100 }} aria-label="order reports table">
                        <TableHead>
                            <TableRow
                                sx={{
                                    bgcolor: 'grey.100',
                                    '& th': {
                                        fontWeight: 700,
                                        fontSize: '0.813rem',
                                        letterSpacing: '0.3px',
                                        py: 1.5,
                                        color: 'text.primary',
                                        borderBottom: '2px solid',
                                        borderColor: 'divider',
                                    },
                                }}
                            >
                                <TableCell width="60" align="center">S.No</TableCell>
                                <TableCell width="140">Order Details</TableCell>
                                <TableCell width="180">Buyer Details</TableCell>
                                <TableCell width="140">Seller</TableCell>
                                <TableCell width="180">Product & Listing</TableCell>
                                <TableCell width="180">Financials & Charges</TableCell>
                                <TableCell width="120" align="center">Order Status</TableCell>
                                <TableCell width="130" align="center">Payment Status</TableCell>
                                <TableCell width="160">Transaction Ref</TableCell>
                                <TableCell width="110" align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {reports.length === 0 && !loading ? (
                                <TableRow>
                                    <TableCell colSpan={10} align="center" sx={{ py: 8 }}>
                                        <Box sx={{ maxWidth: 360, mx: 'auto', textAlign: 'center' }}>
                                            <OrdersIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1, opacity: 0.5 }} />
                                            <Typography variant="h6" color="text.primary" fontWeight={600} gutterBottom>
                                                No Order Reports Found
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {searchQuery || paymentStatus !== 'All' || fromDate || toDate
                                                    ? 'Try adjusting your search criteria or date filters.'
                                                    : 'There are currently no order report records available.'}
                                            </Typography>
                                            {(searchQuery || paymentStatus !== 'All' || fromDate || toDate) && (
                                                <Button
                                                    variant="outlined"
                                                    size="small"
                                                    onClick={handleClearFilters}
                                                    sx={{ mt: 2, borderRadius: 2, textTransform: 'none' }}
                                                >
                                                    Clear All Filters
                                                </Button>
                                            )}
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                reports.map((order, index) => {
                                    const serialNumber = page * rowsPerPage + index + 1;
                                    const effectiveOrderId = order.orderId || order._id;

                                    return (
                                        <TableRow
                                            key={order._id || index}
                                            hover
                                            sx={{
                                                '&:nth-of-type(odd)': { bgcolor: alpha(theme.palette.grey[50], 0.7) },
                                                '&:hover': { bgcolor: alpha(theme.palette.primary.light, 0.15) },
                                                transition: 'background-color 0.15s ease',
                                            }}
                                        >
                                            {/* S.No */}
                                            <TableCell align="center">
                                                <Typography variant="body2" color="text.secondary" fontWeight={500}>
                                                    {serialNumber}
                                                </Typography>
                                            </TableCell>

                                            {/* Order Details */}
                                            <TableCell>
                                                <Tooltip title="Click to view full order details" arrow placement="top">
                                                    <Typography
                                                        variant="subtitle2"
                                                        fontWeight={700}
                                                        color="primary.main"
                                                        sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
                                                        onClick={() => navigate(`/orders/${effectiveOrderId}`)}
                                                    >
                                                        {order.orderNumber || 'N/A'}
                                                    </Typography>
                                                </Tooltip>
                                                <Typography variant="caption" color="text.secondary" display="block">
                                                    {formatDate(order.orderDate, order.orderTime)}
                                                </Typography>
                                            </TableCell>

                                            {/* Buyer Info */}
                                            <TableCell>
                                                <Typography variant="body2" fontWeight={600}>
                                                    {order.buyerName || 'N/A'}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" display="block">
                                                    {order.buyerPhone || '—'}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" display="block" sx={{ wordBreak: 'break-all' }}>
                                                    {order.buyerEmail || '—'}
                                                </Typography>
                                            </TableCell>

                                            {/* Seller */}
                                            <TableCell>
                                                <Stack direction="row" spacing={0.75} alignItems="center">
                                                    <SellerIcon sx={{ fontSize: 16, color: 'action.active' }} />
                                                    <Typography variant="body2" fontWeight={500}>
                                                        {order.sellerName || 'N/A'}
                                                    </Typography>
                                                </Stack>
                                            </TableCell>

                                            {/* Product */}
                                            <TableCell>
                                                <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 160 }} title={order.productName}>
                                                    {order.productName || 'N/A'}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" display="block">
                                                    Listing: {formatPrice(order.productListingPrice)}
                                                </Typography>
                                            </TableCell>

                                            {/* Financials & Charges */}
                                            <TableCell>
                                                <Typography variant="subtitle2" fontWeight={700} color="success.main">
                                                    {formatPrice(order.totalAmount)}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" display="block">
                                                    Service: ₹{order.serviceCharges || 0} | Txn: ₹{order.transactionCharges || 0}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" display="block">
                                                    Delivery: ₹{order.deliveryCharges || 0}
                                                </Typography>
                                            </TableCell>

                                            {/* Order Status */}
                                            <TableCell align="center">
                                                <Chip
                                                    label={formatOrderStatusLabel(order.orderStatus)}
                                                    color={getOrderStatusColor(order.orderStatus)}
                                                    size="small"
                                                    sx={{
                                                        fontWeight: 700,
                                                        fontSize: '0.725rem',
                                                        borderRadius: '6px',
                                                    }}
                                                />
                                            </TableCell>

                                            {/* Payment / Transaction Status */}
                                            <TableCell align="center">
                                                <Chip
                                                    label={order.transactionStatus || 'pending'}
                                                    color={getPaymentStatusColor(order.transactionStatus)}
                                                    size="small"
                                                    variant="outlined"
                                                    sx={{
                                                        textTransform: 'capitalize',
                                                        fontWeight: 700,
                                                        fontSize: '0.725rem',
                                                        borderRadius: '6px',
                                                    }}
                                                />
                                            </TableCell>

                                            {/* Transaction Reference */}
                                            <TableCell>
                                                {order.razorpayOrderId && (
                                                    <Stack direction="row" spacing={0.5} alignItems="center">
                                                        <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 100 }} title={order.razorpayOrderId}>
                                                            {order.razorpayOrderId}
                                                        </Typography>
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleCopy(order.razorpayOrderId, 'Razorpay Order ID')}
                                                            sx={{ p: 0.2 }}
                                                        >
                                                            <CopyIcon sx={{ fontSize: 13 }} />
                                                        </IconButton>
                                                    </Stack>
                                                )}
                                                {order.transactionId && (
                                                    <Stack direction="row" spacing={0.5} alignItems="center">
                                                        <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 100 }} title={order.transactionId}>
                                                            Txn: {order.transactionId}
                                                        </Typography>
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleCopy(order.transactionId, 'Transaction ID')}
                                                            sx={{ p: 0.2 }}
                                                        >
                                                            <CopyIcon sx={{ fontSize: 13 }} />
                                                        </IconButton>
                                                    </Stack>
                                                )}
                                                {!order.razorpayOrderId && !order.transactionId && (
                                                    <Typography variant="caption" color="text.disabled">
                                                        —
                                                    </Typography>
                                                )}
                                            </TableCell>

                                            {/* Actions */}
                                            <TableCell align="center">
                                                <Stack direction="row" spacing={0.5} justifyContent="center">
                                                    <Tooltip title="View Order Details" arrow>
                                                        <StyledIconButton
                                                            size="small"
                                                            color="info"
                                                            onClick={() => navigate(`/orders/${effectiveOrderId}`)}
                                                        >
                                                            <IconEye size="18" stroke={1.5} />
                                                        </StyledIconButton>
                                                    </Tooltip>

                                                    {order.invoice && (
                                                        <Tooltip title="Download Invoice" arrow>
                                                            <StyledIconButton
                                                                size="small"
                                                                color="success"
                                                                onClick={() => handleDownloadInvoice(order.invoice)}
                                                            >
                                                                <IconDownload size="18" stroke={1.5} />
                                                            </StyledIconButton>
                                                        </Tooltip>
                                                    )}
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
                                    colSpan={10}
                                    count={pagination.totalRecords || 0}
                                    rowsPerPage={rowsPerPage}
                                    page={page}
                                    onPageChange={handleChangePage}
                                    onRowsPerPageChange={handleChangeRowsPerPage}
                                    ActionsComponent={TablePaginationActions}
                                    sx={{
                                        borderTop: '1px solid',
                                        borderColor: 'divider',
                                        py: 1,
                                    }}
                                />
                            </TableRow>
                        </TableFooter>
                    </Table>
                </TableContainer>

                {/* Feedback Toast */}
                <Snackbar
                    open={snackbar.open}
                    autoHideDuration={3000}
                    onClose={() => setSnackbar({ ...snackbar, open: false })}
                    message={snackbar.message}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                />
            </Box>
        </PageContainer>
    );
};

export default OrderReports;
