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
    IconCrown,
    IconAward,
    IconCoin,
    IconStar,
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
    IconSparkles,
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
        title: 'Elite Members',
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

const EliteMembers = () => {
    const theme = useTheme();
    const navigate = useNavigate();

    // Data state
    const [eliteMembers, setEliteMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [paginationMeta, setPaginationMeta] = useState({
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
    });

    // Filters & Pagination state
    const [searchQuery, setSearchQuery] = useState('');
    const [userTypeFilter, setUserTypeFilter] = useState('ALL');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // Selected user for Modal Details View
    const [selectedMember, setSelectedMember] = useState(null);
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

    // Helper to safely extract user profile object
    const getUserInfo = (item) => {
        const userObj = typeof item?.userId === 'object' && item?.userId !== null ? item.userId : {};
        const name = userObj.name || (typeof item?.userId === 'string' ? item.userId : 'Elite Member');
        const email = userObj.email || '';
        const phone = userObj.phone || '';
        const status = userObj.status || 'active';
        const userId = userObj._id || (typeof item?.userId === 'string' ? item.userId : null);
        const userType = item?.userType || userObj.userType || 'Buyer';

        return { name, email, phone, status, userId, userType };
    };

    // Fetch Elite Members from API
    const fetchEliteMembers = useCallback(async () => {
        try {
            setLoading(true);
            setError('');
            const headers = getAuthHeaders();
            if (!headers) return;

            const apiPage = page + 1;
            const queryParams = new URLSearchParams({
                page: apiPage.toString(),
                limit: rowsPerPage.toString(),
            });
            if (userTypeFilter !== 'ALL') queryParams.append('userType', userTypeFilter);

            const url = `${URLS.GetEliteMembers}?${queryParams.toString()}`;
            const payload = {
                page: apiPage,
                limit: rowsPerPage,
                userType: userTypeFilter === 'ALL' ? '' : userTypeFilter,
            };

            const response = await axios.post(url, payload, headers);

            if (response.data && (response.data.success || Array.isArray(response.data.data))) {
                const list = response.data.data || [];
                setEliteMembers(list);

                if (response.data.pagination) {
                    setPaginationMeta({
                        total: response.data.pagination.total ?? response.data.pagination.totalCount ?? list.length,
                        page: response.data.pagination.page ?? response.data.pagination.currentPage ?? apiPage,
                        limit: response.data.pagination.limit ?? rowsPerPage,
                        totalPages: response.data.pagination.totalPages ?? 0,
                    });
                } else {
                    setPaginationMeta({
                        total: list.length,
                        page: apiPage,
                        limit: rowsPerPage,
                        totalPages: Math.ceil(list.length / rowsPerPage) || 0,
                    });
                }
            } else {
                setEliteMembers([]);
                setError(response.data?.message || 'Failed to fetch elite members');
            }
        } catch (err) {
            console.error('Error fetching elite members:', err);
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError(err.response?.data?.message || err.message || 'Failed to load elite members');
            }
        } finally {
            setLoading(false);
        }
    }, [getAuthHeaders, navigate, page, rowsPerPage, userTypeFilter]);

    useEffect(() => {
        fetchEliteMembers();
    }, [fetchEliteMembers]);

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
    const filteredMembers = useMemo(() => {
        return eliteMembers.filter((item) => {
            const { name, email, phone, status, userId, userType } = getUserInfo(item);

            const matchesType = userTypeFilter === 'ALL' || userType === userTypeFilter;
            const matchesStatus =
                statusFilter === 'ALL' ||
                (statusFilter === 'active' && !item.accountDeactivatedByRewards && status === 'active') ||
                (statusFilter === 'deactivated' && item.accountDeactivatedByRewards);

            if (!matchesType || !matchesStatus) return false;
            if (!searchQuery.trim()) return true;

            const q = searchQuery.toLowerCase().trim();

            return (
                name.toLowerCase().includes(q) ||
                email.toLowerCase().includes(q) ||
                phone.toLowerCase().includes(q) ||
                (userId && userId.toLowerCase().includes(q)) ||
                (item._id && item._id.toLowerCase().includes(q)) ||
                userType.toLowerCase().includes(q)
            );
        });
    }, [eliteMembers, searchQuery, userTypeFilter, statusFilter]);

    // KPI Metrics calculation
    const stats = useMemo(() => {
        const total = paginationMeta.total || eliteMembers.length;
        const totalPoints = eliteMembers.reduce((sum, u) => sum + (Number(u.totalPoints) || 0), 0);
        const buyers = eliteMembers.filter((u) => (u.userType || u.userId?.userType)?.toLowerCase() === 'buyer').length;
        const sellers = eliteMembers.filter((u) => (u.userType || u.userId?.userType)?.toLowerCase() === 'seller').length;

        return {
            total,
            totalPoints,
            buyers,
            sellers,
        };
    }, [eliteMembers, paginationMeta]);

    // Handle export CSV
    const handleExportCSV = () => {
        if (!eliteMembers.length) {
            setToast({
                open: true,
                message: 'No elite members available to export.',
                severity: 'warning',
            });
            return;
        }

        const headers = [
            'Member ID',
            'User ID',
            'Name',
            'Email',
            'Phone',
            'User Type',
            'Total Points',
            'Elite Status',
            'Account Deactivated By Rewards',
            'Status',
            'Created Date',
        ];

        const rows = eliteMembers.map((item) => {
            const { name, email, phone, status, userId, userType } = getUserInfo(item);
            const totalPts = Number(item.totalPoints) || 0;

            return [
                `"${item._id || ''}"`,
                `"${userId || ''}"`,
                `"${name.replace(/"/g, '""')}"`,
                `"${email.replace(/"/g, '""')}"`,
                `"${phone}"`,
                `"${userType}"`,
                totalPts,
                item.eliteStatus ? 'Yes' : 'No',
                item.accountDeactivatedByRewards ? 'Yes' : 'No',
                `"${status}"`,
                `"${formatDateTime(item.createdAt)}"`,
            ];
        });

        const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `bydho_elite_members_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setToast({
            open: true,
            message: 'Elite members exported to CSV successfully!',
            severity: 'success',
        });
    };

    // Open detail modal
    const handleOpenDetail = (member) => {
        setSelectedMember(member);
        setDetailOpen(true);
    };

    // Close detail modal
    const handleCloseDetail = () => {
        setSelectedMember(false);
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
        setStatusFilter('ALL');
        setPage(0);
    };

    const hasActiveFilters = searchQuery.trim() !== '' || userTypeFilter !== 'ALL' || statusFilter !== 'ALL';

    return (
        <PageContainer title="Elite Members" description="View and manage VIP and Elite reward program members">
            <Breadcrumb
                title="Elite Members"
                items={BCrumb}
                subtitle="Exclusive VIP members with premier reward allocations and elite perks"
            />

            {/* KPI Metric Cards */}
            <Grid container spacing={3} mb={3}>
                {/* Total Elite Members */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card
                        onClick={() => {
                            setUserTypeFilter('ALL');
                            setStatusFilter('ALL');
                            setPage(0);
                        }}
                        sx={{
                            cursor: 'pointer',
                            p: 2.5,
                            borderRadius: 3,
                            border: userTypeFilter === 'ALL' && statusFilter === 'ALL' && !searchQuery
                                ? `2px solid ${theme.palette.warning.main}`
                                : '1px solid #e5e7eb',
                            boxShadow: '0 4px 18px rgba(0,0,0,0.04)',
                            transition: 'all 0.2s',
                            '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' },
                        }}
                    >
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                            <Box>
                                <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                    Total Elite Members
                                </Typography>
                                <Typography variant="h3" fontWeight={700} mt={0.5} color="warning.main">
                                    {stats.total}
                                </Typography>
                            </Box>
                            <Box
                                sx={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: 2.5,
                                    bgcolor: alpha(theme.palette.warning.main, 0.12),
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: theme.palette.warning.main,
                                }}
                            >
                                <IconCrown size={26} />
                            </Box>
                        </Stack>
                    </Card>
                </Grid>

                {/* Total Points Held */}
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
                                    Total Elite Points
                                </Typography>
                                <Typography variant="h3" fontWeight={700} mt={0.5} color="text.primary">
                                    {stats.totalPoints} <Typography component="span" variant="h6" fontWeight={500} color="text.secondary">pts</Typography>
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
                                <IconCoin size={24} />
                            </Box>
                        </Stack>
                    </Card>
                </Grid>

                {/* Elite Buyers */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card
                        onClick={() => {
                            setUserTypeFilter('Buyer');
                            setPage(0);
                        }}
                        sx={{
                            cursor: 'pointer',
                            p: 2.5,
                            borderRadius: 3,
                            border: userTypeFilter === 'Buyer'
                                ? `2px solid ${theme.palette.info.main}`
                                : '1px solid #e5e7eb',
                            boxShadow: '0 4px 18px rgba(0,0,0,0.04)',
                            transition: 'all 0.2s',
                            '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' },
                        }}
                    >
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                            <Box>
                                <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                    Elite Buyers
                                </Typography>
                                <Typography variant="h3" fontWeight={700} mt={0.5} color="info.main">
                                    {stats.buyers}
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

                {/* Elite Sellers */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card
                        onClick={() => {
                            setUserTypeFilter('Seller');
                            setPage(0);
                        }}
                        sx={{
                            cursor: 'pointer',
                            p: 2.5,
                            borderRadius: 3,
                            border: userTypeFilter === 'Seller'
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
                                    Elite Sellers
                                </Typography>
                                <Typography variant="h3" fontWeight={700} mt={0.5} color="secondary.main">
                                    {stats.sellers}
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
                                <IconSparkles size={24} />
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
                        <Button color="inherit" size="small" onClick={fetchEliteMembers}>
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
                        <Grid size={{ xs: 12, md: 5 }}>
                            <TextField
                                fullWidth
                                size="small"
                                placeholder="Search elite members by name, phone, email, or user ID..."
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

                        {/* Filter by Member Type */}
                        <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
                            <FormControl fullWidth size="small">
                                <InputLabel id="filter-usertype-label">Member Type</InputLabel>
                                <Select
                                    labelId="filter-usertype-label"
                                    value={userTypeFilter}
                                    label="Member Type"
                                    onChange={(e) => {
                                        setUserTypeFilter(e.target.value);
                                        setPage(0);
                                    }}
                                >
                                    <MenuItem value="ALL">All Types</MenuItem>
                                    <MenuItem value="Buyer">Buyer</MenuItem>
                                    <MenuItem value="Seller">Seller</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>

                        {/* Filter by Account Status */}
                        <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                            <FormControl fullWidth size="small">
                                <InputLabel id="filter-status-label">Status</InputLabel>
                                <Select
                                    labelId="filter-status-label"
                                    value={statusFilter}
                                    label="Status"
                                    onChange={(e) => {
                                        setStatusFilter(e.target.value);
                                        setPage(0);
                                    }}
                                >
                                    <MenuItem value="ALL">All Statuses</MenuItem>
                                    <MenuItem value="active">Active</MenuItem>
                                    <MenuItem value="deactivated">Deactivated</MenuItem>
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
                                <Tooltip title="Refresh Elite Members">
                                    <StyledIconButton color="primary" onClick={fetchEliteMembers} disabled={loading}>
                                        <IconRefresh size={18} className={loading ? 'rotating' : ''} />
                                    </StyledIconButton>
                                </Tooltip>
                                <Tooltip title="Export to CSV">
                                    <StyledIconButton color="secondary" onClick={handleExportCSV} disabled={!eliteMembers.length}>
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
                    <Table sx={{ minWidth: 850 }} aria-label="elite members table">
                        <TableHead sx={{ bgcolor: alpha(theme.palette.warning.main, 0.06) }}>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 600, width: 60 }}>#</TableCell>
                                <TableCell sx={{ fontWeight: 600, minWidth: 220 }}>Member Details</TableCell>
                                <TableCell sx={{ fontWeight: 600, minWidth: 120 }}>Member Type</TableCell>
                                <TableCell sx={{ fontWeight: 600, minWidth: 140 }} align="center">Total Points</TableCell>
                                <TableCell sx={{ fontWeight: 600, minWidth: 140 }} align="center">Membership Tier</TableCell>
                                <TableCell sx={{ fontWeight: 600, minWidth: 130 }}>Account Status</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 600, width: 110 }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                                        <CircularProgress size={36} color="warning" />
                                        <Typography variant="body2" color="text.secondary" mt={2}>
                                            Loading elite members...
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : filteredMembers.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                                        <Box
                                            sx={{
                                                width: 72,
                                                height: 72,
                                                borderRadius: '50%',
                                                bgcolor: alpha(theme.palette.warning.main, 0.12),
                                                color: theme.palette.warning.main,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                mx: 'auto',
                                                mb: 2,
                                                border: `2px dashed ${alpha(theme.palette.warning.main, 0.4)}`,
                                            }}
                                        >
                                            <IconCrown size={36} />
                                        </Box>
                                        <Typography variant="h6" fontWeight={700} gutterBottom>
                                            No Elite Members Found
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 460, mx: 'auto', mb: 2.5 }}>
                                            {hasActiveFilters
                                                ? 'No members match your current filter settings.'
                                                : 'There are currently no users holding Elite Membership status in Bydho. As users accumulate qualifying reward points, they will appear here.'}
                                        </Typography>
                                        <Stack direction="row" spacing={1.5} justifyContent="center">
                                            {hasActiveFilters && (
                                                <Button variant="outlined" size="small" onClick={handleClearFilters}>
                                                    Clear Filters
                                                </Button>
                                            )}
                                            <Button
                                                variant="contained"
                                                color="warning"
                                                size="small"
                                                startIcon={<IconAward size={16} />}
                                                onClick={() => navigate('/rewarded-users')}
                                                sx={{ color: '#fff' }}
                                            >
                                                View Rewarded Users
                                            </Button>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredMembers.map((item, index) => {
                                    const { name, email, phone, status, userId, userType } = getUserInfo(item);
                                    const totalPts = Number(item.totalPoints) || 0;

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

                                            {/* Member Details */}
                                            <TableCell>
                                                <Stack direction="row" spacing={1.5} alignItems="center">
                                                    <Box sx={{ position: 'relative' }}>
                                                        <Avatar
                                                            sx={{
                                                                bgcolor: stringToColor(name || phone || 'User'),
                                                                width: 40,
                                                                height: 40,
                                                                fontSize: 16,
                                                                fontWeight: 700,
                                                                color: '#fff',
                                                                border: '2px solid #f59e0b',
                                                            }}
                                                        >
                                                            {name.charAt(0).toUpperCase()}
                                                        </Avatar>
                                                        <Box
                                                            sx={{
                                                                position: 'absolute',
                                                                bottom: -4,
                                                                right: -4,
                                                                bgcolor: '#f59e0b',
                                                                color: '#fff',
                                                                borderRadius: '50%',
                                                                width: 18,
                                                                height: 18,
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                            }}
                                                        >
                                                            <IconCrown size={11} />
                                                        </Box>
                                                    </Box>
                                                    <Box sx={{ overflow: 'hidden' }}>
                                                        <Typography variant="subtitle2" fontWeight={700} noWrap>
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
                                                                sx={{ maxWidth: 170 }}
                                                            >
                                                                {email}
                                                            </Typography>
                                                        )}
                                                    </Box>
                                                </Stack>
                                            </TableCell>

                                            {/* Member Type */}
                                            <TableCell>
                                                <Chip
                                                    size="small"
                                                    label={userType}
                                                    sx={{
                                                        bgcolor: userType?.toLowerCase() === 'seller' ? '#f3e8ff' : '#eff6ff',
                                                        color: userType?.toLowerCase() === 'seller' ? '#7e22ce' : '#1d4ed8',
                                                        border: `1px solid ${userType?.toLowerCase() === 'seller' ? '#e9d5ff' : '#bfdbfe'}`,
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
                                                        fontSize: '0.8rem',
                                                    }}
                                                />
                                            </TableCell>

                                            {/* Elite Status Badge */}
                                            <TableCell align="center">
                                                <Chip
                                                    size="small"
                                                    icon={<IconCrown size={15} style={{ marginLeft: 6 }} />}
                                                    label="Elite VIP"
                                                    sx={{
                                                        bgcolor: '#fef3c7',
                                                        color: '#92400e',
                                                        border: '1px solid #fcd34d',
                                                        fontWeight: 700,
                                                        fontSize: '0.75rem',
                                                    }}
                                                />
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

                                            {/* Actions */}
                                            <TableCell align="center" onClick={(e) => e.stopPropagation()}>
                                                <Stack direction="row" spacing={0.5} justifyContent="center">
                                                    <Tooltip title="View Member Details">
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
                    count={paginationMeta.total || filteredMembers.length}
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
                {selectedMember && (() => {
                    const { name, email, phone, status, userId, userType } = getUserInfo(selectedMember);
                    const totalPts = Number(selectedMember.totalPoints) || 0;

                    return (
                        <>
                            <DialogTitle sx={{ pb: 1 }}>
                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                    <Stack direction="row" spacing={1.5} alignItems="center">
                                        <Box
                                            sx={{
                                                width: 42,
                                                height: 42,
                                                borderRadius: 2,
                                                bgcolor: alpha(theme.palette.warning.main, 0.15),
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: theme.palette.warning.main,
                                            }}
                                        >
                                            <IconCrown size={24} />
                                        </Box>
                                        <Box>
                                            <Typography variant="h6" fontWeight={700}>
                                                Elite Member Profile
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                Record ID: {selectedMember._id || 'N/A'}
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
                                    {/* Member Profile Header */}
                                    <Grid size={{ xs: 12 }}>
                                        <Paper
                                            variant="outlined"
                                            sx={{
                                                p: 2.5,
                                                borderRadius: 2,
                                                background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(245, 158, 11, 0.02) 100%)',
                                                borderColor: '#fde68a',
                                            }}
                                        >
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <Box sx={{ position: 'relative' }}>
                                                    <Avatar
                                                        sx={{
                                                            bgcolor: stringToColor(name || phone),
                                                            width: 56,
                                                            height: 56,
                                                            fontSize: 22,
                                                            fontWeight: 700,
                                                            color: '#fff',
                                                            border: '2px solid #f59e0b',
                                                        }}
                                                    >
                                                        {name.charAt(0).toUpperCase()}
                                                    </Avatar>
                                                    <Box
                                                        sx={{
                                                            position: 'absolute',
                                                            bottom: -4,
                                                            right: -4,
                                                            bgcolor: '#f59e0b',
                                                            color: '#fff',
                                                            borderRadius: '50%',
                                                            width: 20,
                                                            height: 20,
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                        }}
                                                    >
                                                        <IconCrown size={12} />
                                                    </Box>
                                                </Box>
                                                <Box sx={{ flex: 1 }}>
                                                    <Stack direction="row" spacing={1} alignItems="center">
                                                        <Typography variant="h6" fontWeight={700}>
                                                            {name}
                                                        </Typography>
                                                        <Chip
                                                            size="small"
                                                            icon={<IconCrown size={13} style={{ marginLeft: 4 }} />}
                                                            label="Elite VIP"
                                                            sx={{
                                                                bgcolor: '#fef3c7',
                                                                color: '#92400e',
                                                                fontWeight: 700,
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

                                    {/* Points and Tier Card */}
                                    <Grid size={{ xs: 12 }}>
                                        <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" gutterBottom display="block">
                                            Reward Standing
                                        </Typography>
                                        <Paper
                                            variant="outlined"
                                            sx={{
                                                p: 2,
                                                borderRadius: 2,
                                                bgcolor: '#fffbeb',
                                                borderColor: '#fde68a',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                            }}
                                        >
                                            <Box>
                                                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                                    Accumulated Points
                                                </Typography>
                                                <Typography variant="h3" fontWeight={700} color="warning.main" mt={0.5}>
                                                    {totalPts} <Typography component="span" variant="h6" fontWeight={600} color="text.secondary">points</Typography>
                                                </Typography>
                                            </Box>
                                            <Chip
                                                size="medium"
                                                label={userType}
                                                sx={{
                                                    bgcolor: userType?.toLowerCase() === 'seller' ? '#f3e8ff' : '#eff6ff',
                                                    color: userType?.toLowerCase() === 'seller' ? '#7e22ce' : '#1d4ed8',
                                                    fontWeight: 700,
                                                    fontSize: '0.82rem',
                                                    px: 1,
                                                }}
                                            />
                                        </Paper>
                                    </Grid>

                                    {/* Account Attributes */}
                                    <Grid size={{ xs: 12 }}>
                                        <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" gutterBottom display="block">
                                            Membership Details
                                        </Typography>
                                        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, borderColor: '#e5e7eb' }}>
                                            <Stack spacing={1.5}>
                                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                                    <Typography variant="body2" color="text.secondary">
                                                        Elite Status:
                                                    </Typography>
                                                    <Chip
                                                        size="small"
                                                        label="Confirmed Elite"
                                                        color="success"
                                                        variant="outlined"
                                                        sx={{ fontWeight: 600 }}
                                                    />
                                                </Stack>

                                                <Divider />

                                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                                    <Typography variant="body2" color="text.secondary">
                                                        Reward Deactivation:
                                                    </Typography>
                                                    <Typography
                                                        variant="body2"
                                                        fontWeight={600}
                                                        color={selectedMember.accountDeactivatedByRewards ? 'error.main' : 'success.main'}
                                                    >
                                                        {selectedMember.accountDeactivatedByRewards ? 'Deactivated by rewards' : 'Active (Normal)'}
                                                    </Typography>
                                                </Stack>

                                                <Divider />

                                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                                    <Typography variant="body2" color="text.secondary">
                                                        Account Status:
                                                    </Typography>
                                                    <Typography variant="body2" fontWeight={600} sx={{ textTransform: 'capitalize' }}>
                                                        {status}
                                                    </Typography>
                                                </Stack>

                                                {selectedMember.createdAt && (
                                                    <>
                                                        <Divider />
                                                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                                                            <Typography variant="body2" color="text.secondary">
                                                                Member Since:
                                                            </Typography>
                                                            <Typography variant="body2" fontWeight={500}>
                                                                {formatDateTime(selectedMember.createdAt)}
                                                            </Typography>
                                                        </Stack>
                                                    </>
                                                )}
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
                                        color="warning"
                                        endIcon={<IconArrowUpRight size={18} />}
                                        onClick={() => {
                                            handleCloseDetail();
                                            handleNavigateToUser(userId);
                                        }}
                                        sx={{ color: '#fff' }}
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

export default EliteMembers;
