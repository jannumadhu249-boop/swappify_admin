import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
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
    Alert,
    CircularProgress,
    Button,
    Divider,
    FormControl,
    Select,
    MenuItem,
    Snackbar,
    Avatar,
    Tabs,
    Tab,
    Grid as MuiGrid,
    InputBase,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
    IconTicket,
    IconSend,
    IconMessageDots,
    IconRefresh,
    IconCheck,
    IconClock,
    IconAlertCircle,
    IconCircleCheck,
    IconLock,
    IconUser,
    IconSearch,
    IconEye,
    IconCopy,
} from '@tabler/icons-react';
import { useTheme, alpha } from '@mui/material/styles';
import axios from 'axios';

// components
import PageContainer from 'src/components/container/PageContainer';
import Breadcrumb from 'src/layouts/full/shared/breadcrumb/Breadcrumb';
import StyledIconButton from 'src/components/shared/StyledIconButton';
import { URLS } from 'src/Url';

export const allowedStatuses = [
    'open',
    'inprogress',
    'resolved',
    'closed',
];

const statusConfig = {
    open: {
        label: 'Open',
        color: 'warning',
        bg: '#fff8e6',
        text: '#d97706',
        border: '#fde68a',
        icon: IconClock,
    },
    inprogress: {
        label: 'In Progress',
        color: 'info',
        bg: '#eff6ff',
        text: '#2563eb',
        border: '#bfdbfe',
        icon: IconAlertCircle,
    },
    resolved: {
        label: 'Resolved',
        color: 'success',
        bg: '#f0fdf4',
        text: '#16a34a',
        border: '#bbf7d0',
        icon: IconCircleCheck,
    },
    closed: {
        label: 'Closed',
        color: 'default',
        bg: '#f3f4f6',
        text: '#6b7280',
        border: '#e5e7eb',
        icon: IconLock,
    },
};

const BCrumb = [
    {
        to: '/',
        title: 'Home',
    },
    {
        title: 'Support Tickets',
    },
];

const Tickets = () => {
    const theme = useTheme();
    const navigate = useNavigate();

    // Tickets state
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        total: 0,
        open: 0,
        inprogress: 0,
        resolved: 0,
        closed: 0,
    });
    const [statsLoading, setStatsLoading] = useState(false);

    // Filters & Pagination
    const [statusFilter, setStatusFilter] = useState(''); // '' means all
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('ALL');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalTickets, setTotalTickets] = useState(0);

    // Table row updating state
    const [updatingStatus, setUpdatingStatus] = useState(false);

    // Feedback notifications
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

    // Fetch Stats
    const fetchTicketStats = useCallback(async () => {
        try {
            setStatsLoading(true);
            const headers = getAuthHeaders();
            if (!headers) return;

            const response = await axios.post(URLS.GetTicketStats, {}, headers);
            if (response.data && response.data.success && response.data.data) {
                setStats(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching ticket stats:', error);
        } finally {
            setStatsLoading(false);
        }
    }, [getAuthHeaders]);

    // Fetch All Tickets with filters & pagination
    const fetchTickets = useCallback(async () => {
        try {
            setLoading(true);
            const headers = getAuthHeaders();
            if (!headers) return;

            const apiPage = page + 1;
            const statusParam = statusFilter ? encodeURIComponent(statusFilter) : '';
            const url = `${URLS.GetAllTickets}?page=${apiPage}&limit=${rowsPerPage}&status=${statusParam}`;

            const response = await axios.post(url, {}, headers);
            if (response.data && response.data.success) {
                setTickets(response.data.data || []);
                if (response.data.pagination) {
                    setTotalTickets(response.data.pagination.total || 0);
                }
            } else {
                setTickets([]);
                setTotalTickets(0);
            }
        } catch (error) {
            console.error('Error fetching tickets:', error);
            setToast({
                open: true,
                message: error.response?.data?.message || 'Failed to load tickets',
                severity: 'error',
            });
        } finally {
            setLoading(false);
        }
    }, [getAuthHeaders, page, rowsPerPage, statusFilter]);

    useEffect(() => {
        fetchTicketStats();
    }, [fetchTicketStats]);

    useEffect(() => {
        fetchTickets();
    }, [fetchTickets]);

    // Navigate to dedicated Ticket Chat page
    const handleOpenTicketChat = (ticketId) => {
        navigate(`/tickets/${ticketId}`);
    };

    // Update Status
    const handleUpdateStatus = async (ticketId, newStatus) => {
        try {
            setUpdatingStatus(true);
            const headers = getAuthHeaders();
            if (!headers) return;

            const payload = { status: newStatus };
            const response = await axios.post(`${URLS.UpdateTicketStatus}/${ticketId}`, payload, headers);

            if (response.data && response.data.success) {
                setToast({
                    open: true,
                    message: `Status updated to ${statusConfig[newStatus]?.label || newStatus}`,
                    severity: 'success',
                });

                // Refresh table & stats
                fetchTickets();
                fetchTicketStats();
            } else {
                setToast({
                    open: true,
                    message: response.data?.message || 'Failed to update status',
                    severity: 'error',
                });
            }
        } catch (error) {
            console.error('Error updating status:', error);
            setToast({
                open: true,
                message: error.response?.data?.message || 'Failed to update status',
                severity: 'error',
            });
        } finally {
            setUpdatingStatus(false);
        }
    };

    // Copy to clipboard helper
    const handleCopy = (text, label) => {
        navigator.clipboard.writeText(text);
        setToast({
            open: true,
            message: `${label} copied to clipboard!`,
            severity: 'info',
        });
    };

    // Format Date & Time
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

    // Filter tickets locally for search query and category
    const categoriesList = Array.from(new Set(tickets.map((t) => t.category).filter(Boolean)));

    const filteredTickets = tickets.filter((ticket) => {
        const matchesCategory = categoryFilter === 'ALL' || ticket.category === categoryFilter;
        if (!searchQuery.trim()) return matchesCategory;

        const q = searchQuery.toLowerCase();
        const matchesSearch =
            ticket.ticketNumber?.toLowerCase().includes(q) ||
            ticket.subject?.toLowerCase().includes(q) ||
            ticket.description?.toLowerCase().includes(q) ||
            ticket.category?.toLowerCase().includes(q) ||
            ticket.userId?.toLowerCase().includes(q);

        return matchesCategory && matchesSearch;
    });

    const handleTabChange = (event, newValue) => {
        setStatusFilter(newValue);
        setPage(0);
    };

    return (
        <PageContainer title="Support Tickets" description="Support ticket management and customer communication">
            <Breadcrumb title="Support Tickets" items={BCrumb} subtitle="Manage customer queries, chat responses, and ticket resolution lifecycle" />

            {/* Stat Cards Row */}
            <Grid container spacing={3} mb={3}>
                {/* Total */}
                <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
                    <Card
                        onClick={() => { setStatusFilter(''); setPage(0); }}
                        sx={{
                            cursor: 'pointer',
                            p: 2.5,
                            borderRadius: 3,
                            border: statusFilter === '' ? `2px solid ${theme.palette.primary.main}` : '1px solid #e5e7eb',
                            boxShadow: '0 4px 18px rgba(0,0,0,0.04)',
                            transition: 'all 0.2s',
                            '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' },
                        }}
                    >
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                            <Box>
                                <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                    Total Tickets
                                </Typography>
                                <Typography variant="h3" fontWeight={700} mt={0.5} color="text.primary">
                                    {stats.total ?? 0}
                                </Typography>
                            </Box>
                            <Box
                                sx={{
                                    width: 46,
                                    height: 46,
                                    borderRadius: 2.5,
                                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'primary.main',
                                }}
                            >
                                <IconTicket size={24} />
                            </Box>
                        </Stack>
                    </Card>
                </Grid>

                {/* Open */}
                <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
                    <Card
                        onClick={() => { setStatusFilter('open'); setPage(0); }}
                        sx={{
                            cursor: 'pointer',
                            p: 2.5,
                            borderRadius: 3,
                            border: statusFilter === 'open' ? '2px solid #f59e0b' : '1px solid #e5e7eb',
                            boxShadow: '0 4px 18px rgba(0,0,0,0.04)',
                            transition: 'all 0.2s',
                            '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' },
                        }}
                    >
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                            <Box>
                                <Typography variant="caption" color="warning.main" fontWeight={700} textTransform="uppercase">
                                    Open
                                </Typography>
                                <Typography variant="h3" fontWeight={700} mt={0.5} color="warning.main">
                                    {stats.open ?? 0}
                                </Typography>
                            </Box>
                            <Box
                                sx={{
                                    width: 46,
                                    height: 46,
                                    borderRadius: 2.5,
                                    bgcolor: '#fff8e6',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#d97706',
                                }}
                            >
                                <IconClock size={24} />
                            </Box>
                        </Stack>
                    </Card>
                </Grid>

                {/* In Progress */}
                <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
                    <Card
                        onClick={() => { setStatusFilter('inprogress'); setPage(0); }}
                        sx={{
                            cursor: 'pointer',
                            p: 2.5,
                            borderRadius: 3,
                            border: statusFilter === 'inprogress' ? '2px solid #3b82f6' : '1px solid #e5e7eb',
                            boxShadow: '0 4px 18px rgba(0,0,0,0.04)',
                            transition: 'all 0.2s',
                            '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' },
                        }}
                    >
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                            <Box>
                                <Typography variant="caption" color="info.main" fontWeight={700} textTransform="uppercase">
                                    In Progress
                                </Typography>
                                <Typography variant="h3" fontWeight={700} mt={0.5} color="info.main">
                                    {stats.inprogress ?? 0}
                                </Typography>
                            </Box>
                            <Box
                                sx={{
                                    width: 46,
                                    height: 46,
                                    borderRadius: 2.5,
                                    bgcolor: '#eff6ff',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#2563eb',
                                }}
                            >
                                <IconAlertCircle size={24} />
                            </Box>
                        </Stack>
                    </Card>
                </Grid>

                {/* Resolved */}
                <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
                    <Card
                        onClick={() => { setStatusFilter('resolved'); setPage(0); }}
                        sx={{
                            cursor: 'pointer',
                            p: 2.5,
                            borderRadius: 3,
                            border: statusFilter === 'resolved' ? '2px solid #10b981' : '1px solid #e5e7eb',
                            boxShadow: '0 4px 18px rgba(0,0,0,0.04)',
                            transition: 'all 0.2s',
                            '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' },
                        }}
                    >
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                            <Box>
                                <Typography variant="caption" color="success.main" fontWeight={700} textTransform="uppercase">
                                    Resolved
                                </Typography>
                                <Typography variant="h3" fontWeight={700} mt={0.5} color="success.main">
                                    {stats.resolved ?? 0}
                                </Typography>
                            </Box>
                            <Box
                                sx={{
                                    width: 46,
                                    height: 46,
                                    borderRadius: 2.5,
                                    bgcolor: '#f0fdf4',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#16a34a',
                                }}
                            >
                                <IconCircleCheck size={24} />
                            </Box>
                        </Stack>
                    </Card>
                </Grid>

                {/* Closed */}
                <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
                    <Card
                        onClick={() => { setStatusFilter('closed'); setPage(0); }}
                        sx={{
                            cursor: 'pointer',
                            p: 2.5,
                            borderRadius: 3,
                            border: statusFilter === 'closed' ? '2px solid #6b7280' : '1px solid #e5e7eb',
                            boxShadow: '0 4px 18px rgba(0,0,0,0.04)',
                            transition: 'all 0.2s',
                            '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' },
                        }}
                    >
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                            <Box>
                                <Typography variant="caption" color="text.secondary" fontWeight={700} textTransform="uppercase">
                                    Closed
                                </Typography>
                                <Typography variant="h3" fontWeight={700} mt={0.5} color="text.secondary">
                                    {stats.closed ?? 0}
                                </Typography>
                            </Box>
                            <Box
                                sx={{
                                    width: 46,
                                    height: 46,
                                    borderRadius: 2.5,
                                    bgcolor: '#f3f4f6',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#6b7280',
                                }}
                            >
                                <IconLock size={24} />
                            </Box>
                        </Stack>
                    </Card>
                </Grid>
            </Grid>

            {/* Main Content Card */}
            <Card sx={{ borderRadius: 3, boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }}>
                {/* Header Toolbar & Tabs */}
                <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 3, pt: 2.5 }}>
                    <Stack
                        direction={{ xs: 'column', md: 'row' }}
                        spacing={2}
                        justifyContent="space-between"
                        alignItems={{ xs: 'stretch', md: 'center' }}
                        mb={2}
                    >
                        {/* Status Tabs */}
                        <Tabs
                            value={statusFilter}
                            onChange={handleTabChange}
                            variant="scrollable"
                            scrollButtons="auto"
                            sx={{
                                '& .MuiTab-root': {
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    fontSize: '0.925rem',
                                    minHeight: 44,
                                    minWidth: 'auto',
                                    px: 2,
                                },
                            }}
                        >
                            <Tab label={`All (${stats.total || 0})`} value="" />
                            <Tab label={`Open (${stats.open || 0})`} value="open" />
                            <Tab label={`In Progress (${stats.inprogress || 0})`} value="inprogress" />
                            <Tab label={`Resolved (${stats.resolved || 0})`} value="resolved" />
                            <Tab label={`Closed (${stats.closed || 0})`} value="closed" />
                        </Tabs>

                        {/* Search and Action Buttons */}
                        <Stack direction="row" spacing={1.5} alignItems="center">
                            <TextField
                                size="small"
                                placeholder="Search ticket #, subject..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <IconSearch size={18} color="#94a3b8" />
                                        </InputAdornment>
                                    ),
                                    sx: { borderRadius: 2, bgcolor: '#f8fafc', minWidth: { sm: 260 } },
                                }}
                            />

                            {categoriesList.length > 0 && (
                                <FormControl size="small" sx={{ minWidth: 140 }}>
                                    <Select
                                        value={categoryFilter}
                                        onChange={(e) => setCategoryFilter(e.target.value)}
                                        sx={{ borderRadius: 2 }}
                                    >
                                        <MenuItem value="ALL">All Categories</MenuItem>
                                        {categoriesList.map((cat) => (
                                            <MenuItem key={cat} value={cat}>
                                                {cat}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            )}

                            <Tooltip title="Refresh Data">
                                <span>
                                    <StyledIconButton
                                        onClick={() => {
                                            fetchTickets();
                                            fetchTicketStats();
                                        }}
                                        disabled={loading || statsLoading}
                                    >
                                        <IconRefresh size={20} />
                                    </StyledIconButton>
                                </span>
                            </Tooltip>
                        </Stack>
                    </Stack>
                </Box>

                {/* Table Container */}
                <TableContainer component={Paper} elevation={0} sx={{ overflowX: 'auto' }}>
                    <Table sx={{ minWidth: 800 }}>
                        <TableHead sx={{ bgcolor: '#f8fafc' }}>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 700, color: 'text.secondary', py: 2 }}>
                                    Ticket #
                                </TableCell>
                                <TableCell sx={{ fontWeight: 700, color: 'text.secondary', py: 2 }}>
                                    Subject & Description
                                </TableCell>
                                <TableCell sx={{ fontWeight: 700, color: 'text.secondary', py: 2 }}>
                                    Category
                                </TableCell>
                                {/* <TableCell sx={{ fontWeight: 700, color: 'text.secondary', py: 2 }}>
                                    Customer ID
                                </TableCell> */}
                                <TableCell sx={{ fontWeight: 700, color: 'text.secondary', py: 2 }}>
                                    Status
                                </TableCell>
                                <TableCell sx={{ fontWeight: 700, color: 'text.secondary', py: 2 }}>
                                    Created Date
                                </TableCell>
                                <TableCell align="center" sx={{ fontWeight: 700, color: 'text.secondary', py: 2 }}>
                                    Actions
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                                        <CircularProgress size={36} />
                                        <Typography variant="body2" color="text.secondary" mt={1.5}>
                                            Loading tickets...
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : filteredTickets.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                                        <Box sx={{ maxWidth: 300, mx: 'auto', textAlign: 'center' }}>
                                            <Box
                                                sx={{
                                                    width: 60,
                                                    height: 60,
                                                    borderRadius: '50%',
                                                    bgcolor: '#f1f5f9',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    mx: 'auto',
                                                    mb: 2,
                                                    color: 'text.disabled',
                                                }}
                                            >
                                                <IconTicket size={32} />
                                            </Box>
                                            <Typography variant="h6" fontWeight={600} gutterBottom>
                                                No tickets found
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {searchQuery
                                                    ? 'No tickets match your search criteria. Try a different query.'
                                                    : 'There are no tickets for the selected status.'}
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredTickets.map((ticket) => {
                                    const statusCfg = statusConfig[ticket.status] || {
                                        label: ticket.status,
                                        color: 'default',
                                        bg: '#f3f4f6',
                                        text: '#374151',
                                    };
                                    const StatusIcon = statusCfg.icon || IconClock;

                                    return (
                                        <TableRow
                                            key={ticket._id}
                                            hover
                                            sx={{
                                                transition: 'background-color 0.15s',
                                                '&:last-child td, &:last-child th': { border: 0 },
                                            }}
                                        >
                                            {/* Ticket Number */}
                                            <TableCell>
                                                <Stack direction="row" alignItems="center" spacing={0.8}>
                                                    <Typography
                                                        variant="subtitle2"
                                                        fontWeight={700}
                                                        color="primary.main"
                                                        sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
                                                        onClick={() => handleOpenTicketChat(ticket._id)}
                                                    >
                                                        {ticket.ticketNumber || ticket._id?.slice(-8)}
                                                    </Typography>
                                                    <Tooltip title="Copy Ticket Number">
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleCopy(ticket.ticketNumber || ticket._id, 'Ticket Number')}
                                                            sx={{ p: 0.3 }}
                                                        >
                                                            <IconCopy size={14} color="#94a3b8" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </Stack>
                                            </TableCell>

                                            {/* Subject & Description */}
                                            <TableCell sx={{ maxWidth: 280 }}>
                                                <Typography
                                                    variant="subtitle2"
                                                    fontWeight={600}
                                                    color="text.primary"
                                                    noWrap
                                                >
                                                    {ticket.subject || 'Untitled Ticket'}
                                                </Typography>
                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                    sx={{
                                                        display: '-webkit-box',
                                                        WebkitLineClamp: 1,
                                                        WebkitBoxOrient: 'vertical',
                                                        overflow: 'hidden',
                                                    }}
                                                >
                                                    {ticket.description || 'No description provided.'}
                                                </Typography>
                                            </TableCell>

                                            {/* Category */}
                                            <TableCell>
                                                <Chip
                                                    label={ticket.category || 'General'}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: '#f1f5f9',
                                                        color: '#475569',
                                                        fontWeight: 600,
                                                        fontSize: '11px',
                                                        borderRadius: '6px',
                                                    }}
                                                />
                                            </TableCell>

                                            {/* Customer User ID */}
                                            {/* <TableCell>
                                                <Stack direction="row" alignItems="center" spacing={1}>
                                                    <Avatar
                                                        sx={{
                                                            width: 28,
                                                            height: 28,
                                                            fontSize: '11px',
                                                            bgcolor: alpha(theme.palette.secondary.main, 0.15),
                                                            color: 'secondary.main',
                                                            fontWeight: 700,
                                                        }}
                                                    >
                                                        {ticket.userId ? ticket.userId.slice(-2).toUpperCase() : 'U'}
                                                    </Avatar>
                                                    <Tooltip title="View User Details">
                                                        <RouterLink
                                                            to={`/users/${ticket.userId}`}
                                                            style={{
                                                                textDecoration: 'none',
                                                                fontFamily: 'monospace',
                                                                fontSize: '12px',
                                                                color: theme.palette.text.secondary,
                                                                fontWeight: 600,
                                                            }}
                                                        >
                                                            {ticket.userId ? `${ticket.userId.slice(0, 6)}...${ticket.userId.slice(-4)}` : 'N/A'}
                                                        </RouterLink>
                                                    </Tooltip>
                                                </Stack>
                                            </TableCell> */}

                                            {/* Status */}
                                            <TableCell>
                                                <Chip
                                                    icon={<StatusIcon size={14} style={{ color: statusCfg.text }} />}
                                                    label={statusCfg.label}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: statusCfg.bg,
                                                        color: statusCfg.text,
                                                        border: `1px solid ${statusCfg.border || 'transparent'}`,
                                                        fontWeight: 700,
                                                        fontSize: '11px',
                                                        borderRadius: '6px',
                                                    }}
                                                />
                                            </TableCell>

                                            {/* Created At */}
                                            <TableCell>
                                                <Typography variant="body2" color="text.secondary" fontSize="12px">
                                                    {formatDateTime(ticket.createdAt || ticket.logCreatedDate)}
                                                </Typography>
                                            </TableCell>

                                            {/* Actions */}
                                            <TableCell align="center">
                                                <Stack direction="row" spacing={1} justifyContent="center" alignItems="center">
                                                    <Tooltip title="Open Ticket & Chat Page">
                                                        <Button
                                                            variant="contained"
                                                            size="small"
                                                            startIcon={<IconMessageDots size={16} />}
                                                            onClick={() => handleOpenTicketChat(ticket._id)}
                                                            sx={{
                                                                borderRadius: 2,
                                                                textTransform: 'none',
                                                                fontWeight: 600,
                                                                fontSize: '12px',
                                                                py: 0.6,
                                                                px: 1.5,
                                                                boxShadow: 'none',
                                                            }}
                                                        >
                                                            Chat
                                                        </Button>
                                                    </Tooltip>

                                                    {/* Quick Status Select */}
                                                    <FormControl size="small" sx={{ minWidth: 105 }}>
                                                        <Select
                                                            value={ticket.status}
                                                            onChange={(e) => handleUpdateStatus(ticket._id, e.target.value)}
                                                            sx={{
                                                                fontSize: '11px',
                                                                height: 32,
                                                                borderRadius: 2,
                                                                fontWeight: 600,
                                                                bgcolor: '#f8fafc',
                                                            }}
                                                        >
                                                            {allowedStatuses.map((st) => (
                                                                <MenuItem key={st} value={st} sx={{ fontSize: '12px', fontWeight: 500 }}>
                                                                    {statusConfig[st]?.label || st}
                                                                </MenuItem>
                                                            ))}
                                                        </Select>
                                                    </FormControl>
                                                </Stack>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                {/* Pagination */}
                <TablePagination
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    component="div"
                    count={totalTickets}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={(e, newPage) => setPage(newPage)}
                    onRowsPerPageChange={(e) => {
                        setRowsPerPage(parseInt(e.target.value, 10));
                        setPage(0);
                    }}
                    sx={{ borderTop: 1, borderColor: 'divider' }}
                />
            </Card>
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
                    sx={{ width: '100%', borderRadius: 2 }}
                >
                    {toast.message}
                </Alert>
            </Snackbar>
        </PageContainer>
    );
};

export default Tickets;
