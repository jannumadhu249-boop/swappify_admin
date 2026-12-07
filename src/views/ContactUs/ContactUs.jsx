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
    IconMail,
    IconSend,
    IconMessageDots,
    IconRefresh,
    IconCheck,
    IconClock,
    IconAlertCircle,
    IconCircleCheck,
    IconUser,
    IconSearch,
    IconEye,
    IconCopy,
    IconDownload,
    IconCalendar,
    IconX,
    IconFilter,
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
        title: 'Contact Us Forms',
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

// Form submission type visual configuration
const getTypeConfig = (type) => {
    switch (type) {
        case 'contact_bydho':
            return {
                label: 'Contact Swappify',
                color: 'secondary',
                bg: '#f3e8ff',
                text: '#7e22ce',
                border: '#e9d5ff',
            };
        case 'contact_us':
            return {
                label: 'Contact Us',
                color: 'primary',
                bg: '#eff6ff',
                text: '#1d4ed8',
                border: '#bfdbfe',
            };
        default:
            return {
                label: type ? type.replace(/_/g, ' ') : 'General',
                color: 'default',
                bg: '#f3f4f6',
                text: '#374151',
                border: '#e5e7eb',
            };
    }
};

// Status styling visual configuration
const getStatusConfig = (status) => {
    switch (status?.toLowerCase()) {
        case 'new':
            return {
                label: 'New',
                color: 'warning',
                bg: '#fffbeb',
                text: '#b45309',
                border: '#fde68a',
            };
        case 'in_progress':
        case 'inprogress':
            return {
                label: 'In Progress',
                color: 'info',
                bg: '#eff6ff',
                text: '#1d4ed8',
                border: '#bfdbfe',
            };
        case 'resolved':
        case 'completed':
            return {
                label: 'Resolved',
                color: 'success',
                bg: '#f0fdf4',
                text: '#15803d',
                border: '#bbf7d0',
            };
        case 'closed':
            return {
                label: 'Closed',
                color: 'default',
                bg: '#f3f4f6',
                text: '#4b5563',
                border: '#e5e7eb',
            };
        default:
            return {
                label: status || 'Unknown',
                color: 'default',
                bg: '#f9fafb',
                text: '#6b7280',
                border: '#e5e7eb',
            };
    }
};

const ContactUs = () => {
    const theme = useTheme();
    const navigate = useNavigate();

    // Data state
    const [contactRequests, setContactRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [paginationMeta, setPaginationMeta] = useState({
        totalCount: 0,
        currentPage: 1,
        limit: 10,
        totalPages: 1,
    });

    // Filters & Pagination state
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [typeFilter, setTypeFilter] = useState('ALL');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // Selected Contact for Modal Details View
    const [selectedContact, setSelectedContact] = useState(null);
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

    // Fetch All Contact Us Requests from API
    const fetchContactRequests = useCallback(async () => {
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
            if (searchQuery.trim()) queryParams.append('search', searchQuery.trim());
            if (statusFilter && statusFilter !== 'ALL') queryParams.append('status', statusFilter);
            if (typeFilter && typeFilter !== 'ALL') queryParams.append('type', typeFilter);

            const url = `${URLS.GetAllContactUs}?${queryParams.toString()}`;
            const payload = {
                page: apiPage,
                limit: rowsPerPage,
                search: searchQuery.trim(),
                status: statusFilter === 'ALL' ? '' : statusFilter,
                type: typeFilter === 'ALL' ? '' : typeFilter,
            };

            const response = await axios.post(url, payload, headers);

            if (response.data && (response.data.success || Array.isArray(response.data.data))) {
                const list = response.data.data || response.data.contacts || response.data.contactRequests || [];
                setContactRequests(list);
                if (response.data.pagination) {
                    setPaginationMeta(response.data.pagination);
                } else {
                    setPaginationMeta({
                        totalCount: list.length,
                        currentPage: apiPage,
                        limit: rowsPerPage,
                        totalPages: Math.ceil(list.length / rowsPerPage) || 1,
                    });
                }
            } else {
                setContactRequests([]);
                setError(response.data?.message || 'Failed to fetch contact requests');
            }
        } catch (err) {
            console.error('Error fetching contact requests:', err);
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError(err.response?.data?.message || err.message || 'Failed to load contact requests');
            }
        } finally {
            setLoading(false);
        }
    }, [getAuthHeaders, navigate, page, rowsPerPage, searchQuery, statusFilter, typeFilter]);

    useEffect(() => {
        fetchContactRequests();
    }, [fetchContactRequests]);

    // Copy to clipboard helper with toast
    const handleCopy = (text, label) => {
        if (!text) return;
        navigator.clipboard.writeText(text);
        setToast({
            open: true,
            message: `${label} copied to clipboard!`,
            severity: 'info',
        });
    };

    // Email direct reply action
    const handleEmailReply = (contact) => {
        if (!contact?.email) return;
        const subject = encodeURIComponent(`Re: ${contact.subject || 'Your inquiry on Swappify'}`);
        const body = encodeURIComponent(
            `Hi ${contact.name || 'there'},\n\nThank you for reaching out to Swappify.\n\nIn response to your inquiry:\n"${contact.message || ''}"\n\nBest regards,\nSwappify Support Team`
        );
        window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
    };

    // Open detail dialog
    const handleOpenDetail = (contact) => {
        setSelectedContact(contact);
        setDetailOpen(true);
    };

    // Close detail dialog
    const handleCloseDetail = () => {
        setDetailOpen(false);
    };

    // Export CSV
    const handleExportCSV = () => {
        if (!contactRequests.length) {
            setToast({
                open: true,
                message: 'No contact requests available to export.',
                severity: 'warning',
            });
            return;
        }

        const headers = ['ID', 'Name', 'Email', 'Type', 'Subject', 'Message', 'Status', 'Date Received'];
        const rows = contactRequests.map((item) => [
            `"${item._id || ''}"`,
            `"${(item.name || '').replace(/"/g, '""')}"`,
            `"${(item.email || '').replace(/"/g, '""')}"`,
            `"${item.type || ''}"`,
            `"${(item.subject || '').replace(/"/g, '""')}"`,
            `"${(item.message || '').replace(/"/g, '""')}"`,
            `"${item.status || ''}"`,
            `"${formatDateTime(item.logCreatedDate)}"`,
        ]);

        const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `bydho_contact_requests_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setToast({
            open: true,
            message: 'Contact requests exported to CSV successfully!',
            severity: 'success',
        });
    };

    // Client-side filtering fallback for instant responsiveness
    const filteredRequests = useMemo(() => {
        return contactRequests.filter((item) => {
            const matchesType = typeFilter === 'ALL' || item.type === typeFilter;
            const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;

            if (!searchQuery.trim()) return matchesType && matchesStatus;

            const q = searchQuery.toLowerCase().trim();
            const matchesSearch =
                item.name?.toLowerCase().includes(q) ||
                item.email?.toLowerCase().includes(q) ||
                item.subject?.toLowerCase().includes(q) ||
                item.message?.toLowerCase().includes(q) ||
                item._id?.toLowerCase().includes(q);

            return matchesType && matchesStatus && matchesSearch;
        });
    }, [contactRequests, searchQuery, typeFilter, statusFilter]);

    // KPI Metrics calculation
    const stats = useMemo(() => {
        const total = paginationMeta.totalCount || contactRequests.length;
        const newCount = contactRequests.filter((c) => c.status?.toLowerCase() === 'new').length;
        const contactBydho = contactRequests.filter((c) => c.type === 'contact_bydho').length;
        const contactUs = contactRequests.filter((c) => c.type === 'contact_us').length;

        return {
            total,
            newCount,
            contactBydho,
            contactUs,
        };
    }, [contactRequests, paginationMeta]);

    // Dynamic types and statuses list for filter dropdowns
    const availableTypes = useMemo(() => {
        const types = new Set(contactRequests.map((c) => c.type).filter(Boolean));
        types.add('contact_bydho');
        types.add('contact_us');
        return Array.from(types);
    }, [contactRequests]);

    const availableStatuses = useMemo(() => {
        const statuses = new Set(contactRequests.map((c) => c.status).filter(Boolean));
        statuses.add('new');
        return Array.from(statuses);
    }, [contactRequests]);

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
        setStatusFilter('ALL');
        setTypeFilter('ALL');
        setPage(0);
    };

    const hasActiveFilters = searchQuery.trim() !== '' || statusFilter !== 'ALL' || typeFilter !== 'ALL';

    return (
        <PageContainer title="Contact Us Requests" description="Review and manage customer contact us form submissions">
            <Breadcrumb
                title="Contact Us Forms"
                items={BCrumb}
                subtitle="View, search, and respond to incoming customer inquiries and Contact Bydho messages"
            />

            {/* KPI Metric Cards */}
            <Grid container spacing={3} mb={3}>
                {/* Total Inquiries */}
                {/* <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card
                        onClick={() => {
                            setTypeFilter('ALL');
                            setStatusFilter('ALL');
                            setPage(0);
                        }}
                        sx={{
                            cursor: 'pointer',
                            p: 2.5,
                            borderRadius: 3,
                            border: typeFilter === 'ALL' && statusFilter === 'ALL' && !searchQuery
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
                                    Total Inquiries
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
                                <IconMail size={24} />
                            </Box>
                        </Stack>
                    </Card>
                </Grid> */}

                {/* New Requests */}
                {/* <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card
                        onClick={() => {
                            setStatusFilter('new');
                            setPage(0);
                        }}
                        sx={{
                            cursor: 'pointer',
                            p: 2.5,
                            borderRadius: 3,
                            border: statusFilter === 'new'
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
                                    New Inquiries
                                </Typography>
                                <Typography variant="h3" fontWeight={700} mt={0.5} color="warning.main">
                                    {stats.newCount}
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
                                <IconClock size={24} />
                            </Box>
                        </Stack>
                    </Card>
                </Grid> */}

                {/* Contact Bydho */}
                {/* <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card
                        onClick={() => {
                            setTypeFilter('contact_bydho');
                            setPage(0);
                        }}
                        sx={{
                            cursor: 'pointer',
                            p: 2.5,
                            borderRadius: 3,
                            border: typeFilter === 'contact_bydho'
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
                                    Contact Bydho
                                </Typography>
                                <Typography variant="h3" fontWeight={700} mt={0.5} color="secondary.main">
                                    {stats.contactBydho}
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
                                <IconMessageDots size={24} />
                            </Box>
                        </Stack>
                    </Card>
                </Grid> */}

                {/* Contact Us (General) */}
                {/* <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card
                        onClick={() => {
                            setTypeFilter('contact_us');
                            setPage(0);
                        }}
                        sx={{
                            cursor: 'pointer',
                            p: 2.5,
                            borderRadius: 3,
                            border: typeFilter === 'contact_us'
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
                                    General Inquiries
                                </Typography>
                                <Typography variant="h3" fontWeight={700} mt={0.5} color="info.main">
                                    {stats.contactUs}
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
                                <IconCircleCheck size={24} />
                            </Box>
                        </Stack>
                    </Card>
                </Grid> */}
            </Grid>

            {/* Error banner if any */}
            {error && (
                <Alert
                    severity="error"
                    sx={{ mb: 3 }}
                    action={
                        <Button color="inherit" size="small" onClick={fetchContactRequests}>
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
                                placeholder="Search by name, email, subject, or message..."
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

                        {/* Filter by Type */}
                        <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
                            <FormControl fullWidth size="small">
                                <InputLabel id="filter-type-label">Inquiry Type</InputLabel>
                                <Select
                                    labelId="filter-type-label"
                                    value={typeFilter}
                                    label="Inquiry Type"
                                    onChange={(e) => {
                                        setTypeFilter(e.target.value);
                                        setPage(0);
                                    }}
                                >
                                    <MenuItem value="ALL">All Types</MenuItem>
                                    {availableTypes.map((type) => {
                                        const cfg = getTypeConfig(type);
                                        return (
                                            <MenuItem key={type} value={type}>
                                                {cfg.label}
                                            </MenuItem>
                                        );
                                    })}
                                </Select>
                            </FormControl>
                        </Grid>

                        {/* Filter by Status */}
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
                                    {availableStatuses.map((st) => (
                                        <MenuItem key={st} value={st}>
                                            {getStatusConfig(st).label}
                                        </MenuItem>
                                    ))}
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
                                <Tooltip title="Refresh Requests">
                                    <StyledIconButton color="primary" onClick={fetchContactRequests} disabled={loading}>
                                        <IconRefresh size={18} className={loading ? 'rotating' : ''} />
                                    </StyledIconButton>
                                </Tooltip>
                                <Tooltip title="Export to CSV">
                                    <StyledIconButton color="secondary" onClick={handleExportCSV} disabled={!contactRequests.length}>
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
                    <Table sx={{ minWidth: 850 }} aria-label="contact us table">
                        <TableHead sx={{ bgcolor: alpha(theme.palette.primary.main, 0.04) }}>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 600, width: 60 }}>#</TableCell>
                                <TableCell sx={{ fontWeight: 600, minWidth: 220 }}>Sender Details</TableCell>
                                <TableCell sx={{ fontWeight: 600, minWidth: 140 }}>Type</TableCell>
                                <TableCell sx={{ fontWeight: 600, minWidth: 180 }}>Subject</TableCell>
                                <TableCell sx={{ fontWeight: 600, minWidth: 240 }}>Message</TableCell>
                                <TableCell sx={{ fontWeight: 600, minWidth: 110 }}>Status</TableCell>
                                <TableCell sx={{ fontWeight: 600, minWidth: 160 }}>Date Received</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 600, width: 120 }}>
                                    Actions
                                </TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                                        <CircularProgress size={36} />
                                        <Typography variant="body2" color="text.secondary" mt={2}>
                                            Loading contact requests...
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : filteredRequests.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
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
                                            <IconMail size={32} />
                                        </Box>
                                        <Typography variant="h6" fontWeight={600} gutterBottom>
                                            No Contact Requests Found
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" mb={2}>
                                            {hasActiveFilters
                                                ? 'No inquiries match your current search or filters.'
                                                : 'There are currently no contact us inquiries recorded in the system.'}
                                        </Typography>
                                        {hasActiveFilters && (
                                            <Button variant="outlined" size="small" onClick={handleClearFilters}>
                                                Clear Filters
                                            </Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredRequests.map((item, index) => {
                                    const typeCfg = getTypeConfig(item.type);
                                    const statusCfg = getStatusConfig(item.status);
                                    const relativeTime = getRelativeTime(item.logCreatedDate);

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

                                            {/* Sender Details */}
                                            <TableCell>
                                                <Stack direction="row" spacing={1.5} alignItems="center">
                                                    <Avatar
                                                        sx={{
                                                            bgcolor: stringToColor(item.name || item.email || 'User'),
                                                            width: 38,
                                                            height: 38,
                                                            fontSize: 15,
                                                            fontWeight: 600,
                                                            color: '#fff',
                                                        }}
                                                    >
                                                        {(item.name || 'U').charAt(0).toUpperCase()}
                                                    </Avatar>
                                                    <Box sx={{ overflow: 'hidden' }}>
                                                        <Typography variant="subtitle2" fontWeight={600} noWrap>
                                                            {item.name || 'Anonymous'}
                                                        </Typography>
                                                        <Stack direction="row" spacing={0.5} alignItems="center">
                                                            <Typography
                                                                variant="caption"
                                                                color="text.secondary"
                                                                sx={{
                                                                    textDecoration: 'none',
                                                                    display: 'inline-block',
                                                                    maxWidth: 160,
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis',
                                                                    whiteSpace: 'nowrap',
                                                                }}
                                                            >
                                                                {item.email}
                                                            </Typography>
                                                            {item.email && (
                                                                <Tooltip title="Copy Email">
                                                                    <IconButton
                                                                        size="small"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            handleCopy(item.email, 'Email address');
                                                                        }}
                                                                        sx={{ p: 0.25 }}
                                                                    >
                                                                        <IconCopy size={13} color={theme.palette.text.secondary} />
                                                                    </IconButton>
                                                                </Tooltip>
                                                            )}
                                                        </Stack>
                                                    </Box>
                                                </Stack>
                                            </TableCell>

                                            {/* Type Badge */}
                                            <TableCell>
                                                <Chip
                                                    size="small"
                                                    label={typeCfg.label}
                                                    sx={{
                                                        bgcolor: typeCfg.bg,
                                                        color: typeCfg.text,
                                                        border: `1px solid ${typeCfg.border}`,
                                                        fontWeight: 600,
                                                        fontSize: '0.75rem',
                                                    }}
                                                />
                                            </TableCell>

                                            {/* Subject */}
                                            <TableCell>
                                                <Tooltip title={item.subject || 'No Subject'}>
                                                    <Typography
                                                        variant="subtitle2"
                                                        fontWeight={600}
                                                        sx={{
                                                            maxWidth: 220,
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            whiteSpace: 'nowrap',
                                                        }}
                                                    >
                                                        {item.subject || '-'}
                                                    </Typography>
                                                </Tooltip>
                                            </TableCell>

                                            {/* Message preview */}
                                            <TableCell>
                                                <Tooltip title={item.message || 'No Message'}>
                                                    <Typography
                                                        variant="body2"
                                                        color="text.secondary"
                                                        sx={{
                                                            maxWidth: 260,
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            whiteSpace: 'nowrap',
                                                        }}
                                                    >
                                                        {item.message || '-'}
                                                    </Typography>
                                                </Tooltip>
                                            </TableCell>

                                            {/* Status Badge */}
                                            <TableCell>
                                                <Chip
                                                    size="small"
                                                    label={statusCfg.label}
                                                    sx={{
                                                        bgcolor: statusCfg.bg,
                                                        color: statusCfg.text,
                                                        border: `1px solid ${statusCfg.border}`,
                                                        fontWeight: 600,
                                                        fontSize: '0.72rem',
                                                        textTransform: 'capitalize',
                                                    }}
                                                />
                                            </TableCell>

                                            {/* Date Received */}
                                            <TableCell>
                                                <Typography variant="body2" fontWeight={500}>
                                                    {formatDateTime(item.logCreatedDate)}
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
                                                    <Tooltip title="View Details">
                                                        <StyledIconButton
                                                            color="primary"
                                                            size="small"
                                                            onClick={() => handleOpenDetail(item)}
                                                        >
                                                            <IconEye size={18} />
                                                        </StyledIconButton>
                                                    </Tooltip>

                                                    <Tooltip title="Reply via Email">
                                                        <StyledIconButton
                                                            color="secondary"
                                                            size="small"
                                                            onClick={() => handleEmailReply(item)}
                                                        >
                                                            <IconSend size={18} />
                                                        </StyledIconButton>
                                                    </Tooltip>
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
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    component="div"
                    count={paginationMeta.totalCount || filteredRequests.length}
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
                maxWidth="md"
                fullWidth
                PaperProps={{
                    sx: { borderRadius: 3, p: 1 },
                }}
            >
                {selectedContact && (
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
                                        <IconMail size={22} />
                                    </Box>
                                    <Box>
                                        <Typography variant="h6" fontWeight={700}>
                                            Contact Inquiry Details
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            ID: {selectedContact._id || 'N/A'}
                                        </Typography>
                                    </Box>
                                </Stack>

                                <Stack direction="row" spacing={1} alignItems="center">
                                    <Tooltip title="Copy Request ID">
                                        <IconButton
                                            size="small"
                                            onClick={() => handleCopy(selectedContact._id, 'Request ID')}
                                        >
                                            <IconCopy size={18} />
                                        </IconButton>
                                    </Tooltip>
                                    <IconButton size="small" onClick={handleCloseDetail}>
                                        <IconX size={20} />
                                    </IconButton>
                                </Stack>
                            </Stack>
                        </DialogTitle>

                        <Divider />

                        <DialogContent sx={{ py: 2.5 }}>
                            <Grid container spacing={2.5}>
                                {/* Top Badges Row */}
                                <Grid size={{ xs: 12 }}>
                                    <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
                                        <Chip
                                            label={getTypeConfig(selectedContact.type).label}
                                            sx={{
                                                bgcolor: getTypeConfig(selectedContact.type).bg,
                                                color: getTypeConfig(selectedContact.type).text,
                                                border: `1px solid ${getTypeConfig(selectedContact.type).border}`,
                                                fontWeight: 600,
                                            }}
                                        />
                                        <Chip
                                            label={`Status: ${getStatusConfig(selectedContact.status).label}`}
                                            sx={{
                                                bgcolor: getStatusConfig(selectedContact.status).bg,
                                                color: getStatusConfig(selectedContact.status).text,
                                                border: `1px solid ${getStatusConfig(selectedContact.status).border}`,
                                                fontWeight: 600,
                                            }}
                                        />
                                        <Chip
                                            icon={<IconCalendar size={14} />}
                                            label={`Received: ${formatDateTime(selectedContact.logCreatedDate)}`}
                                            variant="outlined"
                                            size="small"
                                        />
                                    </Stack>
                                </Grid>

                                {/* Sender Profile Card */}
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
                                        <Grid container spacing={2} alignItems="center">
                                            <Grid size={{ xs: 12, sm: 8 }}>
                                                <Stack direction="row" spacing={2} alignItems="center">
                                                    <Avatar
                                                        sx={{
                                                            bgcolor: stringToColor(selectedContact.name || selectedContact.email),
                                                            width: 52,
                                                            height: 52,
                                                            fontSize: 20,
                                                            fontWeight: 700,
                                                            color: '#fff',
                                                        }}
                                                    >
                                                        {(selectedContact.name || 'U').charAt(0).toUpperCase()}
                                                    </Avatar>
                                                    <Box>
                                                        <Typography variant="h6" fontWeight={700}>
                                                            {selectedContact.name || 'Anonymous Sender'}
                                                        </Typography>
                                                        <Typography variant="body2" color="primary.main" fontWeight={500}>
                                                            {selectedContact.email || 'No email provided'}
                                                        </Typography>
                                                    </Box>
                                                </Stack>
                                            </Grid>

                                            <Grid size={{ xs: 12, sm: 4 }}>
                                                <Stack direction="row" spacing={1} justifyContent={{ xs: 'flex-start', sm: 'flex-end' }}>
                                                    <Button
                                                        variant="outlined"
                                                        size="small"
                                                        startIcon={<IconCopy size={16} />}
                                                        onClick={() => handleCopy(selectedContact.email, 'Email address')}
                                                    >
                                                        Copy Email
                                                    </Button>
                                                </Stack>
                                            </Grid>
                                        </Grid>
                                    </Paper>
                                </Grid>

                                {/* Subject Box */}
                                <Grid size={{ xs: 12 }}>
                                    <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                        Subject
                                    </Typography>
                                    <Paper
                                        variant="outlined"
                                        sx={{
                                            mt: 0.5,
                                            p: 1.5,
                                            borderRadius: 2,
                                            bgcolor: '#f9fafb',
                                            borderColor: '#e5e7eb',
                                        }}
                                    >
                                        <Typography variant="subtitle1" fontWeight={600} color="text.primary">
                                            {selectedContact.subject || '(No subject specified)'}
                                        </Typography>
                                    </Paper>
                                </Grid>

                                {/* Message Content Box */}
                                <Grid size={{ xs: 12 }}>
                                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.5}>
                                        <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                            Inquiry Message
                                        </Typography>
                                        <Button
                                            size="small"
                                            startIcon={<IconCopy size={14} />}
                                            onClick={() => handleCopy(selectedContact.message, 'Inquiry message')}
                                            sx={{ fontSize: '0.75rem', textTransform: 'none' }}
                                        >
                                            Copy Text
                                        </Button>
                                    </Stack>
                                    <Paper
                                        variant="outlined"
                                        sx={{
                                            p: 2,
                                            borderRadius: 2,
                                            bgcolor: '#fafafa',
                                            borderColor: '#e5e7eb',
                                            minHeight: 120,
                                            maxHeight: 300,
                                            overflowY: 'auto',
                                        }}
                                    >
                                        <Typography
                                            variant="body1"
                                            color="text.primary"
                                            sx={{
                                                whiteSpace: 'pre-wrap',
                                                wordBreak: 'break-word',
                                                lineHeight: 1.6,
                                            }}
                                        >
                                            {selectedContact.message || '(No message content)'}
                                        </Typography>
                                    </Paper>
                                </Grid>

                                {/* Metadata details footer if any */}
                                {selectedContact.logModifiedDate && (
                                    <Grid size={{ xs: 12 }}>
                                        <Typography variant="caption" color="text.secondary">
                                            Last Updated: {formatDateTime(selectedContact.logModifiedDate)}
                                        </Typography>
                                    </Grid>
                                )}
                            </Grid>
                        </DialogContent>

                        <Divider />

                        <DialogActions sx={{ p: 2, justifyContent: 'space-between' }}>
                            <Button variant="outlined" color="inherit" onClick={handleCloseDetail}>
                                Close
                            </Button>
                            <Button
                                variant="contained"
                                color="primary"
                                startIcon={<IconSend size={18} />}
                                onClick={() => handleEmailReply(selectedContact)}
                            >
                                Reply via Email
                            </Button>
                        </DialogActions>
                    </>
                )}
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

export default ContactUs;
