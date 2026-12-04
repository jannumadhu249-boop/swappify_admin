import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Box,
    Typography,
    Button,
    Grid,
    Stack,
    Chip,
    Divider,
    Avatar,
    Breadcrumbs,
    Link,
    Alert,
    CircularProgress,
    Paper,
    useTheme,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    IconButton,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Snackbar,
    Tooltip,
} from '@mui/material';
import {
    Home as HomeIcon,
    NavigateNext as NavigateNextIcon,
    Download as DownloadIcon,
    ArrowBack as ArrowBackIcon,
    LocalShipping as ShippingIcon,
    Email as EmailIcon,
    Phone as PhoneIcon,
    Verified as VerifiedIcon,
    AccessTime as TimeIcon,
    Person as PersonIcon,
    Close as CloseIcon,
    Edit as EditIcon,
    History as HistoryIcon,
} from '@mui/icons-material';
import axios from 'axios';

// components
import PageContainer from 'src/components/container/PageContainer';
import { URLS, imageUrl } from 'src/Url';

/**
 * OrderDetails Component
 * Refactored for Invoice Style Layout & Single Product Mapping
 */
const OrderDetails = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const theme = useTheme();

    // Server state
    const [orderData, setOrderData] = useState(null);
    const [address, setAddress] = useState(null);
    const [seller, setSeller] = useState(null);
    const [customer, setCustomer] = useState(null);
    const [payment, setPayment] = useState(null);

    // UI states
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Assign Agent state
    const [assignModalOpen, setAssignModalOpen] = useState(false);
    const [selectedAgentId, setSelectedAgentId] = useState('');
    const [deliveryAgents, setDeliveryAgents] = useState([]);
    const [loadingAgents, setLoadingAgents] = useState(false);
    const [assigning, setAssigning] = useState(false);
    const [assignError, setAssignError] = useState('');

    // Update Status state
    const [statusModalOpen, setStatusModalOpen] = useState(false);
    const [newStatus, setNewStatus] = useState('');
    const [statusNote, setStatusNote] = useState('');
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [statusError, setStatusError] = useState('');

    // Snackbar state
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const getAuthToken = () => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/auth/login', { replace: true });
            return null;
        }
        return token;
    };

    useEffect(() => {
        if (orderId) {
            fetchOrderDetails();
        }
    }, [orderId]);

    const fetchOrderDetails = async () => {
        const token = getAuthToken();
        if (!token) return;

        setLoading(true);
        setError('');

        try {
            const response = await axios.post(
                URLS.GetOrderById,
                { orderId },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                    },
                    timeout: 10000
                }
            );

            if (response.data.success) {
                // Map data from API response
                setOrderData(response.data.order);
                setAddress(response.data.address);
                setSeller(response.data.seller);
                setCustomer(response.data.customer);
                setPayment(response.data.payment);
            } else {
                setError(response.data.message || 'Failed to fetch order details');
            }
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError('Failed to load order details');
            }
            console.error('Fetch order details error:', err);
        } finally {
            setLoading(false);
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
    const handleOpenAssignModal = () => {
        setSelectedAgentId(orderData?.deliveryAgentId || '');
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
                    orderId: orderData._id || orderId,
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
                const assigned = response.data.data;
                const agentObj = deliveryAgents.find((a) => a._id === selectedAgentId);

                setOrderData((prev) => ({
                    ...prev,
                    deliveryAgentId: assigned.deliveryAgentId || selectedAgentId,
                    deliveryAgentName: assigned.deliveryAgentName || agentObj?.name,
                    deliveryAgentPhone: assigned.deliveryAgentPhone || agentObj?.phone,
                    deliveryStatus: assigned.deliveryStatus || prev.deliveryStatus,
                    status: assigned.deliveryStatus || prev.status,
                }));

                setSnackbar({
                    open: true,
                    message: response.data.message || 'Delivery agent assigned successfully',
                    severity: 'success',
                });
                setAssignModalOpen(false);
                fetchOrderDetails();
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

    /**
     * Open update status modal
     */
    const handleOpenStatusModal = () => {
        setNewStatus(orderData?.deliveryStatus || orderData?.status || '');
        setStatusNote('');
        setStatusError('');
        setStatusModalOpen(true);
    };

    /**
     * Handle confirm status update
     */
    const handleConfirmUpdateStatus = async () => {
        if (!newStatus) {
            setStatusError('Please select a delivery status');
            return;
        }

        const token = getAuthToken();
        if (!token) return;

        setUpdatingStatus(true);
        setStatusError('');

        try {
            const response = await axios.post(
                URLS.UpdateDeliveryStatus,
                {
                    orderId: orderData._id || orderId,
                    status: newStatus,
                    note: statusNote.trim(),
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
                const updated = response.data.data;
                setOrderData((prev) => ({
                    ...prev,
                    deliveryStatus: updated.deliveryStatus || newStatus,
                    status: updated.deliveryStatus || newStatus,
                    deliveryStatusHistory: updated.deliveryStatusHistory || prev.deliveryStatusHistory,
                }));

                setSnackbar({
                    open: true,
                    message: response.data.message || `Delivery status updated to ${newStatus}`,
                    severity: 'success',
                });
                setStatusModalOpen(false);
                fetchOrderDetails();
            } else {
                setStatusError(response.data?.message || 'Failed to update status');
            }
        } catch (err) {
            console.error('Update status error:', err);
            setStatusError(err.response?.data?.message || 'Failed to update delivery status');
        } finally {
            setUpdatingStatus(false);
        }
    };

    // --- Helpers ---

    const safeVal = (val) => {
        if (typeof val === 'string') {
            // Remove commas from Indian number format before parsing
            const cleaned = val.replace(/,/g, '');
            const num = parseFloat(cleaned);
            return isNaN(num) ? 0 : num;
        }
        return isNaN(parseFloat(val)) ? 0 : parseFloat(val);
    };

    const formatPrice = (price) => {
        const val = safeVal(price);
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(val);
    };

    const formatDateTime = (date, time) => {
        if (!date) return 'N/A';
        const d = new Date(date).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric'
        });
        return time ? `${d} • ${time}` : d;
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'delivered': return 'success';
            case 'ontheway': return 'info';
            case 'pickedup': return 'primary';
            case 'pending': return 'warning';
            case 'cancelled': return 'error';
            case 'returned': return 'default';
            default: return 'default';
        }
    };

    const formatStatusLabel = (status) => {
        if (!status) return 'Unknown';
        switch (status.toLowerCase()) {
            case 'pending': return 'Pending';
            case 'pickedup': return 'Picked Up';
            case 'ontheway': return 'On The Way';
            case 'delivered': return 'Delivered';
            case 'cancelled': return 'Cancelled';
            case 'returned': return 'Returned';
            default: return capitalize(status);
        }
    };

    const getImageUrl = (imagePath) => {
        if (!imagePath) return '';
        if (Array.isArray(imagePath)) {
            // If it's an array, take the first image
            const firstImage = imagePath[0];
            return firstImage.startsWith('http') ? firstImage : `${imageUrl}${firstImage}`;
        }
        return imagePath.startsWith('http') ? imagePath : `${imageUrl}${imagePath}`;
    };

    const capitalize = (str) => {
        if (!str) return '';
        return str.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
    };

    // Helper for the rows
    const PaymentRow = ({ label, value, isBold = false, isTotal = false }) => (
        <Box display="flex" justifyContent="space-between" mb={1} sx={{
            borderTop: isTotal ? '1px dashed #e0e0e0' : 'none',
            pt: isTotal ? 2 : 0,
            mt: isTotal ? 1 : 0
        }}>
            <Typography variant="body2" color="text.secondary">{label}</Typography>
            <Typography variant={isTotal ? "h6" : "body1"} fontWeight={isTotal ? 700 : 500} color={isTotal ? "primary" : "text.primary"}>
                {value}
            </Typography>
        </Box>
    );

    // --- Styles ---
    const labelStyle = {
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
        color: 'text.secondary',
        fontSize: '0.75rem',
        fontWeight: 600,
        mb: 0.5,
        display: 'block'
    };

    const valueStyle = {
        fontWeight: 500,
        fontSize: '0.875rem',
        color: 'text.primary'
    };

    // --- Render ---

    if (loading) {
        return (
            <PageContainer title="Order Details" description="Loading...">
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
                    <CircularProgress size={40} />
                </Box>
            </PageContainer>
        );
    }

    if (error || !orderData) {
        return (
            <PageContainer title="Error" description="Order not found">
                <Box sx={{ p: 3 }}>
                    <Alert severity="error">{error || 'Order not found'}</Alert>
                    <Button sx={{ mt: 2 }} variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate('/orders')}>
                        Back to Orders
                    </Button>
                </Box>
            </PageContainer>
        );
    }

    // Extract product from order data
    const product = orderData.product || {};

    return (
        <PageContainer title={`Order #${orderData.orderUniqueId || 'Details'}`} description="Order Invoice">
            <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: '1200px', mx: 'auto' }}>

                {/* Header / Breadcrumbs */}
                <Box sx={{ mb: 3 }}>
                    <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: 2 }}>
                        <Link color="inherit" onClick={() => navigate('/')} sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                            <HomeIcon sx={{ mr: 0.5 }} fontSize="small" /> Home
                        </Link>
                        <Link color="inherit" onClick={() => navigate('/orders')} sx={{ cursor: 'pointer' }}>
                            Orders
                        </Link>
                        <Typography color="text.primary">#{orderData.orderUniqueId}</Typography>
                    </Breadcrumbs>

                    <Paper elevation={0} variant="outlined" sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                        <Stack direction="row" spacing={2} alignItems="center">
                            <Typography variant="h4" fontWeight={700} sx={{ letterSpacing: '-0.5px' }}>
                                #{orderData.orderUniqueId}
                            </Typography>
                            <Chip
                                label={formatStatusLabel(orderData.status)}
                                color={getStatusColor(orderData.status)}
                                size="small"
                                sx={{ fontWeight: 600, borderRadius: 1, px: 1, color: '#fff' }}
                            />
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ color: 'text.secondary', ml: 1 }}>
                                <TimeIcon fontSize="small" />
                                <Typography variant="body2" fontWeight={500}>
                                    {formatDateTime(orderData.date, orderData.time)}
                                </Typography>
                            </Stack>
                        </Stack>

                        <Stack direction="row" spacing={1}>
                            {orderData.invoice && (
                                <Button
                                    variant="outlined"
                                    startIcon={<DownloadIcon />}
                                    onClick={() => window.open(getImageUrl(orderData.invoice), '_blank')}
                                    size="small"
                                    sx={{ fontWeight: 600 }}
                                >
                                    Invoice
                                </Button>
                            )}
                            <Button variant="outlined" color="inherit" startIcon={<ArrowBackIcon />} onClick={() => navigate('/orders')} size="small" sx={{ fontWeight: 600 }}>
                                Back
                            </Button>
                        </Stack>
                    </Paper>
                </Box>

                {/* 2-Column Grid Layout */}
                <Grid container spacing={3}>

                    {/* Left Column: Product & Address (md=8) */}
                    <Grid item xs={12} md={8}>
                        <Stack spacing={3}>

                            {/* A. Product Card */}
                            <Paper elevation={0} variant="outlined" sx={{ overflow: 'hidden' }}>
                                <Box sx={{ p: 2, bgcolor: 'primary.light', borderBottom: '1px solid', borderColor: 'divider' }}>
                                    <Typography variant="subtitle2" sx={{ ...labelStyle, mb: 0, color: 'primary.main' }}>
                                        PRODUCT DETAILS
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 2 }}>
                                    {product && product._id ? (
                                        <Stack direction="row" spacing={2} alignItems="flex-start">
                                            {/* Image */}
                                            <Avatar
                                                variant="rounded"
                                                src={getImageUrl(product.mainImage || product.image)}
                                                alt={product.name}
                                                sx={{
                                                    width: 80,
                                                    height: 80,
                                                    bgcolor: 'grey.100',
                                                    border: '1px solid',
                                                    borderColor: 'divider',
                                                    objectFit: 'cover'
                                                }}
                                            >
                                                <ShippingIcon />
                                            </Avatar>

                                            {/* Content */}
                                            <Box sx={{ flexGrow: 1 }}>
                                                <Typography variant="h6" fontWeight={700} color="primary.main" sx={{ lineHeight: 1.3, mb: 0.5 }}>
                                                    {product.name || 'Product Name Unavailable'}
                                                </Typography>
                                                <Typography variant="caption" sx={{ color: 'text.secondary', bgcolor: 'grey.100', px: 1, py: 0.5, borderRadius: 0.5, display: 'inline-block', mb: 1 }}>
                                                    {product.categoryName ? product.categoryName : (product.categoryId ? `Category: ${product.categoryId}` : 'General')}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary" sx={{ maxWidth: '600px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                    {product.description
                                                        ? (product.description.length > 100
                                                            ? `${product.description.substring(0, 100)}...`
                                                            : product.description)
                                                        : 'No description available.'}
                                                </Typography>
                                            </Box>

                                            {/* Price */}
                                            <Typography variant="h6" fontWeight={700} color="text.primary">
                                                {formatPrice(product.price || product.aiPrice || 0)}
                                            </Typography>
                                        </Stack>
                                    ) : (
                                        <Alert severity="info" variant="outlined">Product information unavailable</Alert>
                                    )}
                                </Box>
                            </Paper>

                            {/* B. Address & Customer Card */}
                            <Paper elevation={0} variant="outlined">
                                <Grid container divider>
                                    {/* Customer Side */}
                                    <Grid item xs={12} md={6} sx={{ p: 3 }}>
                                        <Stack spacing={2}>
                                            <Box display="flex" alignItems="center" gap={1} mb={1}>
                                                <PersonIcon fontSize="small" color="primary" />
                                                <Typography sx={labelStyle} style={{ marginBottom: 0 }}>CUSTOMER DETAILS</Typography>
                                            </Box>

                                            <Box >
                                                <Typography sx={labelStyle}>NAME</Typography>
                                                <Typography sx={valueStyle}>{capitalize(address?.userName || customer?.name) || 'N/A'}</Typography>
                                            </Box>

                                            <Box>
                                                <Typography sx={labelStyle}>EMAIL</Typography>
                                                <Typography sx={valueStyle}>{customer?.email || 'N/A'}</Typography>
                                            </Box>

                                            <Box>
                                                <Typography sx={labelStyle}>PHONE</Typography>
                                                <Stack direction="row" spacing={1} alignItems="center">
                                                    <PhoneIcon fontSize="small" color="action" />
                                                    <Typography sx={valueStyle}>{customer?.phone || 'N/A'}</Typography>
                                                </Stack>
                                            </Box>

                                            <Box>
                                                <Typography sx={labelStyle}>KYC STATUS</Typography>
                                                <Chip
                                                    label={customer?.KycStatus || 'Not Verified'}
                                                    size="small"
                                                    color={customer?.KycStatus === 'verified' ? 'success' : 'default'}
                                                    variant="outlined"
                                                    sx={{ textTransform: 'capitalize', fontWeight: 500 }}
                                                />
                                            </Box>
                                        </Stack>
                                    </Grid>

                                    {/* Address Side */}
                                    <Grid item xs={12} md={6} sx={{ p: 3 }}>
                                        <Stack spacing={2}>
                                            <Box display="flex" alignItems="center" gap={1} mb={1}>
                                                <ShippingIcon fontSize="small" color="error" />
                                                <Typography sx={labelStyle} style={{ marginBottom: 0 }}>SHIPPING ADDRESS</Typography>
                                            </Box>

                                            {address ? (
                                                <Box>
                                                    <Typography
                                                        variant="body2"
                                                        sx={{
                                                            ...valueStyle,
                                                            lineHeight: 1.6,
                                                            whiteSpace: 'pre-line',
                                                            color: 'text.secondary'
                                                        }}
                                                    >
                                                        {address.flatNumber ? `${address.flatNumber}, ` : ''}{address.address}
                                                        {'\n'}
                                                        {address.area ? `${address.area}, ` : ''}{address.address2 ? `${address.address2}` : ''}
                                                        {'\n'}
                                                        {address.pincode}
                                                        {'\n'}
                                                        {address.type ? `Type: ${address.type}` : ''}
                                                    </Typography>
                                                </Box>
                                            ) : (
                                                <Typography variant="body2" color="text.secondary">Address not available</Typography>
                                            )}
                                        </Stack>
                                    </Grid>
                                </Grid>
                            </Paper>

                        </Stack>
                    </Grid>

                    {/* Right Column: Delivery, Seller & Payment (md=4) */}
                    <Grid item xs={12} md={4}>
                        <Stack spacing={3}>

                            {/* Delivery & Agent Card */}
                            <Paper elevation={0} variant="outlined" sx={{ overflow: 'hidden' }}>
                                <Box sx={{ p: 2, bgcolor: 'primary.light', borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Typography variant="subtitle2" sx={{ ...labelStyle, mb: 0, color: 'primary.main' }}>
                                        DELIVERY & AGENT
                                    </Typography>
                                    <Chip
                                        label={formatStatusLabel(orderData.deliveryStatus || orderData.status)}
                                        color={getStatusColor(orderData.deliveryStatus || orderData.status)}
                                        size="small"
                                        sx={{ fontWeight: 600, fontSize: '0.7rem', height: 22 }}
                                    />
                                </Box>

                                <Box sx={{ p: 2.5 }}>
                                    {/* Agent Info */}
                                    {orderData.deliveryAgentName ? (
                                        <Box mb={2}>
                                            <Typography variant="caption" sx={labelStyle}>ASSIGNED DELIVERY AGENT</Typography>
                                            <Stack direction="row" spacing={1.5} alignItems="center" mt={0.5}>
                                                <Avatar sx={{ width: 44, height: 44, bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>
                                                    {orderData.deliveryAgentName.charAt(0).toUpperCase()}
                                                </Avatar>
                                                <Box sx={{ flexGrow: 1 }}>
                                                    <Typography variant="subtitle2" fontWeight={700}>
                                                        {orderData.deliveryAgentName}
                                                    </Typography>
                                                    {orderData.deliveryAgentPhone && (
                                                        <Stack direction="row" spacing={0.5} alignItems="center">
                                                            <PhoneIcon fontSize="inherit" color="action" />
                                                            <Typography variant="caption" color="text.secondary">
                                                                {orderData.deliveryAgentPhone}
                                                            </Typography>
                                                        </Stack>
                                                    )}
                                                </Box>
                                            </Stack>
                                        </Box>
                                    ) : (
                                        <Box mb={2} p={1.5} sx={{ bgcolor: 'warning.light', borderRadius: 1.5, border: '1px dashed', borderColor: 'warning.main' }}>
                                            <Typography variant="body2" color="warning.dark" fontWeight={500}>
                                                No delivery agent assigned yet.
                                            </Typography>
                                        </Box>
                                    )}

                                    {/* Action Buttons */}
                                    <Stack direction="row" spacing={1} mb={2}>
                                        <Button
                                            variant={orderData.deliveryAgentName ? "outlined" : "contained"}
                                            color="primary"
                                            size="small"
                                            fullWidth
                                            startIcon={<ShippingIcon />}
                                            onClick={handleOpenAssignModal}
                                            sx={{ textTransform: 'none', fontWeight: 600 }}
                                        >
                                            {orderData.deliveryAgentName ? 'Reassign Agent' : 'Assign Agent'}
                                        </Button>
                                        <Button
                                            variant="outlined"
                                            color="info"
                                            size="small"
                                            fullWidth
                                            startIcon={<EditIcon />}
                                            onClick={handleOpenStatusModal}
                                            sx={{ textTransform: 'none', fontWeight: 600 }}
                                        >
                                            Update Status
                                        </Button>
                                    </Stack>

                                    {/* Status History Timeline */}
                                    {orderData.deliveryStatusHistory && orderData.deliveryStatusHistory.length > 0 && (
                                        <Box mt={2} pt={2} borderTop="1px solid" borderColor="divider">
                                            <Box display="flex" alignItems="center" gap={1} mb={1.5}>
                                                <HistoryIcon fontSize="small" color="action" />
                                                <Typography variant="caption" sx={{ ...labelStyle, mb: 0 }}>
                                                    DELIVERY STATUS HISTORY ({orderData.deliveryStatusHistory.length})
                                                </Typography>
                                            </Box>
                                            <Stack spacing={1.5}>
                                                {orderData.deliveryStatusHistory.map((hist, idx) => (
                                                    <Box
                                                        key={hist._id || idx}
                                                        sx={{
                                                            p: 1.5,
                                                            bgcolor: 'grey.50',
                                                            borderRadius: 1.5,
                                                            borderLeft: '3px solid',
                                                            borderLeftColor: getStatusColor(hist.status) === 'success' ? 'success.main' : getStatusColor(hist.status) === 'error' ? 'error.main' : 'primary.main',
                                                        }}
                                                    >
                                                        <Box display="flex" justifyContent="space-between" alignItems="center">
                                                            <Chip
                                                                label={formatStatusLabel(hist.status)}
                                                                color={getStatusColor(hist.status)}
                                                                size="small"
                                                                sx={{ height: 20, fontSize: '0.68rem', fontWeight: 600 }}
                                                            />
                                                            <Typography variant="caption" color="text.secondary">
                                                                {formatDateTime(hist.updatedAt)}
                                                            </Typography>
                                                        </Box>
                                                        {hist.note && (
                                                            <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                                                                Note: {hist.note}
                                                            </Typography>
                                                        )}
                                                    </Box>
                                                ))}
                                            </Stack>
                                        </Box>
                                    )}
                                </Box>
                            </Paper>

                            {/* Seller Profile */}
                            <Paper elevation={0} variant="outlined" sx={{ p: 0, overflow: 'hidden' }}>
                                <Box sx={{ p: 2, bgcolor: 'grey.50', borderBottom: '1px solid', borderColor: 'divider' }}>
                                    <Typography variant="subtitle2" sx={{ ...labelStyle, mb: 0 }}>SELLER PROFILE</Typography>
                                </Box>
                                {seller ? (
                                    <Box sx={{ p: 3 }}>
                                        <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                                            <Avatar
                                                src={getImageUrl(seller.image)}
                                                alt={seller.name}
                                                sx={{ width: 56, height: 56, border: '1px solid', borderColor: 'divider' }}
                                            />
                                            <Box>
                                                <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.2 }}>
                                                    {capitalize(seller.name)}
                                                </Typography>
                                                <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 0.5 }}>
                                                    {seller.KycStatus === 'verified' && (
                                                        <VerifiedIcon color="success" sx={{ fontSize: 14 }} />
                                                    )}
                                                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                                        {seller.KycStatus === 'verified' ? 'Verified' : capitalize(seller.KycStatus) || 'Not Verified'}
                                                    </Typography>
                                                </Stack>
                                            </Box>
                                        </Stack>

                                        <Divider sx={{ my: 2 }} />

                                        <Stack spacing={1.5}>
                                            <Stack direction="row" spacing={1.5} alignItems="center">
                                                <Box sx={{ p: 0.5, bgcolor: 'primary.light', borderRadius: 1, color: 'primary.main', display: 'flex' }}>
                                                    <EmailIcon fontSize="small" sx={{ fontSize: '1rem' }} />
                                                </Box>
                                                <Typography variant="body2" fontWeight={500} noWrap sx={{ maxWidth: '200px' }}>
                                                    {seller.email}
                                                </Typography>
                                            </Stack>
                                            <Stack direction="row" spacing={1.5} alignItems="center">
                                                <Box sx={{ p: 0.5, bgcolor: 'primary.light', borderRadius: 1, color: 'primary.main', display: 'flex' }}>
                                                    <PhoneIcon fontSize="small" sx={{ fontSize: '1rem' }} />
                                                </Box>
                                                <Typography variant="body2" fontWeight={500}>
                                                    {seller.phone}
                                                </Typography>
                                            </Stack>
                                            <Box>
                                                <Typography variant="caption" sx={labelStyle}>SELLER ID</Typography>
                                                <Typography variant="body2" fontWeight={500}>
                                                    {seller.userUniqueId}
                                                </Typography>
                                            </Box>
                                        </Stack>
                                    </Box>
                                ) : (
                                    <Box sx={{ p: 3 }}>
                                        <Typography variant="body2" color="text.secondary">Seller info unavailable</Typography>
                                    </Box>
                                )}
                            </Paper>

                            {/* C. Payment Summary */}
                            <Paper elevation={0} variant="outlined" sx={{ overflow: 'hidden', bgcolor: 'grey.50', borderRadius: 2 }}>
                                <Box sx={{ p: 3 }}>
                                    <Typography variant="subtitle2" sx={{ ...labelStyle, mb: 2 }}>PAYMENT SUMMARY</Typography>

                                    <Stack spacing={0}>
                                        <PaymentRow label="Product Price" value={formatPrice(product.price || product.aiPrice || 0)} />
                                        <PaymentRow label="Service Charges" value={formatPrice(orderData.serviceCharges)} />
                                        <PaymentRow label="Transaction Charges" value={formatPrice(orderData.transactionCharges)} />

                                        {safeVal(orderData.deliveryCharges) > 0 && (
                                            <PaymentRow label="Delivery Charges" value={formatPrice(orderData.deliveryCharges)} />
                                        )}

                                        <PaymentRow label="Total" value={formatPrice(orderData.totalAmount)} isTotal />

                                        {orderData.transactionStatus && (
                                            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                                                <Chip
                                                    label={orderData.transactionStatus}
                                                    size="small"
                                                    color={orderData.transactionStatus === 'completed' ? 'success' : 'default'}
                                                    variant="outlined"
                                                    sx={{ fontWeight: 600, textTransform: 'uppercase' }}
                                                />
                                            </Box>
                                        )}

                                        {orderData.transactionId && (
                                            <Box display="flex" justifyContent="space-between" sx={{ mt: 1 }}>
                                                <Typography variant="caption" sx={labelStyle}>TRANSACTION ID</Typography>
                                                <Typography variant="body2" fontWeight={600} sx={{ fontFamily: 'monospace' }}>
                                                    {orderData.transactionId}
                                                </Typography>
                                            </Box>
                                        )}
                                    </Stack>
                                </Box>
                            </Paper>

                        </Stack>
                    </Grid>

                </Grid>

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

                        <Box mb={2} p={1.5} sx={{ bgcolor: 'grey.50', borderRadius: 1.5, border: '1px solid', borderColor: 'divider' }}>
                            <Typography variant="caption" color="text.secondary" display="block">
                                ORDER ID
                            </Typography>
                            <Typography variant="subtitle2" fontWeight={700} color="primary.main">
                                #{orderData.orderUniqueId}
                            </Typography>
                            {orderData.deliveryAgentName && (
                                <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                                    Current Agent: <strong>{orderData.deliveryAgentName}</strong> ({orderData.deliveryAgentPhone || 'No phone'})
                                </Typography>
                            )}
                        </Box>

                        <FormControl fullWidth size="small" required>
                            <InputLabel id="details-select-agent-label">Select Delivery Agent</InputLabel>
                            <Select
                                labelId="details-select-agent-label"
                                id="details-select-agent"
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
                            {assigning ? 'Assigning...' : 'Confirm Assignment'}
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* UPDATE DELIVERY STATUS DIALOG */}
                <Dialog
                    open={statusModalOpen}
                    onClose={() => !updatingStatus && setStatusModalOpen(false)}
                    maxWidth="xs"
                    fullWidth
                    PaperProps={{ sx: { borderRadius: 2 } }}
                >
                    <DialogTitle sx={{ m: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h6" fontWeight={700}>
                            Update Delivery Status
                        </Typography>
                        <IconButton
                            onClick={() => !updatingStatus && setStatusModalOpen(false)}
                            disabled={updatingStatus}
                            size="small"
                        >
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    </DialogTitle>
                    <Divider />
                    <DialogContent sx={{ p: 2.5 }}>
                        {statusError && (
                            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setStatusError('')}>
                                {statusError}
                            </Alert>
                        )}

                        <Box mb={2} p={1.5} sx={{ bgcolor: 'grey.50', borderRadius: 1.5, border: '1px solid', borderColor: 'divider' }}>
                            <Typography variant="caption" color="text.secondary" display="block">
                                CURRENT STATUS
                            </Typography>
                            <Chip
                                label={formatStatusLabel(orderData.deliveryStatus || orderData.status)}
                                color={getStatusColor(orderData.deliveryStatus || orderData.status)}
                                size="small"
                                sx={{ mt: 0.5, fontWeight: 600 }}
                            />
                            {orderData.deliveryAgentName && (
                                <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                                    Agent: <strong>{orderData.deliveryAgentName}</strong> ({orderData.deliveryAgentPhone})
                                </Typography>
                            )}
                        </Box>

                        <FormControl fullWidth size="small" required sx={{ mb: 2 }}>
                            <InputLabel id="update-status-label">New Status</InputLabel>
                            <Select
                                labelId="update-status-label"
                                id="update-status"
                                value={newStatus}
                                label="New Status"
                                onChange={(e) => {
                                    setNewStatus(e.target.value);
                                    if (statusError) setStatusError('');
                                }}
                                disabled={updatingStatus}
                            >
                                <MenuItem value="pickedup">Picked Up</MenuItem>
                                <MenuItem value="ontheway">On The Way</MenuItem>
                                <MenuItem value="delivered">Delivered</MenuItem>
                                <MenuItem value="cancelled">Cancelled</MenuItem>
                                <MenuItem value="returned">Returned</MenuItem>
                            </Select>
                        </FormControl>

                        <TextField
                            fullWidth
                            size="small"
                            label="Status Note (Optional)"
                            placeholder="Add remark or tracking note..."
                            multiline
                            rows={2}
                            value={statusNote}
                            onChange={(e) => setStatusNote(e.target.value)}
                            disabled={updatingStatus}
                        />
                    </DialogContent>
                    <Divider />
                    <DialogActions sx={{ p: 2 }}>
                        <Button
                            variant="outlined"
                            color="inherit"
                            onClick={() => setStatusModalOpen(false)}
                            disabled={updatingStatus}
                            size="small"
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={handleConfirmUpdateStatus}
                            disabled={updatingStatus || !newStatus}
                            size="small"
                            startIcon={updatingStatus ? <CircularProgress size={14} color="inherit" /> : <EditIcon />}
                            sx={{ fontWeight: 600 }}
                        >
                            {updatingStatus ? 'Updating...' : 'Update Status'}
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

export default OrderDetails;