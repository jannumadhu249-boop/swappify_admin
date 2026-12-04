import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Card,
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
    AccountBalanceWallet as WalletIcon,
    CurrencyRupee as CurrencyIcon,
    CheckCircle as CompletedIcon,
    HourglassEmpty as PendingIcon,
    Sync as ProcessingIcon,
    ErrorOutline as FailedIcon,
    ShoppingCart as OrdersIcon,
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
 * Payment Reports Component
 */
const PaymentReports = () => {
    const navigate = useNavigate();
    const theme = useTheme();

    // Data state
    const [reports, setReports] = useState([]);
    const [summary, setSummary] = useState({
        totalOrders: 0,
        completedPayments: 0,
        pendingPayments: 0,
        processingPayments: 0,
        failedPayments: 0,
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
     * Fetch payment reports from API
     */
    const fetchPaymentReports = useCallback(async (targetPage = page, targetLimit = rowsPerPage) => {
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

            const url = `${URLS.PaymentReports}?${params.toString()}`;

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
                setError(response.data?.message || 'Failed to fetch payment reports');
            }
        } catch (err) {
            console.error('Fetch payment reports error:', err);
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError(err.response?.data?.message || 'Failed to load payment reports. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    }, [searchQuery, paymentStatus, fromDate, toDate, page, rowsPerPage]);

    // Initial load and filter change trigger
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchPaymentReports(page, rowsPerPage);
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
    const formatDate = (date) => {
        if (!date) return 'N/A';
        try {
            return new Date(date).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
            });
        } catch {
            return date;
        }
    };

    const formatDateTime = (isoDate) => {
        if (!isoDate) return 'N/A';
        try {
            const d = new Date(isoDate);
            return d.toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
            });
        } catch {
            return isoDate;
        }
    };

    /**
     * Status color mapping
     */
    const getPaymentStatusColor = (status) => {
        switch (String(status).toLowerCase()) {
            case 'completed': return 'success';
            case 'pending': return 'warning';
            case 'processing': return 'info';
            case 'failed': return 'error';
            default: return 'default';
        }
    };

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

    /**
     * Download Invoice
     */
    const handleDownloadInvoice = (invoicePath) => {
        if (!invoicePath) {
            setSnackbar({ open: true, message: 'Invoice not available for this payment record', severity: 'warning' });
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
        setSnackbar({ open: true, message: 'Generating payment reports export...', severity: 'info' });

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

            const url = `${URLS.ExportPaymentReports}?${params.toString()}`;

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
                    setSnackbar({ open: true, message: 'No payment records found to export', severity: 'warning' });
                    return;
                }

                const headers = [
                    'Order Number',
                    'Order Date',
                    'Buyer Name',
                    'Buyer Email',
                    'Product Name',
                    'Listing Price (INR)',
                    'Service Charges (INR)',
                    'Transaction Charges (INR)',
                    'Delivery Charges (INR)',
                    'Total Amount (INR)',
                    'Amount Paid (INR)',
                    'Payment Status',
                    'Order Status',
                    'Razorpay Order ID',
                    'Transaction ID',
                    'Log Date',
                ];

                const rows = exportData.map((r) => [
                    `"${r.orderNumber || ''}"`,
                    `"${r.orderDate || ''}"`,
                    `"${(r.buyerName || '').replace(/"/g, '""')}"`,
                    `"${r.buyerEmail || ''}"`,
                    `"${(r.productName || '').replace(/"/g, '""')}"`,
                    `"${r.productListingPrice || 0}"`,
                    `"${r.serviceCharges || 0}"`,
                    `"${r.transactionCharges || 0}"`,
                    `"${r.deliveryCharges || 0}"`,
                    `"${r.totalAmount || 0}"`,
                    `"${r.amountPaid || 0}"`,
                    `"${r.paymentStatus || ''}"`,
                    `"${r.orderStatus || ''}"`,
                    `"${r.razorpayOrderId || ''}"`,
                    `"${r.transactionId || ''}"`,
                    `"${r.logCreatedDate || ''}"`,
                ]);

                const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
                const encodedUri = encodeURI(csvContent);
                const link = document.createElement('a');
                link.setAttribute('href', encodedUri);
                link.setAttribute('download', `Payment_Reports_${new Date().toISOString().slice(0, 10)}.csv`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);

                setSnackbar({
                    open: true,
                    message: `Successfully exported ${exportData.length} payment report records!`,
                    severity: 'success',
                });
            } else {
                setSnackbar({
                    open: true,
                    message: response.data?.message || 'Failed to export payment reports',
                    severity: 'error',
                });
            }
        } catch (err) {
            console.error('Export error:', err);
            setSnackbar({
                open: true,
                message: err.response?.data?.message || 'Failed to export payment reports',
                severity: 'error',
            });
        } finally {
            setExporting(false);
        }
    };

    return (
        <PageContainer title="Payment Reports" description="Detailed payment collection and transaction reports">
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
                            Payment Reports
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
                        background: `linear-gradient(135deg, ${alpha(theme.palette.success.light, 0.35)} 0%, ${alpha(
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
                                    bgcolor: 'success.main',
                                    color: 'white',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <WalletIcon fontSize="medium" />
                            </Box>
                            <Box>
                                <Stack direction="row" spacing={1} alignItems="center">
                                    <Typography variant="h4" fontWeight={700}>
                                        Payment Reports
                                    </Typography>
                                    <Chip
                                        label={`${pagination.totalRecords || 0} Records`}
                                        size="small"
                                        color="success"
                                        variant="filled"
                                        sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                                    />
                                </Stack>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                                    Track payment settlements, transaction gateways, and collection analytics
                                </Typography>
                            </Box>
                        </Stack>

                        <Stack direction="row" spacing={1.5} alignItems="center">
                            <Button
                                variant="outlined"
                                color="primary"
                                startIcon={<RefreshIcon />}
                                onClick={() => fetchPaymentReports(page, rowsPerPage)}
                                disabled={loading}
                                sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                            >
                                Refresh
                            </Button>
                            <Button
                                variant="contained"
                                color="success"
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
                    {/* Total Collected */}
                    <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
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
                                        Total 
                                    </Typography>
                                    <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5, color: 'success.main' }}>
                                        {formatPrice(summary.totalCollected)}
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 1, borderRadius: 2, bgcolor: alpha(theme.palette.success.main, 0.1), color: 'success.main' }}>
                                    <CurrencyIcon fontSize="small" />
                                </Box>
                            </Stack>
                        </Card>
                    </Grid>

                    {/* Total Orders */}
                    <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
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

                    {/* Completed Payments */}
                    <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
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
                                        Completed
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

                    {/* Pending Payments */}
                    <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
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
                                        Pending
                                    </Typography>
                                    <Typography variant="h4" fontWeight={700} sx={{ mt: 0.5, color: 'warning.main' }}>
                                        {summary.pendingPayments || 0}
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 1, borderRadius: 2, bgcolor: alpha(theme.palette.warning.main, 0.1), color: 'warning.main' }}>
                                    <PendingIcon fontSize="small" />
                                </Box>
                            </Stack>
                        </Card>
                    </Grid>

                    {/* Processing Payments */}
                    <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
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
                                        Processing
                                    </Typography>
                                    <Typography variant="h4" fontWeight={700} sx={{ mt: 0.5, color: 'info.main' }}>
                                        {summary.processingPayments || 0}
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 1, borderRadius: 2, bgcolor: alpha(theme.palette.info.main, 0.1), color: 'info.main' }}>
                                    <ProcessingIcon fontSize="small" />
                                </Box>
                            </Stack>
                        </Card>
                    </Grid>

                    {/* Failed Payments */}
                    <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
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
                                        Failed
                                    </Typography>
                                    <Typography variant="h4" fontWeight={700} sx={{ mt: 0.5, color: 'error.main' }}>
                                        {summary.failedPayments || 0}
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 1, borderRadius: 2, bgcolor: alpha(theme.palette.error.main, 0.1), color: 'error.main' }}>
                                    <FailedIcon fontSize="small" />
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
                                placeholder="Search by Order #, Buyer, Product, Txn ID..."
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
                                <InputLabel id="payment-status-filter-label">Payment Status</InputLabel>
                                <Select
                                    labelId="payment-status-filter-label"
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

                    <Table sx={{ minWidth: 1100 }} aria-label="payment reports table">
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
                                <TableCell width="140">Order # & Date</TableCell>
                                <TableCell width="170">Buyer Details</TableCell>
                                <TableCell width="170">Product</TableCell>
                                <TableCell width="140">Total Amount</TableCell>
                                <TableCell width="140">Amount Paid</TableCell>
                                {/* <TableCell width="170">Fee Breakdown</TableCell> */}
                                <TableCell width="130" align="center">Payment Status</TableCell>
                                <TableCell width="120" align="center">Order Status</TableCell>
                                <TableCell width="160">Gateway / Txn ID</TableCell>
                                <TableCell width="110" align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {reports.length === 0 && !loading ? (
                                <TableRow>
                                    <TableCell colSpan={11} align="center" sx={{ py: 8 }}>
                                        <Box sx={{ maxWidth: 360, mx: 'auto', textAlign: 'center' }}>
                                            <WalletIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1, opacity: 0.5 }} />
                                            <Typography variant="h6" color="text.primary" fontWeight={600} gutterBottom>
                                                No Payment Reports Found
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {searchQuery || paymentStatus !== 'All' || fromDate || toDate
                                                    ? 'Try adjusting your search query or filter options.'
                                                    : 'There are currently no payment report records available.'}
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
                                reports.map((payment, index) => {
                                    const serialNumber = page * rowsPerPage + index + 1;
                                    const effectiveOrderId = payment.orderId || payment._id;

                                    return (
                                        <TableRow
                                            key={payment._id || index}
                                            hover
                                            sx={{
                                                '&:nth-of-type(odd)': { bgcolor: alpha(theme.palette.grey[50], 0.7) },
                                                '&:hover': { bgcolor: alpha(theme.palette.success.light, 0.12) },
                                                transition: 'background-color 0.15s ease',
                                            }}
                                        >
                                            {/* S.No */}
                                            <TableCell align="center">
                                                <Typography variant="body2" color="text.secondary" fontWeight={500}>
                                                    {serialNumber}
                                                </Typography>
                                            </TableCell>

                                            {/* Order # & Date */}
                                            <TableCell>
                                                <Tooltip title="Click to view full order details" arrow placement="top">
                                                    <Typography
                                                        variant="subtitle2"
                                                        fontWeight={700}
                                                        color="primary.main"
                                                        sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
                                                        onClick={() => navigate(`/orders/${effectiveOrderId}`)}
                                                    >
                                                        {payment.orderNumber || 'N/A'}
                                                    </Typography>
                                                </Tooltip>
                                                <Typography variant="caption" color="text.secondary" display="block">
                                                    {formatDate(payment.orderDate)}
                                                </Typography>
                                                {/* {payment.logCreatedDate && (
                                                    <Typography variant="caption" color="text.disabled" display="block" sx={{ fontSize: '0.675rem' }}>
                                                        Logged: {formatDateTime(payment.logCreatedDate)}
                                                    </Typography>
                                                )} */}
                                            </TableCell>

                                            {/* Buyer Info */}
                                            <TableCell>
                                                <Typography variant="body2" fontWeight={600}>
                                                    {payment.buyerName || 'N/A'}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" display="block" sx={{ wordBreak: 'break-all' }}>
                                                    {payment.buyerEmail || '—'}
                                                </Typography>
                                            </TableCell>

                                            {/* Product */}
                                            <TableCell>
                                                <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 150 }} title={payment.productName}>
                                                    {payment.productName || 'N/A'}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" display="block">
                                                    Listing: {formatPrice(payment.productListingPrice)}
                                                </Typography>
                                            </TableCell>

                                            {/* Total Amount */}
                                            <TableCell>
                                                <Typography variant="subtitle2" fontWeight={700} color="text.primary">
                                                    {formatPrice(payment.totalAmount)}
                                                </Typography>
                                            </TableCell>

                                            {/* Amount Paid */}
                                            <TableCell>
                                                <Typography
                                                    variant="subtitle2"
                                                    fontWeight={700}
                                                    color={Number(payment.amountPaid) > 0 ? 'success.main' : 'warning.main'}
                                                >
                                                    {formatPrice(payment.amountPaid)}
                                                </Typography>
                                            </TableCell>

                                            {/* Fee Breakdown */}
                                            {/* <TableCell>
                                                <Typography variant="caption" color="text.secondary" display="block">
                                                    Service: ₹{payment.serviceCharges || 0}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" display="block">
                                                    Gateway: ₹{payment.transactionCharges || 0}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" display="block">
                                                    Delivery: ₹{payment.deliveryCharges || 0}
                                                </Typography>
                                            </TableCell> */}

                                            {/* Payment Status */}
                                            <TableCell align="center">
                                                <Chip
                                                    label={payment.paymentStatus || 'pending'}
                                                    color={getPaymentStatusColor(payment.paymentStatus)}
                                                    size="small"
                                                    sx={{
                                                        textTransform: 'capitalize',
                                                        fontWeight: 700,
                                                        fontSize: '0.725rem',
                                                        borderRadius: '6px',
                                                    }}
                                                />
                                            </TableCell>

                                            {/* Order Status */}
                                            <TableCell align="center">
                                                <Chip
                                                    label={formatOrderStatusLabel(payment.orderStatus)}
                                                    color={getOrderStatusColor(payment.orderStatus)}
                                                    size="small"
                                                    variant="outlined"
                                                    sx={{
                                                        fontWeight: 700,
                                                        fontSize: '0.725rem',
                                                        borderRadius: '6px',
                                                    }}
                                                />
                                            </TableCell>

                                            {/* Gateway Details */}
                                            <TableCell>
                                                {payment.razorpayOrderId && (
                                                    <Stack direction="row" spacing={0.5} alignItems="center">
                                                        <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 100 }} title={payment.razorpayOrderId}>
                                                            {payment.razorpayOrderId}
                                                        </Typography>
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleCopy(payment.razorpayOrderId, 'Razorpay Order ID')}
                                                            sx={{ p: 0.2 }}
                                                        >
                                                            <CopyIcon sx={{ fontSize: 13 }} />
                                                        </IconButton>
                                                    </Stack>
                                                )}
                                                {payment.transactionId && (
                                                    <Stack direction="row" spacing={0.5} alignItems="center">
                                                        <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 100 }} title={payment.transactionId}>
                                                            Txn: {payment.transactionId}
                                                        </Typography>
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleCopy(payment.transactionId, 'Transaction ID')}
                                                            sx={{ p: 0.2 }}
                                                        >
                                                            <CopyIcon sx={{ fontSize: 13 }} />
                                                        </IconButton>
                                                    </Stack>
                                                )}
                                                {!payment.razorpayOrderId && !payment.transactionId && (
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

                                                    {payment.invoice && (
                                                        <Tooltip title="Download Invoice" arrow>
                                                            <StyledIconButton
                                                                size="small"
                                                                color="success"
                                                                onClick={() => handleDownloadInvoice(payment.invoice)}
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
                                    colSpan={11}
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

export default PaymentReports;
