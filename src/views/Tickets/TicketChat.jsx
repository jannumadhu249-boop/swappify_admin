import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import {
    Box,
    Card,
    CardContent,
    Typography,
    TextField,
    Paper,
    IconButton,
    Chip,
    Stack,
    Tooltip,
    Divider,
    FormControl,
    Select,
    MenuItem,
    Snackbar,
    Avatar,
    Button,
    CircularProgress,
    Alert,
    Badge,
    Skeleton,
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
    IconCopy,
    IconArrowLeft,
    IconSparkles,
    IconExternalLink,
    IconCircleCheckFilled,
    IconHeadset,
    IconInfoCircle,
    IconChevronRight,
} from '@tabler/icons-react';
import { useTheme, alpha } from '@mui/material/styles';
import axios from 'axios';

// components
import PageContainer from 'src/components/container/PageContainer';
import Breadcrumb from 'src/layouts/full/shared/breadcrumb/Breadcrumb';
import { URLS } from 'src/Url';

export const allowedStatuses = [
    'open',
    'inprogress',
    'resolved',
    'closed',
];

export const statusConfig = {
    open: {
        label: 'Open',
        color: 'warning',
        bg: '#fff8e6',
        text: '#d97706',
        border: '#fde68a',
        icon: IconClock,
        description: 'New ticket waiting for initial response',
    },
    inprogress: {
        label: 'In Progress',
        color: 'info',
        bg: '#eff6ff',
        text: '#2563eb',
        border: '#bfdbfe',
        icon: IconAlertCircle,
        description: 'Being actively addressed by support staff',
    },
    resolved: {
        label: 'Resolved',
        color: 'success',
        bg: '#f0fdf4',
        text: '#16a34a',
        border: '#bbf7d0',
        icon: IconCircleCheck,
        description: 'Customer inquiry has been resolved',
    },
    closed: {
        label: 'Closed',
        color: 'default',
        bg: '#f3f4f6',
        text: '#6b7280',
        border: '#e5e7eb',
        icon: IconLock,
        description: 'Ticket is archived and closed',
    },
};

const quickReplies = [
    '👋 Hello! We are reviewing your ticket right now.',
    '🔍 Could you please share additional details or an order number?',
    '⏳ Our technical team has been notified and is on it.',
    '✅ We have processed your request. Please check and let us know!',
    '🙏 Thank you for your patience while we resolve this.',
];

const TicketChat = () => {
    const theme = useTheme();
    const navigate = useNavigate();
    const { ticketId } = useParams();
    const chatEndRef = useRef(null);

    // State
    const [ticketDetails, setTicketDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');
    const [replyMessage, setReplyMessage] = useState('');
    const [sendingReply, setSendingReply] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);

    // Toast feedback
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

    // Fetch Ticket Details
    const fetchTicketDetails = useCallback(async (isSilent = false) => {
        if (!ticketId) return;
        try {
            if (!isSilent) setLoading(true);
            else setRefreshing(true);
            setError('');

            const headers = getAuthHeaders();
            if (!headers) return;

            const response = await axios.post(`${URLS.GetTicketDetails}/${ticketId}`, {}, headers);
            if (response.data && response.data.success && response.data.data) {
                setTicketDetails(response.data.data);
            } else {
                setError(response.data?.message || 'Failed to load ticket details.');
            }
        } catch (err) {
            console.error('Error fetching ticket details:', err);
            setError(err.response?.data?.message || 'Failed to connect to server.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [ticketId, getAuthHeaders]);

    useEffect(() => {
        fetchTicketDetails();
    }, [fetchTicketDetails]);

    // Auto-scroll chat to bottom
    const scrollToBottom = (behavior = 'smooth') => {
        chatEndRef.current?.scrollIntoView({ behavior });
    };

    useEffect(() => {
        if (ticketDetails?.messages) {
            setTimeout(() => {
                scrollToBottom('smooth');
            }, 100);
        }
    }, [ticketDetails?.messages?.length]);

    // Send Reply
    const handleSendReply = async (markResolved = false) => {
        if (!replyMessage.trim() || !ticketId || sendingReply) return;

        try {
            setSendingReply(true);
            const headers = getAuthHeaders();
            if (!headers) return;

            const payload = { message: replyMessage.trim() };
            const response = await axios.post(`${URLS.ReplyToTicket}/${ticketId}`, payload, headers);

            if (response.data && response.data.success) {
                setReplyMessage('');
                setToast({
                    open: true,
                    message: 'Reply sent successfully',
                    severity: 'success',
                });

                if (response.data.data) {
                    setTicketDetails(response.data.data);
                } else {
                    await fetchTicketDetails(true);
                }

                if (markResolved) {
                    await handleUpdateStatus('resolved');
                }
            } else {
                setToast({
                    open: true,
                    message: response.data?.message || 'Failed to send reply',
                    severity: 'error',
                });
            }
        } catch (err) {
            console.error('Error sending reply:', err);
            setToast({
                open: true,
                message: err.response?.data?.message || 'Failed to send reply',
                severity: 'error',
            });
        } finally {
            setSendingReply(false);
        }
    };

    // Update Status
    const handleUpdateStatus = async (newStatus) => {
        if (!ticketId || updatingStatus) return;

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
                setTicketDetails((prev) => (prev ? { ...prev, status: newStatus } : null));
                fetchTicketDetails(true);
            } else {
                setToast({
                    open: true,
                    message: response.data?.message || 'Failed to update status',
                    severity: 'error',
                });
            }
        } catch (err) {
            console.error('Error updating status:', err);
            setToast({
                open: true,
                message: err.response?.data?.message || 'Failed to update status',
                severity: 'error',
            });
        } finally {
            setUpdatingStatus(false);
        }
    };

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

    // Quick canned reply click
    const handleQuickReply = (text) => {
        setReplyMessage((prev) => (prev ? `${prev} ${text}` : text));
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

    const currentStatus = ticketDetails?.status || 'open';
    const currentStatusConfig = statusConfig[currentStatus] || statusConfig.open;
    const StatusIcon = currentStatusConfig.icon || IconClock;

    const bCrumb = [
        { to: '/', title: 'Home' },
        { to: '/tickets', title: 'Support Tickets' },
        { title: ticketDetails?.ticketNumber || 'Ticket Chat' },
    ];

    return (
        <PageContainer
            title={ticketDetails?.ticketNumber ? `Chat #${ticketDetails.ticketNumber}` : 'Ticket Conversation'}
            description="Modern Support Desk and Customer Live Chat Resolution Screen"
        >
            <Breadcrumb
                title={ticketDetails?.ticketNumber ? `Ticket #${ticketDetails.ticketNumber}` : 'Support Chat'}
                items={bCrumb}
                subtitle="Live conversation workspace with customer queries, message history, and resolution controls"
            />

            {/* Top Navigation & Action Banner */}
            <Card
                sx={{
                    mb: 3,
                    p: { xs: 2, sm: 2.5 },
                    borderRadius: 3,
                    boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                    border: '1px solid #eef2f6',
                    bgcolor: '#ffffff',
                }}
            >
                <Stack
                    direction={{ xs: 'column', md: 'row' }}
                    alignItems={{ xs: 'flex-start', md: 'center' }}
                    justifyContent="space-between"
                    spacing={2}
                >
                    {/* Left: Back Button & Ticket Identity */}
                    <Stack direction="row" alignItems="center" spacing={2} flexWrap="wrap">
                        <Button
                            variant="outlined"
                            color="inherit"
                            size="small"
                            onClick={() => navigate('/tickets')}
                            startIcon={<IconArrowLeft size={18} />}
                            sx={{
                                borderRadius: 2,
                                textTransform: 'none',
                                fontWeight: 600,
                                borderColor: '#e2e8f0',
                                color: 'text.secondary',
                                bgcolor: '#f8fafc',
                                '&:hover': { bgcolor: '#f1f5f9', borderColor: '#cbd5e1' },
                            }}
                        >
                            Back to Tickets
                        </Button>

                        <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', sm: 'block' }, height: 28 }} />

                        <Stack direction="row" alignItems="center" spacing={1.5}>
                            <Box
                                sx={{
                                    width: 44,
                                    height: 44,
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
                            <Box>
                                <Stack direction="row" alignItems="center" spacing={1}>
                                    <Typography variant="h5" fontWeight={700} color="text.primary">
                                        {ticketDetails?.ticketNumber || (loading ? 'Loading Ticket...' : 'Support Ticket')}
                                    </Typography>
                                    {ticketDetails?.ticketNumber && (
                                        <Tooltip title="Copy Ticket Number">
                                            <IconButton
                                                size="small"
                                                onClick={() => handleCopy(ticketDetails.ticketNumber, 'Ticket Number')}
                                                sx={{ p: 0.5, color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
                                            >
                                                <IconCopy size={16} />
                                            </IconButton>
                                        </Tooltip>
                                    )}
                                    {ticketDetails?.category && (
                                        <Chip
                                            label={ticketDetails.category}
                                            size="small"
                                            sx={{
                                                bgcolor: '#f1f5f9',
                                                color: '#334155',
                                                fontWeight: 600,
                                                fontSize: '12px',
                                                height: 24,
                                                borderRadius: 1.5,
                                            }}
                                        />
                                    )}
                                </Stack>
                                <Typography variant="caption" color="text.secondary">
                                    Created: {formatDateTime(ticketDetails?.createdAt || ticketDetails?.logCreatedDate)}
                                </Typography>
                            </Box>
                        </Stack>
                    </Stack>

                    {/* Right: Status Selector & Actions */}
                    <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap">
                        {/* Live Status Selector */}
                        <FormControl size="small" sx={{ minWidth: 150 }}>
                            <Select
                                value={currentStatus}
                                onChange={(e) => handleUpdateStatus(e.target.value)}
                                disabled={updatingStatus || loading}
                                sx={{
                                    height: 38,
                                    borderRadius: 2,
                                    fontSize: '13px',
                                    fontWeight: 700,
                                    bgcolor: currentStatusConfig.bg,
                                    color: currentStatusConfig.text,
                                    border: `1px solid ${currentStatusConfig.border}`,
                                    '& .MuiSelect-icon': { color: currentStatusConfig.text },
                                }}
                            >
                                {allowedStatuses.map((st) => {
                                    const cfg = statusConfig[st] || {};
                                    const StIcon = cfg.icon || IconClock;
                                    return (
                                        <MenuItem key={st} value={st} sx={{ fontSize: '13px', fontWeight: 600 }}>
                                            <Stack direction="row" alignItems="center" spacing={1}>
                                                <StIcon size={16} color={cfg.text} />
                                                <span>{cfg.label || st}</span>
                                            </Stack>
                                        </MenuItem>
                                    );
                                })}
                            </Select>
                        </FormControl>

                        {/* Quick Mark Resolved Button if not resolved */}
                        {currentStatus !== 'resolved' && (
                            <Button
                                variant="contained"
                                color="success"
                                size="small"
                                onClick={() => handleUpdateStatus('resolved')}
                                disabled={updatingStatus || loading}
                                startIcon={updatingStatus ? <CircularProgress size={16} color="inherit" /> : <IconCircleCheckFilled size={18} />}
                                sx={{
                                    borderRadius: 2,
                                    textTransform: 'none',
                                    fontWeight: 700,
                                    height: 38,
                                    px: 2,
                                    boxShadow: 'none',
                                }}
                            >
                                Mark Resolved
                            </Button>
                        )}

                        {/* Refresh Button */}
                        <Tooltip title="Refresh conversation">
                            <IconButton
                                onClick={() => fetchTicketDetails(true)}
                                disabled={refreshing || loading}
                                sx={{
                                    p: 1,
                                    border: '1px solid #e2e8f0',
                                    borderRadius: 2,
                                    bgcolor: '#ffffff',
                                    '&:hover': { bgcolor: '#f8fafc' },
                                }}
                            >
                                <IconRefresh
                                    size={18}
                                    style={{
                                        animation: refreshing ? 'spin 1s linear infinite' : 'none',
                                    }}
                                />
                            </IconButton>
                        </Tooltip>
                    </Stack>
                </Stack>
            </Card>

            {/* Error Banner */}
            {error && (
                <Alert
                    severity="error"
                    sx={{ mb: 3, borderRadius: 2 }}
                    action={
                        <Button color="inherit" size="small" onClick={() => fetchTicketDetails()}>
                            Try Again
                        </Button>
                    }
                >
                    {error}
                </Alert>
            )}

            {/* Main Layout Grid */}
            <Grid container spacing={3}>
                {/* Left Side: Conversation Area & Composer (approx 70%) */}
                <Grid size={{ xs: 12, lg: 8 }}>
                    <Card
                        sx={{
                            borderRadius: 3,
                            boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
                            border: '1px solid #eef2f6',
                            overflow: 'hidden',
                            display: 'flex',
                            flexDirection: 'column',
                            minHeight: 650,
                            bgcolor: '#ffffff',
                        }}
                    >
                        {/* Conversation Header: Ticket Subject & Initial Customer Note */}
                        <Box
                            sx={{
                                p: 2.5,
                                bgcolor: '#fafafa',
                                borderBottom: '1px solid #edf2f7',
                            }}
                        >
                            <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
                                <Box sx={{ flex: 1 }}>
                                    <Stack direction="row" alignItems="center" spacing={1} mb={0.5}>
                                        <Typography variant="caption" fontWeight={700} color="primary.main" textTransform="uppercase" letterSpacing={0.5}>
                                            Subject & Issue Description
                                        </Typography>
                                    </Stack>
                                    <Typography variant="h6" fontWeight={700} color="text.primary">
                                        {ticketDetails?.subject || (loading ? 'Loading subject...' : 'No Subject')}
                                    </Typography>
                                </Box>
                                <Chip
                                    icon={<StatusIcon size={14} style={{ color: currentStatusConfig.text }} />}
                                    label={currentStatusConfig.label}
                                    size="small"
                                    sx={{
                                        bgcolor: currentStatusConfig.bg,
                                        color: currentStatusConfig.text,
                                        border: `1px solid ${currentStatusConfig.border}`,
                                        fontWeight: 700,
                                        fontSize: '11px',
                                        borderRadius: '6px',
                                        px: 0.5,
                                    }}
                                />
                            </Stack>

                            {/* Opening issue statement card */}
                            <Box
                                sx={{
                                    mt: 1.5,
                                    p: 2,
                                    borderRadius: 2.5,
                                    bgcolor: '#ffffff',
                                    border: '1px solid #e2e8f0',
                                    borderLeft: `4px solid ${theme.palette.primary.main}`,
                                    boxShadow: '0 1px 4px rgba(0,0,0,0.03)',
                                }}
                            >
                                <Stack direction="row" spacing={1.5} alignItems="center" mb={1}>
                                    <Avatar
                                        sx={{
                                            width: 28,
                                            height: 28,
                                            fontSize: '11px',
                                            bgcolor: alpha(theme.palette.primary.main, 0.12),
                                            color: theme.palette.primary.main,
                                            fontWeight: 700,
                                        }}
                                    >
                                        <IconUser size={16} />
                                    </Avatar>
                                    <Typography variant="caption" fontWeight={700} color="text.primary">
                                        Customer Original Inquiry
                                    </Typography>
                                    <Typography variant="caption" color="text.disabled">
                                        {formatDateTime(ticketDetails?.createdAt || ticketDetails?.logCreatedDate)}
                                    </Typography>
                                </Stack>
                                <Typography
                                    variant="body2"
                                    color="text.primary"
                                    sx={{
                                        whiteSpace: 'pre-wrap',
                                        lineHeight: 1.6,
                                        fontSize: '13.5px',
                                    }}
                                >
                                    {ticketDetails?.description || 'No detailed description provided.'}
                                </Typography>
                            </Box>
                        </Box>

                        {/* Chat Messages Feed */}
                        <Box
                            sx={{
                                flex: 1,
                                overflowY: 'auto',
                                p: { xs: 2, sm: 3 },
                                bgcolor: '#f8fafc',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 2.5,
                                maxHeight: 520,
                                minHeight: 380,
                                '&::-webkit-scrollbar': {
                                    width: '6px',
                                },
                                '&::-webkit-scrollbar-thumb': {
                                    backgroundColor: '#cbd5e1',
                                    borderRadius: '4px',
                                },
                            }}
                        >
                            {/* Thread Start Divider */}
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', my: 1 }}>
                                <Chip
                                    label="Conversation Thread"
                                    size="small"
                                    sx={{
                                        bgcolor: '#e2e8f0',
                                        color: '#64748b',
                                        fontWeight: 600,
                                        fontSize: '11px',
                                        height: 24,
                                    }}
                                />
                            </Box>

                            {/* Loading Skeleton */}
                            {loading && (
                                <Stack spacing={2}>
                                    <Skeleton variant="rounded" width="60%" height={60} sx={{ borderRadius: 3 }} />
                                    <Skeleton variant="rounded" width="50%" height={50} sx={{ alignSelf: 'flex-end', borderRadius: 3 }} />
                                    <Skeleton variant="rounded" width="70%" height={70} sx={{ borderRadius: 3 }} />
                                </Stack>
                            )}

                            {/* Empty Messages State */}
                            {!loading && (!ticketDetails?.messages || ticketDetails.messages.length === 0) && (
                                <Box
                                    sx={{
                                        textAlign: 'center',
                                        py: 6,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                    }}
                                >
                                    <Box
                                        sx={{
                                            width: 56,
                                            height: 56,
                                            borderRadius: '50%',
                                            bgcolor: '#e2e8f0',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: '#64748b',
                                            mb: 1.5,
                                        }}
                                    >
                                        <IconMessageDots size={28} />
                                    </Box>
                                    <Typography variant="subtitle1" fontWeight={600} color="text.primary">
                                        No chat replies yet
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" maxWidth={360} mt={0.5}>
                                        Read the customer inquiry above and send your first response using the composer below.
                                    </Typography>
                                </Box>
                            )}

                            {/* Messages List */}
                            {!loading &&
                                ticketDetails?.messages?.map((msg, index) => {
                                    const isAdmin = msg.senderRole === 'admin';

                                    return (
                                        <Box
                                            key={msg._id || index}
                                            sx={{
                                                display: 'flex',
                                                justifyContent: isAdmin ? 'flex-end' : 'flex-start',
                                            }}
                                        >
                                            <Stack
                                                direction={isAdmin ? 'row-reverse' : 'row'}
                                                spacing={1.5}
                                                alignItems="flex-start"
                                                sx={{ maxWidth: { xs: '90%', sm: '78%' } }}
                                            >
                                                {/* Sender Avatar */}
                                                <Avatar
                                                    sx={{
                                                        width: 36,
                                                        height: 36,
                                                        fontSize: '12px',
                                                        fontWeight: 700,
                                                        bgcolor: isAdmin ? theme.palette.primary.main : '#475569',
                                                        color: '#ffffff',
                                                        boxShadow: isAdmin
                                                            ? `0 2px 8px ${alpha(theme.palette.primary.main, 0.35)}`
                                                            : '0 2px 6px rgba(0,0,0,0.15)',
                                                    }}
                                                >
                                                    {isAdmin ? <IconHeadset size={18} /> : <IconUser size={18} />}
                                                </Avatar>

                                                {/* Message Content Bubble */}
                                                <Box sx={{ textAlign: isAdmin ? 'right' : 'left' }}>
                                                    {/* Sender Metadata Bar */}
                                                    <Stack
                                                        direction="row"
                                                        spacing={1}
                                                        alignItems="center"
                                                        justifyContent={isAdmin ? 'flex-end' : 'flex-start'}
                                                        mb={0.5}
                                                    >
                                                        <Typography
                                                            variant="caption"
                                                            fontWeight={700}
                                                            color={isAdmin ? 'primary.main' : 'text.primary'}
                                                        >
                                                            {isAdmin ? 'Support Agent (Admin)' : 'Customer'}
                                                        </Typography>
                                                        <Typography variant="caption" color="text.disabled" fontSize="11px">
                                                            {formatDateTime(msg.sentAt || msg.createdAt)}
                                                        </Typography>
                                                    </Stack>

                                                    {/* Message Card */}
                                                    <Box
                                                        sx={{
                                                            p: 2,
                                                            borderRadius: 3,
                                                            borderTopRightRadius: isAdmin ? 4 : 16,
                                                            borderTopLeftRadius: !isAdmin ? 4 : 16,
                                                            bgcolor: isAdmin ? theme.palette.primary.main : '#ffffff',
                                                            color: isAdmin ? '#ffffff' : '#1e293b',
                                                            boxShadow: isAdmin
                                                                ? `0 6px 18px ${alpha(theme.palette.primary.main, 0.28)}`
                                                                : '0 2px 10px rgba(0,0,0,0.06)',
                                                            border: isAdmin ? 'none' : '1px solid #e2e8f0',
                                                            textAlign: 'left',
                                                        }}
                                                    >
                                                        <Typography
                                                            variant="body2"
                                                            sx={{
                                                                whiteSpace: 'pre-wrap',
                                                                lineHeight: 1.6,
                                                                fontSize: '13.5px',
                                                            }}
                                                        >
                                                            {msg.message}
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            </Stack>
                                        </Box>
                                    );
                                })}

                            {/* Resolution Event Indicator if resolved */}
                            {ticketDetails?.resolvedAt && (
                                <Box sx={{ display: 'flex', justifyContent: 'center', my: 1.5 }}>
                                    <Chip
                                        icon={<IconCircleCheck size={16} color="#16a34a" />}
                                        label={`Ticket marked as Resolved on ${formatDateTime(ticketDetails.resolvedAt)}`}
                                        sx={{
                                            bgcolor: '#f0fdf4',
                                            color: '#16a34a',
                                            border: '1px solid #bbf7d0',
                                            fontWeight: 600,
                                            fontSize: '12px',
                                            py: 0.5,
                                        }}
                                    />
                                </Box>
                            )}

                            <div ref={chatEndRef} />
                        </Box>

                        {/* Reply Composer Section */}
                        <Box sx={{ p: 2.5, bgcolor: '#ffffff', borderTop: '1px solid #edf2f7' }}>
                            {/* Quick canned responses chips */}
                            <Box sx={{ mb: 1.5 }}>
                                <Stack direction="row" alignItems="center" spacing={1} mb={1}>
                                    <IconSparkles size={16} color={theme.palette.primary.main} />
                                    <Typography variant="caption" fontWeight={700} color="text.secondary">
                                        Quick Templates:
                                    </Typography>
                                </Stack>
                                <Box
                                    sx={{
                                        display: 'flex',
                                        gap: 1,
                                        overflowX: 'auto',
                                        pb: 0.5,
                                        '&::-webkit-scrollbar': { height: 4 },
                                    }}
                                >
                                    {quickReplies.map((reply, i) => (
                                        <Chip
                                            key={i}
                                            label={reply}
                                            size="small"
                                            onClick={() => handleQuickReply(reply)}
                                            clickable
                                            sx={{
                                                bgcolor: '#f8fafc',
                                                border: '1px solid #e2e8f0',
                                                fontSize: '11.5px',
                                                fontWeight: 500,
                                                color: '#334155',
                                                '&:hover': {
                                                    bgcolor: alpha(theme.palette.primary.main, 0.08),
                                                    borderColor: theme.palette.primary.main,
                                                    color: 'primary.main',
                                                },
                                            }}
                                        />
                                    ))}
                                </Box>
                            </Box>

                            {/* Input Field */}
                            <TextField
                                fullWidth
                                multiline
                                minRows={3}
                                maxRows={6}
                                placeholder="Write your response to the customer here... (Press Ctrl + Enter to send)"
                                value={replyMessage}
                                onChange={(e) => setReplyMessage(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                                        e.preventDefault();
                                        handleSendReply();
                                    }
                                }}
                                disabled={sendingReply}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: 2.5,
                                        bgcolor: '#f8fafc',
                                        fontSize: '14px',
                                        lineHeight: 1.5,
                                        transition: 'all 0.2s',
                                        '&:hover': {
                                            bgcolor: '#ffffff',
                                        },
                                        '&.Mui-focused': {
                                            bgcolor: '#ffffff',
                                            boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.12)}`,
                                        },
                                    },
                                }}
                            />

                            {/* Composer Bottom Action Bar */}
                            <Stack
                                direction={{ xs: 'column', sm: 'row' }}
                                alignItems={{ xs: 'flex-start', sm: 'center' }}
                                justifyContent="space-between"
                                spacing={1.5}
                                mt={1.5}
                            >
                                <Stack direction="row" spacing={1} alignItems="center">
                                    <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                        Tip: Press <kbd style={{ padding: '2px 5px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 4, fontSize: '10px' }}>Ctrl + Enter</kbd> to send
                                    </Typography>
                                    <Typography variant="caption" color="text.disabled">
                                        • Replying automatically sets Open tickets to In Progress.
                                    </Typography>
                                </Stack>

                                <Stack direction="row" spacing={1} alignItems="center" sx={{ width: { xs: '100%', sm: 'auto' } }}>
                                    {/* Send & Mark Resolved */}
                                    {currentStatus !== 'resolved' && (
                                        <Button
                                            variant="outlined"
                                            color="success"
                                            size="small"
                                            onClick={() => handleSendReply(true)}
                                            disabled={sendingReply || !replyMessage.trim()}
                                            sx={{
                                                borderRadius: 2,
                                                height: 40,
                                                px: 2,
                                                fontWeight: 600,
                                                textTransform: 'none',
                                            }}
                                        >
                                            Send & Resolve
                                        </Button>
                                    )}

                                    {/* Send Button */}
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        onClick={() => handleSendReply(false)}
                                        disabled={sendingReply || !replyMessage.trim()}
                                        startIcon={sendingReply ? <CircularProgress size={16} color="inherit" /> : <IconSend size={18} />}
                                        sx={{
                                            borderRadius: 2,
                                            height: 40,
                                            px: 3,
                                            fontWeight: 700,
                                            textTransform: 'none',
                                            boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`,
                                        }}
                                    >
                                        {sendingReply ? 'Sending...' : 'Send Reply'}
                                    </Button>
                                </Stack>
                            </Stack>
                        </Box>
                    </Card>
                </Grid>

                {/* Right Side: Ticket Overview & Customer Info Sidebar (approx 30%) */}
                <Grid size={{ xs: 12, lg: 4 }}>
                    <Stack spacing={3}>
                        {/* Ticket Overview Card */}
                        <Card
                            sx={{
                                borderRadius: 3,
                                boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                                border: '1px solid #eef2f6',
                                p: 2.5,
                                bgcolor: '#ffffff',
                            }}
                        >
                            <Typography variant="subtitle1" fontWeight={700} color="text.primary" mb={2} display="flex" alignItems="center" gap={1}>
                                <IconInfoCircle size={20} color={theme.palette.primary.main} />
                                Ticket Details
                            </Typography>

                            <Stack spacing={2}>
                                {/* Ticket ID */}
                                <Box sx={{ p: 1.5, bgcolor: '#f8fafc', borderRadius: 2, border: '1px solid #f1f5f9' }}>
                                    <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                        Ticket Reference
                                    </Typography>
                                    <Stack direction="row" alignItems="center" justifyContent="space-between" mt={0.5}>
                                        <Typography variant="subtitle2" fontWeight={700} color="text.primary">
                                            {ticketDetails?.ticketNumber || 'N/A'}
                                        </Typography>
                                        <IconButton
                                            size="small"
                                            onClick={() => handleCopy(ticketDetails?.ticketNumber || ticketId, 'Ticket Number')}
                                        >
                                            <IconCopy size={16} color="#64748b" />
                                        </IconButton>
                                    </Stack>
                                </Box>

                                {/* Status */}
                                <Box sx={{ p: 1.5, bgcolor: '#f8fafc', borderRadius: 2, border: '1px solid #f1f5f9' }}>
                                    <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                        Current Status
                                    </Typography>
                                    <Box mt={0.8}>
                                        <Chip
                                            icon={<StatusIcon size={16} style={{ color: currentStatusConfig.text }} />}
                                            label={currentStatusConfig.label}
                                            size="medium"
                                            sx={{
                                                bgcolor: currentStatusConfig.bg,
                                                color: currentStatusConfig.text,
                                                border: `1px solid ${currentStatusConfig.border}`,
                                                fontWeight: 700,
                                                borderRadius: 1.5,
                                            }}
                                        />
                                    </Box>
                                    <Typography variant="caption" color="text.secondary" mt={0.8} display="block">
                                        {currentStatusConfig.description}
                                    </Typography>
                                </Box>

                                {/* Category */}
                                <Box sx={{ p: 1.5, bgcolor: '#f8fafc', borderRadius: 2, border: '1px solid #f1f5f9' }}>
                                    <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                        Category
                                    </Typography>
                                    <Typography variant="subtitle2" fontWeight={700} color="text.primary" mt={0.5}>
                                        {ticketDetails?.category || 'General'}
                                    </Typography>
                                </Box>

                                {/* Created Date */}
                                <Box sx={{ p: 1.5, bgcolor: '#f8fafc', borderRadius: 2, border: '1px solid #f1f5f9' }}>
                                    <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                                        Created On
                                    </Typography>
                                    <Typography variant="body2" fontWeight={600} color="text.primary" mt={0.5}>
                                        {formatDateTime(ticketDetails?.createdAt || ticketDetails?.logCreatedDate)}
                                    </Typography>
                                </Box>

                                {/* Resolved Date if resolved */}
                                {ticketDetails?.resolvedAt && (
                                    <Box sx={{ p: 1.5, bgcolor: '#f0fdf4', borderRadius: 2, border: '1px solid #bbf7d0' }}>
                                        <Typography variant="caption" color="success.main" fontWeight={700} textTransform="uppercase">
                                            Resolved On
                                        </Typography>
                                        <Typography variant="body2" fontWeight={700} color="success.dark" mt={0.5}>
                                            {formatDateTime(ticketDetails.resolvedAt)}
                                        </Typography>
                                    </Box>
                                )}
                            </Stack>
                        </Card>

                        {/* Customer Information Card */}
                        <Card
                            sx={{
                                borderRadius: 3,
                                boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                                border: '1px solid #eef2f6',
                                p: 2.5,
                                bgcolor: '#ffffff',
                            }}
                        >
                            <Typography variant="subtitle1" fontWeight={700} color="text.primary" mb={2} display="flex" alignItems="center" gap={1}>
                                <IconUser size={20} color={theme.palette.primary.main} />
                                Customer Information
                            </Typography>

                            <Stack spacing={2}>
                                <Stack direction="row" spacing={1.5} alignItems="center">
                                    <Avatar
                                        sx={{
                                            width: 44,
                                            height: 44,
                                            bgcolor: alpha(theme.palette.secondary.main, 0.15),
                                            color: 'secondary.main',
                                            fontWeight: 700,
                                        }}
                                    >
                                        {ticketDetails?.userId ? ticketDetails.userId.slice(-2).toUpperCase() : 'CU'}
                                    </Avatar>
                                    <Box sx={{ overflow: 'hidden' }}>
                                        <Typography variant="subtitle2" fontWeight={700} noWrap>
                                            Customer Account
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }} noWrap>
                                            ID: {ticketDetails?.userId || 'N/A'}
                                        </Typography>
                                    </Box>
                                </Stack>

                                {ticketDetails?.userId && (
                                    <Button
                                        variant="outlined"
                                        color="primary"
                                        size="small"
                                        component={RouterLink}
                                        to={`/users/${ticketDetails.userId}`}
                                        endIcon={<IconExternalLink size={16} />}
                                        sx={{
                                            borderRadius: 2,
                                            textTransform: 'none',
                                            fontWeight: 600,
                                            mt: 1,
                                        }}
                                    >
                                        View Customer Profile
                                    </Button>
                                )}
                            </Stack>
                        </Card>

                        {/* Quick Lifecycle Action Buttons */}
                        <Card
                            sx={{
                                borderRadius: 3,
                                boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                                border: '1px solid #eef2f6',
                                p: 2.5,
                                bgcolor: '#ffffff',
                            }}
                        >
                            <Typography variant="subtitle1" fontWeight={700} color="text.primary" mb={1.5}>
                                Quick Lifecycle Actions
                            </Typography>
                            <Stack spacing={1.2}>
                                {currentStatus !== 'inprogress' && (
                                    <Button
                                        variant="outlined"
                                        color="info"
                                        size="small"
                                        onClick={() => handleUpdateStatus('inprogress')}
                                        disabled={updatingStatus}
                                        startIcon={<IconAlertCircle size={16} />}
                                        sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600, justifyContent: 'flex-start' }}
                                    >
                                        Set to In Progress
                                    </Button>
                                )}
                                {currentStatus !== 'resolved' && (
                                    <Button
                                        variant="outlined"
                                        color="success"
                                        size="small"
                                        onClick={() => handleUpdateStatus('resolved')}
                                        disabled={updatingStatus}
                                        startIcon={<IconCircleCheck size={16} />}
                                        sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600, justifyContent: 'flex-start' }}
                                    >
                                        Mark as Resolved
                                    </Button>
                                )}
                                {currentStatus !== 'closed' && (
                                    <Button
                                        variant="outlined"
                                        color="inherit"
                                        size="small"
                                        onClick={() => handleUpdateStatus('closed')}
                                        disabled={updatingStatus}
                                        startIcon={<IconLock size={16} />}
                                        sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600, justifyContent: 'flex-start' }}
                                    >
                                        Close Ticket
                                    </Button>
                                )}
                                {(currentStatus === 'resolved' || currentStatus === 'closed') && (
                                    <Button
                                        variant="outlined"
                                        color="warning"
                                        size="small"
                                        onClick={() => handleUpdateStatus('open')}
                                        disabled={updatingStatus}
                                        startIcon={<IconClock size={16} />}
                                        sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600, justifyContent: 'flex-start' }}
                                    >
                                        Re-open Ticket
                                    </Button>
                                )}
                            </Stack>
                        </Card>
                    </Stack>
                </Grid>
            </Grid>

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

export default TicketChat;
