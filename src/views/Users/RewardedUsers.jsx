import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
    Alert,
    CircularProgress,
    Button,
    Divider,
    FormControl,
    Select,
    MenuItem,
    InputLabel,
    Snackbar,
    Avatar,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
    IconAward,
    IconCoin,
    IconStar,
    IconCrown,
    IconUser,
    IconPhone,
    IconMail,
    IconCopy,
    IconSearch,
    IconRefresh,
    IconDownload,
    IconFilter,
    IconX,
    IconEye,
    IconArrowUpRight,
    IconCheck,
    IconAlertCircle,
    IconCalendar,
} from '@tabler/icons-react';
import { useTheme, alpha } from '@mui/material/styles';
import axios from 'axios';

// components
import PageContainer from 'src/components/container/PageContainer';
import Breadcrumb from 'src/layouts/full/shared/breadcrumb/Breadcrumb';
import StyledIconButton from 'src/components/shared/StyledIconButton';
import BlankCard from 'src/components/shared/BlankCard';
import { URLS } from 'src/Url';

const BCrumb = [
    {
        to: '/',
        title: 'Home',
    },
    {
        title: 'User Management',
    },
    {
        title: 'Rewarded Users',
    },
];

// Helper to generate deterministic avatar colors
const stringToColor = (string = '') => {
    let hash = 0;
    for (let i = 0; i < string.length; i += 1) {
        hash = string.charCodeAt(i) + ((hash << 5) - hash);
    }
    const colors = ['#2563eb', '#7c3aed', '#db2777', '#ea580c', '#16a34a', '#0891b2', '#4f46e5', '#d97706'];
    return colors[Math.abs(hash) % colors.length];
};

const RewardedUsers = () => {
    const theme = useTheme();
    const navigate = useNavigate();

    // Data state
    const [rewardUsers, setRewardUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [paginationMeta, setPaginationMeta] = useState({
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 1,
    });

    // Filters & Pagination state
    const [searchQuery, setSearchQuery] = useState('');
    const [userTypeFilter, setUserTypeFilter] = useState('ALL');
    const [eliteStatusFilter, setEliteStatusFilter] = useState('ALL');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // Selected user for Modal Details View
    const [selectedUser, setSelectedUser] = useState(null);
    const [detailOpen, setDetailOpen] = useState(false);

    // Feedback notification
    const [toast, setToast] = useState({
        open: false,
        message: '',
        severity: 'success',
    });

    const getAuthHeaders = useCallback(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/auth/login', { replace: true });
            return null;
        }
        return {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        };
    }, [navigate]);

    // Format Date & Time helper
    const formatDateTime = (dateStr) => {
        if (!dateStr) return 'N/A';
        try {
            const date = new Date(dateStr);
            return date.toLocaleString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
            });
        } catch (e) {
            return dateStr;
        }
    };

    // Format relative time helper
    const getRelativeTime = (dateStr) => {
        if (!dateStr) return '';
        try {
            const date = new Date(dateStr);
            const now = new Date();
            const diffInSecs = Math.floor((now - date) / 1000);

            if (diffInSecs < 60) return 'Just now';
            if (diffInSecs < 3600) return `${Math.floor(diffInSecs / 60)}m ago`;
            if (diffInSecs < 86400) return `${Math.floor(diffInSecs / 3600)}h ago`;
            if (diffInSecs < 604800) return `${Math.floor(diffInSecs / 86400)}d ago`;
            return '';
        } catch (e) {
            return '';
        }
    };

    // Helper to safely extract user profile object
    const getUserInfo = (item) => {
        const userObj = typeof item?.userId === 'object' && item?.userId !== null ? item.userId : {};
        const name = userObj.name || (typeof item?.userId === 'string' ? item.userId : 'Anonymous User');
        const email = userObj.email || '';
        const phone = userObj.phone || '';
        const status = userObj.status || 'active';
        const userId = userObj._id || (typeof item?.userId === 'string' ? item.userId : null);

        return { name, email, phone, status, userId };
    };

    // Fetch Rewarded Users from API
    const fetchRewardUsers = useCallback(async () => {
        try {
            setLoading(true);
            setError('');
            const headers = getAuthHeaders();
            if (!headers) return;

            const apiPage = page + 1;
            const queryParams = new URLSearchParams({
                page: apiPage.toString(),
                limit: rowsPerPage.toString(),
                userType: userTypeFilter === 'ALL' ? '' : userTypeFilter,
                eliteStatus: eliteStatusFilter === 'ALL' ? '' : eliteStatusFilter,
            });

            const url = `${URLS.GetAllRewardUsers}?${queryParams.toString()}`;
            const payload = {
                page: apiPage,
                limit: rowsPerPage,
                userType: userTypeFilter === 'ALL' ? '' : userTypeFilter,
                eliteStatus: eliteStatusFilter === 'ALL' ? '' : (eliteStatusFilter === 'true'),
            };

            const response = await axios.post(url, payload, headers);

            if (response.data && (response.data.success || Array.isArray(response.data.data))) {
                const list = response.data.data || [];
                setRewardUsers(list);

                if (response.data.pagination) {
                    setPaginationMeta({
                        total: response.data.pagination.total ?? response.data.pagination.totalCount ?? list.length,
                        page: response.data.pagination.page ?? response.data.pagination.currentPage ?? apiPage,
                        limit: response.data.pagination.limit ?? rowsPerPage,
                        totalPages: response.data.pagination.totalPages ?? 1,
                    });
                } else {
                    setPaginationMeta({
                        total: list.length,
                        page: apiPage,
                        limit: rowsPerPage,
                        totalPages: Math.ceil(list.length / rowsPerPage) || 1,
                    });
                }
            } else {
                setRewardUsers([]);
                setError(response.data?.message || 'Failed to fetch reward users');
            }
        } catch (err) {
            console.error('Error fetching reward users:', err);
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError(err.response?.data?.message || err.message || 'Failed to load rewarded users');
            }
        } finally {
            setLoading(false);
        }
    }, [getAuthHeaders, navigate, page, rowsPerPage, userTypeFilter, eliteStatusFilter]);

    useEffect(() => {
        fetchRewardUsers();
    }, [fetchRewardUsers]);

    // Copy to clipboard helper
    const handleCopy = (text, label) => {
        if (!text) return;
        navigator.clipboard.writeText(text);
        setToast({
            open: true,
            message: `${label} copied to clipboard!`,
            severity: 'info',
        });
    };

    // Client-side filtering fallback for instant search responsiveness
    const filteredUsers = useMemo(() => {
        return rewardUsers.filter((item) => {
            const matchesType = userTypeFilter === 'ALL' || item.userType === userTypeFilter;
            const matchesElite =
                eliteStatusFilter === 'ALL' ||
                (eliteStatusFilter === 'true' && item.eliteStatus === true) ||
                (eliteStatusFilter === 'false' && item.eliteStatus === false);

            if (!matchesType || !matchesElite) return false;
            if (!searchQuery.trim()) return true;

            const q = searchQuery.toLowerCase().trim();
            const { name, email, phone, userId } = getUserInfo(item);

            return (
                name.toLowerCase().includes(q) ||
                email.toLowerCase().includes(q) ||
                phone.toLowerCase().includes(q) ||
                (userId && userId.toLowerCase().includes(q)) ||
                (item._id && item._id.toLowerCase().includes(q)) ||
                (item.userType && item.userType.toLowerCase().includes(q))
            );
        });
    }, [rewardUsers, searchQuery, userTypeFilter, eliteStatusFilter]);

    // KPI Metrics calculation
    const stats = useMemo(() => {
        const total = paginationMeta.total || rewardUsers.length;
        const totalPoints = rewardUsers.reduce((sum, u) => sum + (Number(u.totalPoints) || 0), 0);
        const eliteMembers = rewardUsers.filter((u) => u.eliteStatus === true).length;
        const buyers = rewardUsers.filter((u) => u.userType?.toLowerCase() === 'buyer').length;
        const sellers = rewardUsers.filter((u) => u.userType?.toLowerCase() === 'seller').length;

        return {
            total,
            totalPoints,
            eliteMembers,
            buyers,
            sellers,
        };
    }, [rewardUsers, paginationMeta]);

    // Handle export CSV
    const handleExportCSV = () => {
        if (!rewardUsers.length) {
            setToast({
                open: true,
                message: 'No rewarded users available to export.',
                severity: 'warning',
            });
            return;
        }

        const headers = [
            'Reward ID',
            'User ID',
            'User Name',
            'Email',
            'Phone',
            'User Type',
            'Total Points',
            'Reserved Points',
            'Available Points',
            'Elite Status',
            'Account Deactivated By Rewards',
            'User Status',
            'Created At',
            'Updated At',
        ];

        const rows = rewardUsers.map((item) => {
            const { name, email, phone, status, userId } = getUserInfo(item);
            const totalPts = Number(item.totalPoints) || 0;
            const resPts = Number(item.reservedPoints) || 0;
            const availPts = Math.max(0, totalPts - resPts);

            return [
                `"${item._id || ''}"`,
                `"${userId || ''}"`,
                `"${name.replace(/"/g, '""')}"`,
                `"${email.replace(/"/g, '""')}"`,
                `"${phone}"`,
                `"${item.userType || ''}"`,
                totalPts,
                resPts,
                availPts,
                item.eliteStatus ? 'Yes' : 'No',
                item.accountDeactivatedByRewards ? 'Yes' : 'No',
                `"${status}"`,
                `"${formatDateTime(item.createdAt)}"`,
                `"${formatDateTime(item.updatedAt)}"`,
            ];
        });

        const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `bydho_rewarded_users_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setToast({
            open: true,
            message: 'Rewarded users exported to CSV successfully!',
            severity: 'success',
        });
    };

    // Open detail modal
    const handleOpenDetail = (user) => {
        setSelectedUser(user);
        setDetailOpen(true);
    };

    // Close detail modal
    const handleCloseDetail = () => {
        setDetailOpen(false);
    };

    // Navigate to full user details view if user ID is present
    const handleNavigateToUser = (userId) => {
        if (!userId) return;
        navigate(`/users/${userId}`);
    };

    // Handle pagination change
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleClearFilters = () => {
        setSearchQuery('');
        setUserTypeFilter('ALL');
        setEliteStatusFilter('ALL');
        setPage(0);
    };

    const hasActiveFilters = searchQuery.trim() !== '' || userTypeFilter !== 'ALL' || eliteStatusFilter !== 'ALL';

    return (
        <PageContainer title="Rewarded Users" description="Manage user reward points, elite status, and allocations">
            <Breadcrumb
                title="Rewarded Users"
                items={BCrumb}
                subtitle="Track reward point balances, elite status, buyers, and sellers with rewards"
            />

            {/* KPI Metric Cards */}
            <Grid container spacing={3} mb={3}>
                {/* Total Rewarded Users */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card
                        onClick={() => {
                            setUserTypeFilter('ALL');
                            setEliteStatusFilter('ALL');
                            setPage(0);
                        }}
                        sx={{
                            cursor: 'pointer',
                            p: 2.5,
                            borderRadius: 3,
                            border: userTypeFilter === 'ALL' && eliteStatusFilter === 'ALL' && !searchQuery
                                ? `2px solid ${theme.palette.primary.main}`
                                : '1px solid #e5e7eb',
                            boxShadow: '0 4px 18px rgba(0,0,0,0.04)',
                            transition: 'all 0.2s',
                            '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' },
                        }}
                    >
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                            <Box>
                                <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                    Total Rewarded Users
                                </Typography>
                                <Typography variant="h3" fontWeight={700} mt={0.5} color="text.primary">
                                    {stats.total}
                                </Typography>
                            </Box>
                            <Box
                                sx={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: 2.5,
                                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: theme.palette.primary.main,
                                }}
                            >
                                <IconAward size={24} />
                            </Box>
                        </Stack>
                    </Card>
                </Grid>

                {/* Total Points Allocated */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card
                        sx={{
                            p: 2.5,
                            borderRadius: 3,
                            border: '1px solid #e5e7eb',
                            boxShadow: '0 4px 18px rgba(0,0,0,0.04)',
                            transition: 'all 0.2s',
                            '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' },
                        }}
                    >
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                            <Box>
                                <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                    Total Points in Page
                                </Typography>
                                <Typography variant="h3" fontWeight={700} mt={0.5} color="warning.main">
                                    {stats.totalPoints} <Typography component="span" variant="h6" fontWeight={500} color="text.secondary">pts</Typography>
                                </Typography>
                            </Box>
                            <Box
                                sx={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: 2.5,
                                    bgcolor: alpha(theme.palette.warning.main, 0.1),
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: theme.palette.warning.main,
                                }}
                            >
                                <IconCoin size={24} />
                            </Box>
                        </Stack>
                    </Card>
                </Grid>

                {/* Elite Members */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card
                        onClick={() => {
                            setEliteStatusFilter('true');
                            setPage(0);
                        }}
                        sx={{
                            cursor: 'pointer',
                            p: 2.5,
                            borderRadius: 3,
                            border: eliteStatusFilter === 'true'
                                ? `2px solid ${theme.palette.secondary.main}`
                                : '1px solid #e5e7eb',
                            boxShadow: '0 4px 18px rgba(0,0,0,0.04)',
                            transition: 'all 0.2s',
                            '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' },
                        }}
                    >
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                            <Box>
                                <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                    Elite Members
                                </Typography>
                                <Typography variant="h3" fontWeight={700} mt={0.5} color="secondary.main">
                                    {stats.eliteMembers}
                                </Typography>
                            </Box>
                            <Box
                                sx={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: 2.5,
                                    bgcolor: alpha(theme.palette.secondary.main, 0.1),
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: theme.palette.secondary.main,
                                }}
                            >
                                <IconCrown size={24} />
                            </Box>
                        </Stack>
                    </Card>
                </Grid>

                {/* Buyers & Sellers ratio */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card
                        sx={{
                            p: 2.5,
                            borderRadius: 3,
                            border: '1px solid #e5e7eb',
                            boxShadow: '0 4px 18px rgba(0,0,0,0.04)',
                            transition: 'all 0.2s',
                            '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' },
                        }}
                    >
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                            <Box>
                                <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                    Buyers / Sellers
                                </Typography>
                                <Typography variant="h3" fontWeight={700} mt={0.5} color="info.main">
                                    {stats.buyers} <Typography component="span" variant="h5" color="text.secondary">/ {stats.sellers}</Typography>
                                </Typography>
                            </Box>
                            <Box
                                sx={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: 2.5,
                                    bgcolor: alpha(theme.palette.info.main, 0.1),
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: theme.palette.info.main,
                                }}
                            >
                                <IconStar size={24} />
                            </Box>
                        </Stack>
                    </Card>
                </Grid>
            </Grid>

            {/* Error banner if any */}
            {error && (
                <Alert
                    severity="error"
                    sx={{ mb: 3 }}
                    action={
                        <Button color="inherit" size="small" onClick={fetchRewardUsers}>
                            Retry
                        </Button>
                    }
                >
                    {error}
                </Alert>
            )}

            {/* Filter and Search Bar Card */}
            <BlankCard sx={{ mb: 3 }}>
                <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
                    <Grid container spacing={2} alignItems="center">
                        {/* Search Input */}
                        <Grid size={{ xs: 12, md: 4.5 }}>
                            <TextField
                                fullWidth
                                size="small"
                                placeholder="Search by name, phone, email, or user ID..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setPage(0);
                                }}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <IconSearch size={18} color={theme.palette.text.secondary} />
                                        </InputAdornment>
                                    ),
                                    endAdornment: searchQuery ? (
                                        <InputAdornment position="end">
                                            <IconButton size="small" onClick={() => setSearchQuery('')}>
                                                <IconX size={16} />
                                            </IconButton>
                                        </InputAdornment>
                                    ) : null,
                                }}
                            />
                        </Grid>

                        {/* Filter by User Type */}
                        <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
                            <FormControl fullWidth size="small">
                                <InputLabel id="filter-usertype-label">User Type</InputLabel>
                                <Select
                                    labelId="filter-usertype-label"
                                    value={userTypeFilter}
                                    label="User Type"
                                    onChange={(e) => {
                                        setUserTypeFilter(e.target.value);
                                        setPage(0);
                                    }}
                                >
                                    <MenuItem value="ALL">All User Types</MenuItem>
                                    <MenuItem value="Buyer">Buyer</MenuItem>
                                    <MenuItem value="Seller">Seller</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>

                        {/* Filter by Elite Status */}
                        <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
                            <FormControl fullWidth size="small">
                                <InputLabel id="filter-elite-label">Elite Status</InputLabel>
                                <Select
                                    labelId="filter-elite-label"
                                    value={eliteStatusFilter}
                                    label="Elite Status"
                                    onChange={(e) => {
                                        setEliteStatusFilter(e.target.value);
                                        setPage(0);
                                    }}
                                >
                                    <MenuItem value="ALL">All Elite Statuses</MenuItem>
                                    <MenuItem value="true">Elite Members Only</MenuItem>
                                    <MenuItem value="false">Standard Members Only</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>

                        {/* Action Buttons: Refresh, Export, Reset */}
                        <Grid size={{ xs: 12, md: 2.5 }}>
                            <Stack direction="row" spacing={1} justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
                                {hasActiveFilters && (
                                    <Button
                                        variant="outlined"
                                        color="secondary"
                                        size="small"
                                        onClick={handleClearFilters}
                                        startIcon={<IconFilter size={16} />}
                                    >
                                        Reset
                                    </Button>
                                )}
                                <Tooltip title="Refresh Rewarded Users">
                                    <StyledIconButton color="primary" onClick={fetchRewardUsers} disabled={loading}>
                                        <IconRefresh size={18} className={loading ? 'rotating' : ''} />
                                    </StyledIconButton>
                                </Tooltip>
                                <Tooltip title="Export to CSV">
                                    <StyledIconButton color="secondary" onClick={handleExportCSV} disabled={!rewardUsers.length}>
                                        <IconDownload size={18} />
                                    </StyledIconButton>
                                </Tooltip>
                            </Stack>
                        </Grid>
                    </Grid>
                </Box>
            </BlankCard>

            {/* Table Container */}
            <BlankCard>
                <TableContainer component={Paper} elevation={0} sx={{ overflowX: 'auto' }}>
                    <Table sx={{ minWidth: 900 }} aria-label="rewarded users table">
                        <TableHead sx={{ bgcolor: alpha(theme.palette.primary.main, 0.04) }}>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 600, width: 60 }}>#</TableCell>
                                <TableCell sx={{ fontWeight: 600, minWidth: 220 }}>User Details</TableCell>
                                <TableCell sx={{ fontWeight: 600, minWidth: 120 }}>User Type</TableCell>
                                <TableCell sx={{ fontWeight: 600, minWidth: 130 }} align="center">Total Points</TableCell>
                                <TableCell sx={{ fontWeight: 600, minWidth: 130 }} align="center">Reserved Points</TableCell>
                                <TableCell sx={{ fontWeight: 600, minWidth: 130 }} align="center">Available Points</TableCell>
                                <TableCell sx={{ fontWeight: 600, minWidth: 120 }} align="center">Elite Status</TableCell>
                                <TableCell sx={{ fontWeight: 600, minWidth: 120 }}>Account Status</TableCell>
                                <TableCell sx={{ fontWeight: 600, minWidth: 150 }}>Last Updated</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 600, width: 110 }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={10} align="center" sx={{ py: 8 }}>
                                        <CircularProgress size={36} />
                                        <Typography variant="body2" color="text.secondary" mt={2}>
                                            Loading rewarded users...
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : filteredUsers.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={10} align="center" sx={{ py: 8 }}>
                                        <Box
                                            sx={{
                                                width: 64,
                                                height: 64,
                                                borderRadius: '50%',
                                                bgcolor: alpha(theme.palette.primary.main, 0.1),
                                                color: theme.palette.primary.main,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                mx: 'auto',
                                                mb: 2,
                                            }}
                                        >
                                            <IconAward size={32} />
                                        </Box>
                                        <Typography variant="h6" fontWeight={600} gutterBottom>
                                            No Rewarded Users Found
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" mb={2}>
                                            {hasActiveFilters
                                                ? 'No users match your current search or filter criteria.'
                                                : 'There are currently no rewarded users recorded in the system.'}
                                        </Typography>
                                        {hasActiveFilters && (
                                            <Button variant="outlined" size="small" onClick={handleClearFilters}>
                                                Clear Filters
                                            </Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredUsers.map((item, index) => {
                                    const { name, email, phone, status, userId } = getUserInfo(item);
                                    const totalPts = Number(item.totalPoints) || 0;
                                    const resPts = Number(item.reservedPoints) || 0;
                                    const availPts = Math.max(0, totalPts - resPts);
                                    const relativeTime = getRelativeTime(item.updatedAt || item.createdAt);

                                    return (
                                        <TableRow
                                            key={item._id || index}
                                            hover
                                            sx={{
                                                '&:last-child td, &:last-child th': { border: 0 },
                                                transition: 'background-color 0.2s',
                                                cursor: 'pointer',
                                            }}
                                            onClick={() => handleOpenDetail(item)}
                                        >
                                            {/* S.No */}
                                            <TableCell>
                                                <Typography variant="body2" color="text.secondary" fontWeight={500}>
                                                    {page * rowsPerPage + index + 1}
                                                </Typography>
                                            </TableCell>

                                            {/* User Details */}
                                            <TableCell>
                                                <Stack direction="row" spacing={1.5} alignItems="center">
                                                    <Avatar
                                                        sx={{
                                                            bgcolor: stringToColor(name || phone || 'User'),
                                                            width: 38,
                                                            height: 38,
                                                            fontSize: 15,
                                                            fontWeight: 600,
                                                            color: '#fff',
                                                        }}
                                                    >
                                                        {name.charAt(0).toUpperCase()}
                                                    </Avatar>
                                                    <Box sx={{ overflow: 'hidden' }}>
                                                        <Typography variant="subtitle2" fontWeight={600} noWrap>
                                                            {name}
                                                        </Typography>
                                                        {phone && (
                                                            <Stack direction="row" spacing={0.5} alignItems="center">
                                                                <Typography variant="caption" color="text.secondary">
                                                                    {phone}
                                                                </Typography>
                                                                <Tooltip title="Copy Phone">
                                                                    <IconButton
                                                                        size="small"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            handleCopy(phone, 'Phone number');
                                                                        }}
                                                                        sx={{ p: 0.2 }}
                                                                    >
                                                                        <IconCopy size={12} color={theme.palette.text.secondary} />
                                                                    </IconButton>
                                                                </Tooltip>
                                                            </Stack>
                                                        )}
                                                        {email && (
                                                            <Typography
                                                                variant="caption"
                                                                color="text.secondary"
                                                                display="block"
                                                                noWrap
                                                                sx={{ maxWidth: 160 }}
                                                            >
                                                                {email}
                                                            </Typography>
                                                        )}
                                                    </Box>
                                                </Stack>
                                            </TableCell>

                                            {/* User Type */}
                                            <TableCell>
                                                <Chip
                                                    size="small"
                                                    label={item.userType || 'Buyer'}
                                                    sx={{
                                                        bgcolor: item.userType?.toLowerCase() === 'seller' ? '#f3e8ff' : '#eff6ff',
                                                        color: item.userType?.toLowerCase() === 'seller' ? '#7e22ce' : '#1d4ed8',
                                                        border: `1px solid ${item.userType?.toLowerCase() === 'seller' ? '#e9d5ff' : '#bfdbfe'}`,
                                                        fontWeight: 600,
                                                        fontSize: '0.75rem',
                                                    }}
                                                />
                                            </TableCell>

                                            {/* Total Points */}
                                            <TableCell align="center">
                                                <Chip
                                                    size="small"
                                                    icon={<IconCoin size={15} style={{ marginLeft: 6 }} />}
                                                    label={`${totalPts} pts`}
                                                    sx={{
                                                        bgcolor: '#fffbeb',
                                                        color: '#b45309',
                                                        border: '1px solid #fde68a',
                                                        fontWeight: 700,
                                                        fontSize: '0.78rem',
                                                    }}
                                                />
                                            </TableCell>

                                            {/* Reserved Points */}
                                            <TableCell align="center">
                                                <Typography variant="body2" fontWeight={600} color={resPts > 0 ? 'warning.main' : 'text.secondary'}>
                                                    {resPts}
                                                </Typography>
                                            </TableCell>

                                            {/* Available Points */}
                                            <TableCell align="center">
                                                <Typography variant="body2" fontWeight={700} color="success.main">
                                                    {availPts}
                                                </Typography>
                                            </TableCell>

                                            {/* Elite Status */}
                                            <TableCell align="center">
                                                {item.eliteStatus ? (
                                                    <Chip
                                                        size="small"
                                                        icon={<IconCrown size={14} style={{ marginLeft: 6 }} />}
                                                        label="Elite"
                                                        sx={{
                                                            bgcolor: '#fef3c7',
                                                            color: '#92400e',
                                                            border: '1px solid #fcd34d',
                                                            fontWeight: 700,
                                                            fontSize: '0.75rem',
                                                        }}
                                                    />
                                                ) : (
                                                    <Chip
                                                        size="small"
                                                        label="Standard"
                                                        variant="outlined"
                                                        sx={{
                                                            color: 'text.secondary',
                                                            borderColor: '#e5e7eb',
                                                            fontSize: '0.72rem',
                                                        }}
                                                    />
                                                )}
                                            </TableCell>

                                            {/* Account Status */}
                                            <TableCell>
                                                {item.accountDeactivatedByRewards ? (
                                                    <Chip
                                                        size="small"
                                                        label="Reward Deactivated"
                                                        sx={{
                                                            bgcolor: '#fee2e2',
                                                            color: '#b91c1c',
                                                            border: '1px solid #fca5a5',
                                                            fontWeight: 600,
                                                            fontSize: '0.72rem',
                                                        }}
                                                    />
                                                ) : (
                                                    <Chip
                                                        size="small"
                                                        label={status || 'Active'}
                                                        sx={{
                                                            bgcolor: status?.toLowerCase() === 'active' ? '#f0fdf4' : '#f3f4f6',
                                                            color: status?.toLowerCase() === 'active' ? '#15803d' : '#4b5563',
                                                            border: `1px solid ${status?.toLowerCase() === 'active' ? '#bbf7d0' : '#e5e7eb'}`,
                                                            fontWeight: 600,
                                                            fontSize: '0.72rem',
                                                            textTransform: 'capitalize',
                                                        }}
                                                    />
                                                )}
                                            </TableCell>

                                            {/* Last Updated */}
                                            <TableCell>
                                                <Typography variant="body2" fontWeight={500}>
                                                    {formatDateTime(item.updatedAt || item.createdAt)}
                                                </Typography>
                                                {relativeTime && (
                                                    <Typography variant="caption" color="text.secondary">
                                                        {relativeTime}
                                                    </Typography>
                                                )}
                                            </TableCell>

                                            {/* Actions */}
                                            <TableCell align="center" onClick={(e) => e.stopPropagation()}>
                                                <Stack direction="row" spacing={0.5} justifyContent="center">
                                                    <Tooltip title="View Reward Details">
                                                        <StyledIconButton
                                                            color="primary"
                                                            size="small"
                                                            onClick={() => handleOpenDetail(item)}
                                                        >
                                                            <IconEye size={18} />
                                                        </StyledIconButton>
                                                    </Tooltip>

                                                    {userId && (
                                                        <Tooltip title="View User Profile">
                                                            <StyledIconButton
                                                                color="secondary"
                                                                size="small"
                                                                onClick={() => handleNavigateToUser(userId)}
                                                            >
                                                                <IconArrowUpRight size={18} />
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
                    </Table>
                </TableContainer>

                {/* Table Pagination */}
                <Divider />
                <TablePagination
                    rowsPerPageOptions={[5, 10, 20, 50]}
                    component="div"
                    count={paginationMeta.total || filteredUsers.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </BlankCard>

            {/* Detailed View Modal Dialog */}
            <Dialog
                open={detailOpen}
                onClose={handleCloseDetail}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: { borderRadius: 3, p: 1 },
                }}
            >
                {selectedUser && (() => {
                    const { name, email, phone, status, userId } = getUserInfo(selectedUser);
                    const totalPts = Number(selectedUser.totalPoints) || 0;
                    const resPts = Number(selectedUser.reservedPoints) || 0;
                    const availPts = Math.max(0, totalPts - resPts);

                    return (
                        <>
                            <DialogTitle sx={{ pb: 1 }}>
                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                    <Stack direction="row" spacing={1.5} alignItems="center">
                                        <Box
                                            sx={{
                                                width: 40,
                                                height: 40,
                                                borderRadius: 2,
                                                bgcolor: alpha(theme.palette.primary.main, 0.1),
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: theme.palette.primary.main,
                                            }}
                                        >
                                            <IconAward size={22} />
                                        </Box>
                                        <Box>
                                            <Typography variant="h6" fontWeight={700}>
                                                Reward Account Details
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                Reward ID: {selectedUser._id || 'N/A'}
                                            </Typography>
                                        </Box>
                                    </Stack>

                                    <IconButton size="small" onClick={handleCloseDetail}>
                                        <IconX size={20} />
                                    </IconButton>
                                </Stack>
                            </DialogTitle>

                            <Divider />

                            <DialogContent sx={{ py: 2.5 }}>
                                <Grid container spacing={2.5}>
                                    {/* User Profile Card */}
                                    <Grid size={{ xs: 12 }}>
                                        <Paper
                                            variant="outlined"
                                            sx={{
                                                p: 2,
                                                borderRadius: 2,
                                                bgcolor: alpha(theme.palette.primary.main, 0.02),
                                                borderColor: '#e5e7eb',
                                            }}
                                        >
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <Avatar
                                                    sx={{
                                                        bgcolor: stringToColor(name || phone),
                                                        width: 52,
                                                        height: 52,
                                                        fontSize: 20,
                                                        fontWeight: 700,
                                                        color: '#fff',
                                                    }}
                                                >
                                                    {name.charAt(0).toUpperCase()}
                                                </Avatar>
                                                <Box sx={{ flex: 1 }}>
                                                    <Stack direction="row" spacing={1} alignItems="center">
                                                        <Typography variant="h6" fontWeight={700}>
                                                            {name}
                                                        </Typography>
                                                        <Chip
                                                            size="small"
                                                            label={selectedUser.userType || 'Buyer'}
                                                            sx={{
                                                                bgcolor: selectedUser.userType?.toLowerCase() === 'seller' ? '#f3e8ff' : '#eff6ff',
                                                                color: selectedUser.userType?.toLowerCase() === 'seller' ? '#7e22ce' : '#1d4ed8',
                                                                fontWeight: 600,
                                                                fontSize: '0.72rem',
                                                            }}
                                                        />
                                                    </Stack>
                                                    {phone && (
                                                        <Typography variant="body2" color="text.secondary" mt={0.3}>
                                                            Phone: {phone}
                                                        </Typography>
                                                    )}
                                                    {email && (
                                                        <Typography variant="body2" color="text.secondary">
                                                            Email: {email}
                                                        </Typography>
                                                    )}
                                                    {userId && (
                                                        <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                                                            User ID: {userId}
                                                        </Typography>
                                                    )}
                                                </Box>
                                            </Stack>
                                        </Paper>
                                    </Grid>

                                    {/* Points Breakdown Card */}
                                    <Grid size={{ xs: 12 }}>
                                        <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" gutterBottom display="block">
                                            Points Breakdown
                                        </Typography>
                                        <Grid container spacing={1.5}>
                                            <Grid size={{ xs: 4 }}>
                                                <Paper
                                                    variant="outlined"
                                                    sx={{
                                                        p: 1.5,
                                                        textAlign: 'center',
                                                        borderRadius: 2,
                                                        bgcolor: '#fffbeb',
                                                        borderColor: '#fde68a',
                                                    }}
                                                >
                                                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                                        Total Points
                                                    </Typography>
                                                    <Typography variant="h4" fontWeight={700} color="warning.main" mt={0.5}>
                                                        {totalPts}
                                                    </Typography>
                                                </Paper>
                                            </Grid>

                                            <Grid size={{ xs: 4 }}>
                                                <Paper
                                                    variant="outlined"
                                                    sx={{
                                                        p: 1.5,
                                                        textAlign: 'center',
                                                        borderRadius: 2,
                                                        bgcolor: '#f0fdf4',
                                                        borderColor: '#bbf7d0',
                                                    }}
                                                >
                                                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                                        Available
                                                    </Typography>
                                                    <Typography variant="h4" fontWeight={700} color="success.main" mt={0.5}>
                                                        {availPts}
                                                    </Typography>
                                                </Paper>
                                            </Grid>

                                            <Grid size={{ xs: 4 }}>
                                                <Paper
                                                    variant="outlined"
                                                    sx={{
                                                        p: 1.5,
                                                        textAlign: 'center',
                                                        borderRadius: 2,
                                                        bgcolor: '#f3f4f6',
                                                        borderColor: '#e5e7eb',
                                                    }}
                                                >
                                                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                                        Reserved
                                                    </Typography>
                                                    <Typography variant="h4" fontWeight={700} color="text.secondary" mt={0.5}>
                                                        {resPts}
                                                    </Typography>
                                                </Paper>
                                            </Grid>
                                        </Grid>
                                    </Grid>

                                    {/* Account & Membership Flags */}
                                    <Grid size={{ xs: 12 }}>
                                        <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" gutterBottom display="block">
                                            Account Status & Attributes
                                        </Typography>
                                        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, borderColor: '#e5e7eb' }}>
                                            <Stack spacing={1.5}>
                                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                                    <Typography variant="body2" color="text.secondary">
                                                        Elite Membership:
                                                    </Typography>
                                                    {selectedUser.eliteStatus ? (
                                                        <Chip
                                                            size="small"
                                                            icon={<IconCrown size={14} style={{ marginLeft: 6 }} />}
                                                            label="Elite Member"
                                                            sx={{ bgcolor: '#fef3c7', color: '#92400e', fontWeight: 700 }}
                                                        />
                                                    ) : (
                                                        <Typography variant="body2" fontWeight={600}>
                                                            Standard
                                                        </Typography>
                                                    )}
                                                </Stack>

                                                <Divider />

                                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                                    <Typography variant="body2" color="text.secondary">
                                                        Reward Deactivation:
                                                    </Typography>
                                                    <Typography
                                                        variant="body2"
                                                        fontWeight={600}
                                                        color={selectedUser.accountDeactivatedByRewards ? 'error.main' : 'success.main'}
                                                    >
                                                        {selectedUser.accountDeactivatedByRewards ? 'Deactivated by rewards' : 'Active (Normal)'}
                                                    </Typography>
                                                </Stack>

                                                <Divider />

                                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                                    <Typography variant="body2" color="text.secondary">
                                                        User Account Status:
                                                    </Typography>
                                                    <Typography variant="body2" fontWeight={600} sx={{ textTransform: 'capitalize' }}>
                                                        {status}
                                                    </Typography>
                                                </Stack>

                                                <Divider />

                                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                                    <Typography variant="body2" color="text.secondary">
                                                        Created On:
                                                    </Typography>
                                                    <Typography variant="body2" fontWeight={500}>
                                                        {formatDateTime(selectedUser.createdAt)}
                                                    </Typography>
                                                </Stack>

                                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                                    <Typography variant="body2" color="text.secondary">
                                                        Last Updated:
                                                    </Typography>
                                                    <Typography variant="body2" fontWeight={500}>
                                                        {formatDateTime(selectedUser.updatedAt)}
                                                    </Typography>
                                                </Stack>
                                            </Stack>
                                        </Paper>
                                    </Grid>
                                </Grid>
                            </DialogContent>

                            <Divider />

                            <DialogActions sx={{ p: 2, justifyContent: 'space-between' }}>
                                <Button variant="outlined" color="inherit" onClick={handleCloseDetail}>
                                    Close
                                </Button>
                                {userId && (
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        endIcon={<IconArrowUpRight size={18} />}
                                        onClick={() => {
                                            handleCloseDetail();
                                            handleNavigateToUser(userId);
                                        }}
                                    >
                                        View Full Profile
                                    </Button>
                                )}
                            </DialogActions>
                        </>
                    );
                })()}
            </Dialog>

            {/* Notification Toast */}
            <Snackbar
                open={toast.open}
                autoHideDuration={4000}
                onClose={() => setToast((prev) => ({ ...prev, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert
                    onClose={() => setToast((prev) => ({ ...prev, open: false }))}
                    severity={toast.severity}
                    variant="filled"
                    sx={{ width: '100%', boxShadow: 3 }}
                >
                    {toast.message}
                </Alert>
            </Snackbar>
        </PageContainer>
    );
};

export default RewardedUsers;
