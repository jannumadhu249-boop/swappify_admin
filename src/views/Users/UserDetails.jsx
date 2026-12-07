import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
    Grid,
    Card,
    CardContent,
    Breadcrumbs,
    Typography,
    Avatar,
    Box,
    Button,
    Tabs,
    Tab,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    Paper,
    Stack,
    Alert,
    CircularProgress,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    Tooltip,
    Divider,
} from '@mui/material';
import {
    Home as HomeIcon,
    VerifiedUser as VerifiedIcon,
    Email as EmailIcon,
    Phone as PhoneIcon,
    LocationOn as LocationIcon,
    Block as BlockIcon,
    ArrowBack as ArrowBackIcon,
    ShoppingBag as BagIcon,
    Assignment as OrderIcon,
    Category as CategoryIcon,
    CreditCard as CreditCardIcon,
    AccountBalance as AccountBalanceIcon,
    NavigateNext as NavigateNextIcon,
    Person as PersonIcon,
    Store as StoreIcon,
    Payments as PaymentsIcon,
    Inventory as InventoryIcon,
    MonetizationOn as MoneyIcon,
    ShoppingCart as CartIcon,
} from '@mui/icons-material';
import { IconEye, IconDownload } from '@tabler/icons-react';
import StyledIconButton from 'src/components/shared/StyledIconButton';
import PageContainer from 'src/components/container/PageContainer';
import { useTheme } from '@mui/material/styles';
import axios from 'axios';
import { URLS, imageUrl } from 'src/Url';

const UserDetails = () => {
    const theme = useTheme();
    const { id } = useParams();
    const navigate = useNavigate();

    // Tab state based on user type
    const [tabIndex, setTabIndex] = useState(0);
    const [userType, setUserType] = useState('customer'); // 'customer' or 'seller'

    // Modal states
    const [actionDialog, setActionDialog] = useState({
        open: false,
        type: '',
        title: '',
        message: '',
    });
    const [actionData, setActionData] = useState({});
    const [actionLoading, setActionLoading] = useState(false);

    // User data state
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Memoized helper functions
    const formatDateTime = useCallback((dateString) => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            });
        } catch {
            return dateString;
        }
    }, []);

    const formatPrice = useCallback((price) => {
        if (!price && price !== 0) return '₹0';

        const num = typeof price === 'string'
            ? parseFloat(price.replace(/,/g, ''))
            : Number(price);

        if (isNaN(num)) return '₹0';

        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(num);
    }, []);

    const getStatusColor = useCallback((status) => {
        const statusMap = {
            active: 'success',
            verified: 'success',
            pending: 'warning',
            inactive: 'error',
            blocked: 'error',
            suspended: 'error',
            completed: 'success',
        };
        return statusMap[status?.toLowerCase()] || 'default';
    }, []);

    const getAvatarUrl = useCallback((imagePath) => {
        if (!imagePath) return '';

        const path = Array.isArray(imagePath) ? imagePath[0] : imagePath;
        return path.startsWith('http') ? path : `${imageUrl}${path}`;
    }, []);

    // Calculate user stats and type
    const userStats = useMemo(() => {
        if (!user) return null;

        const isSeller = user.KycStatus === 'verified';
        setUserType(isSeller ? 'seller' : 'customer');

        const totalRevenue = user.mySales?.reduce((sum, sale) => {
            const amount = parseFloat(sale.totalAmount) || 0;
            return sum + amount;
        }, 0) || 0;

        const totalSpent = user.orders?.reduce((sum, order) => {
            const amount = parseFloat(order.totalAmount) || 0;
            return sum + amount;
        }, 0) || 0;

        return {
            totalProducts: user.productCount || user.myProducts?.length || 0,
            totalSales: user.mySales?.length || 0,
            totalRevenue,
            totalOrders: user.orderCount || user.orders?.length || 0,
            totalPayments: user.userPayments?.length || 0,
            totalSpent,
        };
    }, [user]);

    // Tab configuration based on user type
    const tabConfig = useMemo(() => {
        const baseTabs = [
            { id: 'personal', label: 'Personal Details', icon: <PersonIcon /> },
        ];

        if (userType === 'seller') {
            return [
                ...baseTabs,
                // { id: 'products', label: `My Products (${userStats?.totalProducts || 0})`, icon: <InventoryIcon /> },
                // { id: 'sales', label: `My Sales (${userStats?.totalSales || 0})`, icon: <StoreIcon /> },
            //     { id: 'orders', label: `My Orders (${userStats?.totalOrders || 0})`, icon: <OrderIcon /> },
           //      { id: 'payments', label: `My Payments (${userStats?.totalPayments || 0})`, icon: <PaymentsIcon /> },
            ];
        } else {
            return [
                ...baseTabs,
                // { id: 'orders', label: `Order Details (${userStats?.totalOrders || 0})`, icon: <OrderIcon /> },
                // { id: 'payments', label: `Payments (${userStats?.totalPayments || 0})`, icon: <PaymentsIcon /> },
            ];
        }
    }, [userType, userStats]);

    // Fetch user data
    const fetchUserDetails = useCallback(async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/auth/login', { replace: true });
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await axios.post(
                URLS.GetUserById,
                { userId: id },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                    },
                    timeout: 10000,
                }
            );

            if (response.data.success && response.data.data) {
                setUser(response.data.data);
            } else {
                setError(response.data.message || 'User details not found.');
            }
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError('Failed to load details. ' + (err.response?.data?.message || err.message));
            }
            console.error('Fetch details error:', err);
        } finally {
            setLoading(false);
        }
    }, [id, navigate]);

    useEffect(() => {
        if (id) {
            fetchUserDetails();
        }
    }, [id, fetchUserDetails]);

    const handleTabChange = (event, newValue) => {
        setTabIndex(newValue);
    };

    // Action dialog handlers
    const handleOpenActionDialog = (type, title, message) => {
        setActionDialog({
            open: true,
            type,
            title,
            message,
        });
    };

    const handleCloseActionDialog = () => {
        setActionDialog(prev => ({ ...prev, open: false }));
        setActionData({});
    };

    const handleActionSubmit = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/auth/login', { replace: true });
            return;
        }

        setActionLoading(true);
        try {
            let response;
            let url;

            switch (actionDialog.type) {
                case 'status':
                    url = URLS.UpdateUserStatus;
                    response = await axios.post(
                        url,
                        { userId: id, status: actionData.status },
                        { headers: { 'Authorization': `Bearer ${token}` } }
                    );
                    break;
                case 'block':
                    url = URLS.BlockUser;
                    response = await axios.post(
                        url,
                        { userId: id, reason: actionData.reason },
                        { headers: { 'Authorization': `Bearer ${token}` } }
                    );
                    break;
                default:
                    return;
            }

            if (response.data.success) {
                fetchUserDetails();
                handleCloseActionDialog();
            } else {
                setError(response.data.message || 'Action failed');
            }
        } catch (err) {
            console.error('Action error:', err);
            setError('Failed to perform action. Please try again.');
        } finally {
            setActionLoading(false);
        }
    };

    // Tab content renderers
    const renderPersonalDetails = () => (
        <Paper elevation={0} variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
                Personal Details
            </Typography>
            <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={3}>
                    <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase' }}>User ID</Typography>
                        <Typography variant="subtitle2" fontWeight={600} sx={{ mt: 0.5 }}>{user.userUniqueId}</Typography>
                    </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase' }}>Registration Date</Typography>
                        <Typography variant="subtitle2" fontWeight={600} sx={{ mt: 0.5 }}>{formatDateTime(user.logCreatedDate)}</Typography>
                    </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase' }}>Last Modified</Typography>
                        <Typography variant="subtitle2" fontWeight={600} sx={{ mt: 0.5 }}>{formatDateTime(user.logModifiedDate)}</Typography>
                    </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase' }}>Account Status</Typography>
                        <Typography variant="subtitle2" fontWeight={600} sx={{ mt: 0.5 }}>
                            <Chip
                                label={user.status}
                                size="small"
                                color={getStatusColor(user.status)}
                                sx={{ textTransform: 'capitalize', mt: 0.5, fontWeight: 600, height: 24 }}
                            />
                        </Typography>
                    </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase' }}>KYC Status</Typography>
                        <Typography variant="subtitle2" fontWeight={600} sx={{ mt: 0.5 }}>
                            <Chip
                                label={user.KycStatus || 'Not Submitted'}
                                size="small"
                                color={user.KycStatus === 'verified' ? 'success' : 'default'}
                                sx={{ textTransform: 'capitalize', mt: 0.5, fontWeight: 600, height: 24 }}
                            />
                        </Typography>
                    </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase' }}>Aadhar Number</Typography>
                        <Typography variant="subtitle2" fontWeight={600} sx={{ mt: 0.5 }}>{user.adharNumber || 'Not Provided'}</Typography>
                    </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase' }}>Gender</Typography>
                        <Typography variant="subtitle2" fontWeight={600} sx={{ mt: 0.5 }}>{user.gender || 'N/A'}</Typography>
                    </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase' }}>Date of Birth</Typography>
                        <Typography variant="subtitle2" fontWeight={600} sx={{ mt: 0.5 }}>{user.dob || 'N/A'}</Typography>
                    </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase' }}>Notification Bell</Typography>
                        <Typography variant="subtitle2" fontWeight={600} sx={{ mt: 0.5 }}>
                            {user.notification_bell ? 'Enabled' : 'Disabled'}
                        </Typography>
                    </Box>
                </Grid>
                {/* Categories Selected - Placeholder if logic exists */}
                {/* 
                <Grid item xs={12} sm={6} md={3}>
                    <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase' }}>Categories Selected</Typography>
                        <Typography variant="subtitle2" fontWeight={600} sx={{ mt: 0.5 }}>N/A</Typography> 
                    </Box>
                </Grid> 
                */}
            </Grid>
        </Paper>
    );

    const renderProductsTable = () => (
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
            <Table>
                <TableHead>
                    <TableRow sx={{ backgroundColor: 'grey.50' }}>
                        <TableCell sx={{ fontWeight: 600 }}>Product</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Price</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Category</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Posted On</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {user.myProducts?.length > 0 ? (
                        user.myProducts.map((prod) => (
                            <TableRow key={prod._id} hover>
                                <TableCell>
                                    <Stack direction="row" spacing={2} alignItems="center">
                                        <Avatar
                                            variant="rounded"
                                            src={getAvatarUrl(prod.mainImage || prod.image)}
                                            sx={{ width: 48, height: 48 }}
                                        >
                                            {prod.name?.charAt(0)}
                                        </Avatar>
                                        <Box>
                                            <Typography variant="subtitle2" fontWeight={600}>{prod.name}</Typography>
                                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                                {prod.description?.substring(0, 50)}...
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </TableCell>
                                <TableCell>
                                    <Typography variant="body2" fontWeight={600}>
                                        {formatPrice(prod.price || prod.aiPrice)}
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Typography variant="body2" color="text.secondary">{prod.categoryId || 'N/A'}</Typography>
                                </TableCell>
                                <TableCell>
                                    <Typography variant="body2" color="text.secondary">
                                        {formatDateTime(prod.logCreatedDate)}
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        label={prod.status}
                                        size="small"
                                        color={getStatusColor(prod.status)}
                                        sx={{ textTransform: 'capitalize' }}
                                    />
                                </TableCell>
                                <TableCell>
                                    <Tooltip title="View Product">
                                        <StyledIconButton size="small" color="primary">
                                            <IconEye size="20" stroke={1.5} />
                                        </StyledIconButton>
                                    </Tooltip>
                                </TableCell>
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                                <Typography color="text.secondary">No products found.</Typography>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    );

    const renderSalesTable = () => (
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
            <Table>
                <TableHead>
                    <TableRow sx={{ backgroundColor: 'grey.50' }}>
                        <TableCell sx={{ fontWeight: 600 }}>Order ID</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Product</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Amount</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Invoice</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {user.mySales?.length > 0 ? (
                        user.mySales.map((sale) => (
                            <TableRow key={sale._id} hover>
                                <TableCell>
                                    <Typography variant="body2" fontWeight={600}>
                                        {sale.orderUniqueId}
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <Avatar
                                            variant="rounded"
                                            src={getAvatarUrl(sale.product?.mainImage || sale.product?.image)}
                                            sx={{ width: 40, height: 40 }}
                                        />
                                        <Typography variant="body2">{sale.product?.name}</Typography>
                                    </Stack>
                                </TableCell>
                                <TableCell>
                                    <Typography variant="body2" fontWeight={600}>
                                        {formatPrice(sale.totalAmount)}
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Typography variant="body2" color="text.secondary">
                                        {formatDateTime(sale.logCreatedDate)}
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        label={sale.status}
                                        size="small"
                                        color={getStatusColor(sale.status)}
                                        sx={{ textTransform: 'capitalize' }}
                                    />
                                </TableCell>
                                <TableCell>
                                    {sale.invoice && (
                                        <Tooltip title="Download Invoice">
                                            <StyledIconButton
                                                size="small"
                                                color="primary"
                                                onClick={() => window.open(getAvatarUrl(sale.invoice), '_blank')}
                                            >
                                                <IconDownload size="20" stroke={1.5} />
                                            </StyledIconButton>
                                        </Tooltip>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                                <Typography color="text.secondary">No sales found.</Typography>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    );

    const renderOrdersTable = () => (
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
            <Table>
                <TableHead>
                    <TableRow sx={{ backgroundColor: 'grey.50' }}>
                        <TableCell sx={{ fontWeight: 600 }}>Order ID</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Product</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Amount</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Invoice</TableCell>
                    </TableRow>
                </TableHead>
            </Table>
            <TableBody>
                {user.orders?.length > 0 ? (
                    user.orders.map((order) => (
                        <TableRow key={order._id} hover>
                            <TableCell>
                                <Typography variant="body2" fontWeight={600}>
                                    {order.orderUniqueId}
                                </Typography>
                            </TableCell>
                            <TableCell>
                                <Stack direction="row" spacing={2} alignItems="center">
                                    <Avatar
                                        variant="rounded"
                                        src={getAvatarUrl(order.product?.mainImage || order.product?.image)}
                                        sx={{ width: 40, height: 40 }}
                                    >
                                        {(order.product?.name || order.productId)?.charAt(0)}
                                    </Avatar>
                                    <Box>
                                        <Typography variant="body2" fontWeight={600}>
                                            {order.product?.name || 'Product Details Unavailable'}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                            ID: {order.productId}
                                        </Typography>
                                    </Box>
                                </Stack>
                            </TableCell>
                            <TableCell>
                                <Typography variant="body2" fontWeight={600}>
                                    {formatPrice(order.totalAmount)}
                                </Typography>
                            </TableCell>
                            <TableCell>
                                <Typography variant="body2" color="text.secondary">
                                    {formatDateTime(order.logCreatedDate)}
                                </Typography>
                            </TableCell>
                            <TableCell>
                                <Chip
                                    label={order.status}
                                    size="small"
                                    color={getStatusColor(order.status)}
                                    sx={{ textTransform: 'capitalize' }}
                                />
                            </TableCell>
                            <TableCell>
                                {order.invoice && (
                                    <Tooltip title="Download Invoice">
                                        <StyledIconButton
                                            size="small"
                                            color="primary"
                                            onClick={() => window.open(getAvatarUrl(order.invoice), '_blank')}
                                        >
                                            <IconDownload size="20" stroke={1.5} />
                                        </StyledIconButton>
                                    </Tooltip>
                                )}
                            </TableCell>
                        </TableRow>
                    ))
                ) : (
                    <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                            <Typography color="text.secondary">No orders found.</Typography>
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
            {/* </Table> */}
        </TableContainer >
    );

    const renderPaymentsTable = () => (
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
            <Table>
                <TableHead>
                    <TableRow sx={{ backgroundColor: 'grey.50' }}>
                        <TableCell sx={{ fontWeight: 600 }}>Transaction ID</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Order ID</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Amount</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {user.userPayments?.length > 0 ? (
                        user.userPayments.map((payment) => (
                            <TableRow key={payment._id} hover>
                                <TableCell>
                                    <Typography variant="body2" fontWeight={600}>
                                        {payment.transactionId}
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Typography variant="body2">{payment.orderId}</Typography>
                                </TableCell>
                                <TableCell>
                                    <Typography variant="body2" fontWeight={600}>
                                        {formatPrice(payment.totalAmount)}
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Typography variant="body2" color="text.secondary">
                                        {formatDateTime(payment.logCreatedDate)}
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        label={payment.transactionStatus}
                                        size="small"
                                        color={getStatusColor(payment.transactionStatus)}
                                        sx={{ textTransform: 'capitalize' }}
                                    />
                                </TableCell>
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                                <Typography color="text.secondary">No payments found.</Typography>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    );

    // Render tab content based on current tab and user type
    const renderTabContent = () => {
        const currentTab = tabConfig[tabIndex]?.id;

        switch (currentTab) {
            case 'personal':
                return renderPersonalDetails();
            case 'products':
                return renderProductsTable();
            case 'sales':
                return renderSalesTable();
            case 'orders':
                return renderOrdersTable();
            case 'payments':
                return renderPaymentsTable();
            default:
                return null;
        }
    };

    // Loading state
    if (loading) {
        return (
            <PageContainer title="User Details" description="Loading user details">
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
                    <CircularProgress size={60} />
                </Box>
            </PageContainer>
        );
    }

    // Error state
    if (error) {
        return (
            <PageContainer title="User Details" description="Error loading details">
                <Box sx={{ p: 3 }}>
                    <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
                    <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)}>
                        Go Back
                    </Button>
                </Box>
            </PageContainer>
        );
    }

    if (!user) return null;

    const statusColor = getStatusColor(user.status);

    return (
        <PageContainer title="User Details" description="User Profile and Activity">
            {/* Action Dialog */}
            <Dialog
                open={actionDialog.open}
                onClose={handleCloseActionDialog}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: { minHeight: '280px', borderRadius: 2 }
                }}
            >
                <DialogTitle sx={{ fontSize: '1.25rem', fontWeight: 600, pb: 1 }}>
                    {actionDialog.title}
                </DialogTitle>
                <DialogContent sx={{ pt: 2 }}>
                    <Typography sx={{ mb: 3, fontSize: '1rem' }}>{actionDialog.message}</Typography>

                    {actionDialog.type === 'status' && (
                        <FormControl fullWidth sx={{ mt: 2 }}>
                            <InputLabel>Status</InputLabel>
                            <Select
                                value={actionData.status || user.status}
                                label="Status"
                                onChange={(e) => setActionData({ ...actionData, status: e.target.value })}
                            >
                                <MenuItem value="active">Active</MenuItem>
                                <MenuItem value="inactive">Inactive</MenuItem>
                                <MenuItem value="blocked">Blocked</MenuItem>
                                <MenuItem value="suspended">Suspended</MenuItem>
                            </Select>
                        </FormControl>
                    )}

                    {actionDialog.type === 'block' && (
                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            label="Reason for Blocking"
                            placeholder="Enter reason..."
                            value={actionData.reason || ''}
                            onChange={(e) => setActionData({ ...actionData, reason: e.target.value })}
                            sx={{ mt: 2 }}
                        />
                    )}
                </DialogContent>
                <DialogActions sx={{ px: 3, py: 2.5 }}>
                    <Button onClick={handleCloseActionDialog} disabled={actionLoading}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleActionSubmit}
                        color={actionDialog.type === 'block' ? 'error' : 'primary'}
                        variant="contained"
                        disabled={actionLoading}
                    >
                        {actionLoading ? <CircularProgress size={24} /> : 'Confirm'}
                    </Button>
                </DialogActions>
            </Dialog>

            <Grid container spacing={3}>
                {/* Breadcrumbs */}
                <Grid item xs={12}>
                    <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: 2 }}>
                        <Link color="inherit" onClick={() => navigate('/')} sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                            <HomeIcon sx={{ mr: 0.5 }} fontSize="small" /> Home
                        </Link>
                        <Link color="inherit" onClick={() => navigate('/customers')} sx={{ cursor: 'pointer' }}>
                            Customers
                        </Link>
                        <Typography color="text.primary">
                            #{user.userUniqueId} ({userType === 'seller' ? 'Seller' : 'Customer'})
                        </Typography>
                    </Breadcrumbs>
                </Grid>

                {/* User Profile Header */}
                <Grid item xs={12}>
                    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                        <CardContent sx={{ p: 0 }} style={{ padding: 0 }}>
                            <Grid container spacing={3} alignItems="center">
                                {/* Avatar */}
                                <Grid item>
                                    <Avatar
                                        src={getAvatarUrl(user.image)}
                                        alt={user.name}
                                        sx={{ width: 120, height: 120, fontSize: '3rem' }}
                                    >
                                        {user.name?.charAt(0)?.toUpperCase()}
                                    </Avatar>
                                </Grid>

                                {/* User Info */}
                                <Grid item xs={12} md>
                                    <Box>
                                        <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
                                            <Typography variant="h4" fontWeight={700}>
                                                {user.name}
                                            </Typography>
                                            {user.KycStatus?.toLowerCase() === 'verified' && (
                                                <Tooltip title="Verified KYC">
                                                    <VerifiedIcon color="success" sx={{ fontSize: 28 }} />
                                                </Tooltip>
                                            )}
                                            <Chip
                                                label={user.status}
                                                size="small"
                                                color={statusColor}
                                                sx={{ textTransform: 'capitalize', fontWeight: 600 }}
                                            />
                                            <Chip
                                                label={`ID: ${user.userUniqueId}`}
                                                size="small"
                                                variant="outlined"
                                                sx={{ fontWeight: 500 }}
                                            />
                                            <Chip
                                                label={userType === 'seller' ? 'Seller' : 'Customer'}
                                                size="small"
                                                color={userType === 'seller' ? 'primary' : 'default'}
                                                variant="outlined"
                                                sx={{ fontWeight: 500 }}
                                            />
                                        </Stack>

                                        <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                                            Member Since: {formatDateTime(user.logCreatedDate)}
                                        </Typography>

                                        <Grid container spacing={2}>
                                            <Grid item xs={12} sm="auto">
                                                <Stack direction="row" spacing={1} alignItems="center">
                                                    <EmailIcon color="action" fontSize="small" />
                                                    <Typography variant="body2">{user.email}</Typography>
                                                </Stack>
                                            </Grid>
                                            <Grid item xs={12} sm="auto">
                                                <Stack direction="row" spacing={1} alignItems="center">
                                                    <PhoneIcon color="action" fontSize="small" />
                                                    <Typography variant="body2">{user.phone}</Typography>
                                                </Stack>
                                            </Grid>
                                            <Grid item xs={12} sm="auto">
                                                <Stack direction="row" spacing={1} alignItems="center">
                                                    <LocationIcon color="action" fontSize="small" />
                                                    <Typography variant="body2">{user.address || 'Address not available'}</Typography>
                                                </Stack>
                                            </Grid>
                                        </Grid>
                                    </Box>
                                </Grid>

                                {/* Action Buttons */}
                                <Grid item xs={12} md="auto">
                                    <Stack direction={{ xs: 'row', md: 'column' }} spacing={2}>
                                        <Button
                                            variant="outlined"
                                            color="primary"
                                            onClick={() => handleOpenActionDialog('status', 'Update User Status', 'Select new status for this user:')}
                                        >
                                            Update Status
                                        </Button>
                                        <Button
                                            variant="outlined"
                                            color="error"
                                            startIcon={<BlockIcon />}
                                            onClick={() => handleOpenActionDialog('block', 'Block User', 'Please provide a reason for blocking this user:')}
                                        >
                                            Block User
                                        </Button>
                                    </Stack>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>

                {/* User Stats */}
                {/* <Grid item xs={12}>
                    <Grid container spacing={3}>
                        {[
                            {
                                title: 'Total Orders',
                                value: userStats?.totalOrders || 0,
                                icon: <CartIcon sx={{ fontSize: 30, color: 'primary.main' }} />,
                                bgcolor: 'primary.light',
                                show: true
                            },
                            {
                                title: 'Total Spent',
                                value: formatPrice(userStats?.totalSpent || 0),
                                icon: <MoneyIcon sx={{ fontSize: 30, color: 'secondary.main' }} />,
                                bgcolor: 'secondary.light',
                                show: true
                            },
                            {
                                title: 'Total Products',
                                value: userStats?.totalProducts || 0,
                                icon: <InventoryIcon sx={{ fontSize: 30, color: 'warning.main' }} />,
                                bgcolor: 'warning.light',
                                show: userType === 'seller'
                            },
                            {
                                title: 'Total Revenue',
                                value: formatPrice(userStats?.totalRevenue || 0),
                                icon: <StoreIcon sx={{ fontSize: 30, color: 'success.main' }} />,
                                bgcolor: 'success.light',
                                show: userType === 'seller'
                            },
                        ].map((stat, index) => (
                            stat.show && (
                                <Grid item xs={12} sm={6} md={3} key={index} >
                                    <Card
                                        elevation={0}
                                        sx={{
                                            border: '2px solid',
                                            borderColor: 'divider',
                                            borderRadius: 2,
                                            height: '100%',
                                            transition: 'transform 0.2s',
                                            '&:hover': {
                                                transform: 'translateY(-4px)',
                                                boxShadow: theme.shadows[4],
                                            }
                                        }}

                                    >
                                        <CardContent sx={{ p: 0 }} style={{ padding: 0 }}>
                                            <Stack direction="row" alignItems="center" spacing={2}>
                                                <Avatar
                                                    variant="rounded"
                                                    sx={{
                                                        width: 56,
                                                        height: 56,
                                                        backgroundColor: stat.bgcolor,
                                                    }}
                                                >
                                                    {stat.icon}
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="h5" fontWeight={700}>
                                                        {stat.value}
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary" fontWeight={500}>
                                                        {stat.title}
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            )
                        ))}
                    </Grid>
                </Grid> */}

                {/* Tabs Section */}
                <Grid item xs={12}>
                    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                        <CardContent sx={{ p: 0 }}>
                            <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2, pt: 2 }}>
                                <Tabs value={tabIndex} onChange={handleTabChange} variant="scrollable" scrollButtons="auto">
                                    {tabConfig.map((tab, index) => (
                                        <Tab
                                            key={tab.id}
                                            label={tab.label}
                                            icon={tab.icon}
                                            iconPosition="start"
                                            sx={{ minHeight: 60 }}
                                        />
                                    ))}
                                </Tabs>
                            </Box>

                            <Box sx={{ p: 3 }}>
                                {renderTabContent()}
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </PageContainer>
    );
};

export default UserDetails;