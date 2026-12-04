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
    Avatar,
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
    ShoppingCart as OrdersIcon,
    CurrencyRupee as CurrencyIcon,
    CheckCircle as CompletedIcon,
    HourglassEmpty as PendingIcon,
    LocalShipping as ShippingIcon,
    Storefront as SellerIcon,
    Cancel as CancelledIcon,
    Visibility as VisibilityIcon,
} from '@mui/icons-material';
import { IconEye, IconDownload, IconBuildingStore } from '@tabler/icons-react';
import { useTheme, alpha } from '@mui/material/styles';
import axios from 'axios';

// components
import PageContainer from 'src/components/container/PageContainer';
import StyledIconButton from 'src/components/shared/StyledIconButton';
import { URLS } from 'src/Url';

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

const DELIVERY_STATUSES = [
    { value: 'All', label: 'All Statuses' },
    { value: 'pending', label: 'Pending' },
    { value: 'pickedup', label: 'Picked Up' },
    { value: 'ontheway', label: 'On The Way' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'cancelled', label: 'Cancelled' },
    { value: 'returned', label: 'Returned' },
];

/**
 * SellerWiseOrderReports Component
 */
const SellerWiseOrderReports = () => {
    const theme = useTheme();
    const navigate = useNavigate();

    // Data state
    const [reportData, setReportData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState(false);
    const [error, setError] = useState('');
    const [pagination, setPagination] = useState({
        totalRecords: 0,
        currentPage: 1,
        limit: 10,
        totalPages: 1,
    });

    // Filter states
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    // Pagination
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // Snackbar state
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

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
     * Debounce search input
     */
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchQuery);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    /**
     * Fetch Seller-wise report from API
     */
    const fetchReport = useCallback(
        async (targetPage = page, targetLimit = rowsPerPage) => {
            const token = getAuthToken();
            if (!token) return;

            setLoading(true);
            setError('');

            try {
                const params = new URLSearchParams();
                params.append('search', debouncedSearch.trim());
                params.append('status', statusFilter === 'All' ? '' : statusFilter);
                params.append('fromDate', fromDate || '');
                params.append('toDate', toDate || '');
                params.append('page', String(targetPage + 1));
                params.append('limit', String(targetLimit));

                const url = `${URLS.GetSellerWiseOrderReport}?${params.toString()}`;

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

                if (response.data?.success) {
                    setReportData(response.data.data || []);
                    if (response.data.pagination) {
                        setPagination(response.data.pagination);
                    } else {
                        setPagination((prev) => ({
                            ...prev,
                            totalRecords: response.data.data?.length || 0,
                            currentPage: targetPage + 1,
                            limit: targetLimit,
                        }));
                    }
                } else {
                    setError(response.data?.message || 'Failed to fetch seller-wise report');
                    setReportData([]);
                }
            } catch (err) {
                if (err.response?.status === 401) {
                    localStorage.clear();
                    navigate('/auth/login', { replace: true });
                } else {
                    setError(err.response?.data?.message || 'Error occurred while loading report');
                }
                console.error('Fetch seller wise report error:', err);
            } finally {
                setLoading(false);
            }
        },
        [debouncedSearch, statusFilter, fromDate, toDate, page, rowsPerPage]
    );

    useEffect(() => {
        fetchReport(page, rowsPerPage);
    }, [page, rowsPerPage, debouncedSearch, statusFilter, fromDate, toDate]);

    /**
     * Clear all filters
     */
    const handleClearFilters = () => {
        setSearchQuery('');
        setDebouncedSearch('');
        setStatusFilter('All');
        setFromDate('');
        setToDate('');
        setPage(0);
        setSnackbar({ open: true, message: 'Filters reset successfully', severity: 'info' });
    };

    /**
     * Export to CSV
     */
    const handleExportCSV = async () => {
        const token = getAuthToken();
        if (!token) return;

        setExporting(true);
        setSnackbar({ open: true, message: 'Generating Seller-wise report export...', severity: 'info' });

        try {
            const params = new URLSearchParams();
            params.append('search', debouncedSearch.trim());
            params.append('status', statusFilter === 'All' ? '' : statusFilter);
            params.append('fromDate', fromDate || '');
            params.append('toDate', toDate || '');

            const url = `${URLS.ExportSellerWiseOrderReport}?${params.toString()}`;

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

            if (response.data?.success) {
                const exportData = response.data.data || [];
                if (exportData.length === 0) {
                    setSnackbar({ open: true, message: 'No records found to export', severity: 'warning' });
                    return;
                }

                const headers = [
                    'Seller ID',
                    'Seller Name',
                    'Seller Email',
                    'Total Orders',
                    'Total Amount (INR)',
                    'Delivered Orders',
                    'Picked Up Orders',
                    'On The Way Orders',
                    'Pending Orders',
                    'Cancelled Orders',
                    'Returned Orders',
                ];

                const rows = exportData.map((r) => [
                    `"${r.sellerId || ''}"`,
                    `"${(r.name || 'N/A').replace(/"/g, '""')}"`,
                    `"${(r.email || 'N/A').replace(/"/g, '""')}"`,
                    r.totalOrders ?? 0,
                    r.totalAmount ?? 0,
                    r.deliveredOrders ?? 0,
                    r.pickedupOrders ?? 0,
                    r.onthewayOrders ?? 0,
                    r.pendingOrders ?? 0,
                    r.cancelledOrders ?? 0,
                    r.returnedOrders ?? 0,
                ]);

                const csvContent =
                    'data:text/csv;charset=utf-8,\uFEFF' +
                    [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
                const encodedUri = encodeURI(csvContent);
                const link = document.createElement('a');
                link.setAttribute('href', encodedUri);
                link.setAttribute('download', `Seller_Wise_Order_Report_${new Date().toISOString().slice(0, 10)}.csv`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);

                setSnackbar({
                    open: true,
                    message: `Exported ${exportData.length} seller report records successfully!`,
                    severity: 'success',
                });
            } else {
                setSnackbar({
                    open: true,
                    message: response.data?.message || 'Failed to export seller-wise report',
                    severity: 'error',
                });
            }
        } catch (err) {
            console.error('Export seller report error:', err);
            setSnackbar({
                open: true,
                message: err.response?.data?.message || 'Failed to export report',
                severity: 'error',
            });
        } finally {
            setExporting(false);
        }
    };

    /**
     * Copy text helper
     */
    const copyToClipboard = (text, label) => {
        if (!text) return;
        navigator.clipboard.writeText(text);
        setSnackbar({ open: true, message: `${label} copied to clipboard!`, severity: 'success' });
    };

    /**
     * Price formatter
     */
    const formatPrice = (price) => {
        const val = typeof price === 'string' ? parseFloat(price.replace(/,/g, '')) : Number(price);
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(isNaN(val) ? 0 : val);
    };

    // Calculate aggregated metrics from currently loaded page or records
    const totalOrdersCount = reportData.reduce((acc, curr) => acc + (Number(curr.totalOrders) || 0), 0);
    const totalRevenueSum = reportData.reduce((acc, curr) => acc + (Number(curr.totalAmount) || 0), 0);
    const deliveredCount = reportData.reduce((acc, curr) => acc + (Number(curr.deliveredOrders) || 0), 0);
    const inTransitCount = reportData.reduce((acc, curr) => acc + (Number(curr.pickedupOrders) || 0) + (Number(curr.onthewayOrders) || 0), 0);
    const pendingCount = reportData.reduce((acc, curr) => acc + (Number(curr.pendingOrders) || 0), 0);
    const cancelledCount = reportData.reduce((acc, curr) => acc + (Number(curr.cancelledOrders) || 0) + (Number(curr.returnedOrders) || 0), 0);

    return (
        <PageContainer title="Seller Wise Order Reports" description="Seller-wise order volume and fulfillment summary">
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
                        <Typography color="text.secondary">Reports</Typography>
                        <Typography sx={{ display: 'flex', alignItems: 'center', color: 'text.primary', fontWeight: 600 }}>
                            Seller Wise Reports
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
                        background: `linear-gradient(135deg, ${alpha(theme.palette.secondary.light, 0.35)} 0%, ${alpha(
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
                                    bgcolor: 'secondary.main',
                                    color: 'white',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <IconBuildingStore size={28} />
                            </Box>
                            <Box>
                                <Stack direction="row" spacing={1} alignItems="center">
                                    <Typography variant="h4" fontWeight={700}>
                                        Seller Wise Order Reports
                                    </Typography>
                                    <Chip
                                        label={`${pagination.totalRecords || 0} Sellers`}
                                        size="small"
                                        color="secondary"
                                        variant="filled"
                                        sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                                    />
                                </Stack>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                                    Analyze orders and revenue generated across individual sellers
                                </Typography>
                            </Box>
                        </Stack>

                        <Stack direction="row" spacing={1.5} alignItems="center">
                            <Button
                                variant="outlined"
                                color="primary"
                                startIcon={<RefreshIcon />}
                                onClick={() => fetchReport(page, rowsPerPage)}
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

                {/* KPI Summary Cards */}
                <Grid container spacing={2} sx={{ mb: 3 }}>
                    {/* Total Sellers */}
                    <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
                        <Card elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                                <Box>
                                    <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                        Total Sellers
                                    </Typography>
                                    <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5 }}>
                                        {pagination.totalRecords || 0}
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 1, borderRadius: 1.5, bgcolor: alpha(theme.palette.secondary.main, 0.1), color: 'secondary.main' }}>
                                    <SellerIcon fontSize="small" />
                                </Box>
                            </Stack>
                        </Card>
                    </Grid>

                    {/* Total Orders */}
                    <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
                        <Card elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                                <Box>
                                    <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                        Total Orders
                                    </Typography>
                                    <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5 }}>
                                        {totalOrdersCount}
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 1, borderRadius: 1.5, bgcolor: alpha(theme.palette.info.main, 0.1), color: 'info.main' }}>
                                    <OrdersIcon fontSize="small" />
                                </Box>
                            </Stack>
                        </Card>
                    </Grid>

                    {/* Total Amount */}
                    <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
                        <Card elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                                <Box>
                                    <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                        Total Revenue
                                    </Typography>
                                    <Typography variant="h5" fontWeight={700} color="success.main" sx={{ mt: 0.5 }}>
                                        {formatPrice(totalRevenueSum)}
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 1, borderRadius: 1.5, bgcolor: alpha(theme.palette.success.main, 0.1), color: 'success.main' }}>
                                    <CurrencyIcon fontSize="small" />
                                </Box>
                            </Stack>
                        </Card>
                    </Grid>

                    {/* Delivered Orders */}
                    <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
                        <Card elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                                <Box>
                                    <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                        Delivered
                                    </Typography>
                                    <Typography variant="h5" fontWeight={700} color="success.dark" sx={{ mt: 0.5 }}>
                                        {deliveredCount}
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 1, borderRadius: 1.5, bgcolor: alpha(theme.palette.success.main, 0.1), color: 'success.dark' }}>
                                    <CompletedIcon fontSize="small" />
                                </Box>
                            </Stack>
                        </Card>
                    </Grid>

                    {/* In Transit */}
                    <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
                        <Card elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                                <Box>
                                    <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                        In Transit
                                    </Typography>
                                    <Typography variant="h5" fontWeight={700} color="info.main" sx={{ mt: 0.5 }}>
                                        {inTransitCount}
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 1, borderRadius: 1.5, bgcolor: alpha(theme.palette.info.main, 0.1), color: 'info.main' }}>
                                    <ShippingIcon fontSize="small" />
                                </Box>
                            </Stack>
                        </Card>
                    </Grid>

                    {/* Pending / Issues */}
                    <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
                        <Card elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                                <Box>
                                    <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                        Pending / Cancelled
                                    </Typography>
                                    <Typography variant="h5" fontWeight={700} color="warning.main" sx={{ mt: 0.5 }}>
                                        {pendingCount} / {cancelledCount}
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 1, borderRadius: 1.5, bgcolor: alpha(theme.palette.warning.main, 0.1), color: 'warning.main' }}>
                                    <PendingIcon fontSize="small" />
                                </Box>
                            </Stack>
                        </Card>
                    </Grid>
                </Grid>

                {/* Filter Controls Card */}
                <Card elevation={0} sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider', mb: 3 }}>
                    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                        <Grid container spacing={2} alignItems="center">
                            {/* Search */}
                            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4 }}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    placeholder="Search by seller name, email, or seller ID..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <SearchIcon fontSize="small" color="action" />
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                            </Grid>

                            {/* Status Filter */}
                            <Grid size={{ xs: 12, sm: 6, md: 2.5, lg: 2.5 }}>
                                <FormControl fullWidth size="small">
                                    <InputLabel id="seller-status-filter-label">Order Status</InputLabel>
                                    <Select
                                        labelId="seller-status-filter-label"
                                        id="seller-status-filter"
                                        value={statusFilter}
                                        label="Order Status"
                                        onChange={(e) => {
                                            setStatusFilter(e.target.value);
                                            setPage(0);
                                        }}
                                    >
                                        {DELIVERY_STATUSES.map((st) => (
                                            <MenuItem key={st.value} value={st.value}>
                                                {st.label}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>

                            {/* From Date */}
                            <Grid size={{ xs: 12, sm: 6, md: 2, lg: 2 }}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    type="date"
                                    label="From Date"
                                    InputLabelProps={{ shrink: true }}
                                    value={fromDate}
                                    onChange={(e) => {
                                        setFromDate(e.target.value);
                                        setPage(0);
                                    }}
                                />
                            </Grid>

                            {/* To Date */}
                            <Grid size={{ xs: 12, sm: 6, md: 2, lg: 2 }}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    type="date"
                                    label="To Date"
                                    InputLabelProps={{ shrink: true }}
                                    value={toDate}
                                    onChange={(e) => {
                                        setToDate(e.target.value);
                                        setPage(0);
                                    }}
                                />
                            </Grid>

                            {/* Clear Filters */}
                            <Grid size={{ xs: 12, sm: 6, md: 1.5, lg: 1.5 }}>
                                <Button
                                    fullWidth
                                    variant="outlined"
                                    color="secondary"
                                    startIcon={<ClearFilterIcon />}
                                    onClick={handleClearFilters}
                                    sx={{ height: 40, textTransform: 'none', borderRadius: 1.5 }}
                                >
                                    Reset
                                </Button>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>

                {/* Error Alert */}
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
                        {error}
                    </Alert>
                )}

                {/* Loading Bar */}
                {loading && <LinearProgress sx={{ mb: 1, borderRadius: 1 }} />}

                {/* Reports Table */}
                <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
                    <Table sx={{ minWidth: 950 }} aria-label="seller wise order reports table">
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
                                <TableCell>Seller Details</TableCell>
                                <TableCell width="120" align="center">Total Orders</TableCell>
                                <TableCell width="140" align="right">Total Revenue</TableCell>
                                <TableCell align="center">Fulfillment Status Breakdown</TableCell>
                                <TableCell width="100" align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {reportData.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                                        <Typography variant="body1" color="text.secondary">
                                            {loading ? 'Loading report data...' : 'No seller order reports found matching the criteria.'}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                reportData.map((row, index) => {
                                    const sellerName = row.name || (row.sellerId ? `Seller (${row.sellerId.slice(-6)})` : 'N/A');
                                    const sellerEmail = row.email || 'N/A';

                                    return (
                                        <TableRow
                                            key={row.sellerId || index}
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
                                                        sx={{
                                                            width: 40,
                                                            height: 40,
                                                            bgcolor: 'secondary.light',
                                                            color: 'secondary.main',
                                                            fontWeight: 700,
                                                        }}
                                                    >
                                                        {sellerName.charAt(0).toUpperCase()}
                                                    </Avatar>
                                                    <Box>
                                                        <Typography variant="subtitle2" fontWeight={600} color="text.primary">
                                                            {sellerName}
                                                        </Typography>
                                                        <Typography variant="caption" color="text.secondary" display="block">
                                                            {sellerEmail}
                                                        </Typography>
                                                        {row.sellerId && (
                                                            <Stack direction="row" spacing={0.5} alignItems="center">
                                                                <Typography variant="caption" color="text.disabled" sx={{ fontFamily: 'monospace' }}>
                                                                    ID: {row.sellerId}
                                                                </Typography>
                                                                <Tooltip title="Copy Seller ID">
                                                                    <IconButton
                                                                        size="small"
                                                                        sx={{ p: 0.2 }}
                                                                        onClick={() => copyToClipboard(row.sellerId, 'Seller ID')}
                                                                    >
                                                                        <CopyIcon sx={{ fontSize: 13 }} />
                                                                    </IconButton>
                                                                </Tooltip>
                                                            </Stack>
                                                        )}
                                                    </Box>
                                                </Stack>
                                            </TableCell>

                                            <TableCell align="center">
                                                <Chip
                                                    label={`${row.totalOrders || 0} Orders`}
                                                    size="small"
                                                    color="secondary"
                                                    variant="outlined"
                                                    sx={{ fontWeight: 700, fontSize: '0.75rem' }}
                                                />
                                            </TableCell>

                                            <TableCell align="right">
                                                <Typography variant="body2" fontWeight={700} color="success.main">
                                                    {formatPrice(row.totalAmount || 0)}
                                                </Typography>
                                            </TableCell>

                                            <TableCell align="center">
                                                <Stack direction="row" spacing={0.75} justifyContent="center" flexWrap="wrap" useFlexGap>
                                                    {row.deliveredOrders > 0 && (
                                                        <Chip
                                                            label={`Delivered: ${row.deliveredOrders}`}
                                                            size="small"
                                                            color="success"
                                                            sx={{ fontSize: '0.68rem', height: 22, fontWeight: 600 }}
                                                        />
                                                    )}
                                                    {row.onthewayOrders > 0 && (
                                                        <Chip
                                                            label={`On The Way: ${row.onthewayOrders}`}
                                                            size="small"
                                                            color="info"
                                                            sx={{ fontSize: '0.68rem', height: 22, fontWeight: 600 }}
                                                        />
                                                    )}
                                                    {row.pickedupOrders > 0 && (
                                                        <Chip
                                                            label={`Picked Up: ${row.pickedupOrders}`}
                                                            size="small"
                                                            color="primary"
                                                            variant="outlined"
                                                            sx={{ fontSize: '0.68rem', height: 22, fontWeight: 600 }}
                                                        />
                                                    )}
                                                    {row.pendingOrders > 0 && (
                                                        <Chip
                                                            label={`Pending: ${row.pendingOrders}`}
                                                            size="small"
                                                            color="warning"
                                                            sx={{ fontSize: '0.68rem', height: 22, fontWeight: 600 }}
                                                        />
                                                    )}
                                                    {row.cancelledOrders > 0 && (
                                                        <Chip
                                                            label={`Cancelled: ${row.cancelledOrders}`}
                                                            size="small"
                                                            color="error"
                                                            sx={{ fontSize: '0.68rem', height: 22, fontWeight: 600 }}
                                                        />
                                                    )}
                                                    {row.returnedOrders > 0 && (
                                                        <Chip
                                                            label={`Returned: ${row.returnedOrders}`}
                                                            size="small"
                                                            color="default"
                                                            sx={{ fontSize: '0.68rem', height: 22, fontWeight: 600 }}
                                                        />
                                                    )}
                                                    {row.deliveredOrders === 0 &&
                                                        row.onthewayOrders === 0 &&
                                                        row.pickedupOrders === 0 &&
                                                        row.pendingOrders === 0 &&
                                                        row.cancelledOrders === 0 &&
                                                        row.returnedOrders === 0 && (
                                                            <Typography variant="caption" color="text.secondary">
                                                                No breakdown available
                                                            </Typography>
                                                        )}
                                                </Stack>
                                            </TableCell>

                                            <TableCell align="center">
                                                <Tooltip title="View User Details" arrow>
                                                    <StyledIconButton
                                                        size="small"
                                                        color="info"
                                                        onClick={() => row.sellerId && navigate(`/users/${row.sellerId}`)}
                                                    >
                                                        <IconEye size="18" stroke={1.5} />
                                                    </StyledIconButton>
                                                </Tooltip>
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
                                    count={pagination.totalRecords || 0}
                                    rowsPerPage={rowsPerPage}
                                    page={page}
                                    onPageChange={(e, newPage) => setPage(newPage)}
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

                {/* Snackbar */}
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

export default SellerWiseOrderReports;
