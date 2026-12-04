import React from 'react';
import {
    Avatar,
    Box,
    Chip,
    Stack,
    Typography,
    Skeleton,
    Button,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Link as RouterLink } from 'react-router-dom';
import { IconUserPlus, IconArrowRight } from '@tabler/icons-react';
import DashboardCard from '../../shared/DashboardCard';
import { imageUrl } from 'src/Url';

const statusConfig = {
    active: { color: 'success', label: 'Active', hex: '#10B981' },
    pending: { color: 'warning', label: 'Pending', hex: '#F59E0B' },
    blocked: { color: 'error', label: 'Blocked', hex: '#F43F5E' },
    inactive: { color: 'default', label: 'Inactive', hex: '#94A3B8' },
};

const LatestRegistrations = ({ users = [], loading }) => {
    const formatDateTime = (dateStr) => {
        if (!dateStr) return '';
        try {
            const date = new Date(dateStr);
            return date.toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            });
        } catch {
            return dateStr;
        }
    };

    return (
        <DashboardCard
            title="Latest Registrations"
            subtitle="Recent sign-ups & accounts"
            accent="primary"
            icon={<IconUserPlus />}
            action={
                <Button
                    size="small"
                    component={RouterLink}
                    to="/customers"
                    endIcon={<IconArrowRight size={14} />}
                    sx={{
                        fontSize: '11.5px',
                        textTransform: 'none',
                        fontWeight: 700,
                        px: 1.5,
                        py: 0.4,
                        borderRadius: 2,
                        color: '#6366F1',
                        bgcolor: alpha('#6366F1', 0.1),
                        '&:hover': { bgcolor: alpha('#6366F1', 0.18) },
                    }}
                >
                    View All
                </Button>
            }
        >
            <Stack spacing={1.25}>
                {loading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                        <Box
                            key={i}
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                p: 1.5,
                                gap: 1.5,
                                borderRadius: 2.5,
                                border: '1px solid',
                                borderColor: 'divider',
                            }}
                        >
                            <Skeleton variant="circular" width={40} height={40} />
                            <Box sx={{ flex: 1 }}>
                                <Skeleton variant="text" width="60%" />
                                <Skeleton variant="text" width="40%" />
                            </Box>
                            <Skeleton variant="rounded" width={50} height={22} />
                        </Box>
                    ))
                ) : users.length === 0 ? (
                    <Box sx={{ py: 4, textAlign: 'center' }}>
                        <Typography variant="body2" color="text.secondary">
                            No recent registrations found
                        </Typography>
                    </Box>
                ) : (
                    users.slice(0, 5).map((user) => {
                        const st = (user.status || 'active').toLowerCase();
                        const stItem = statusConfig[st] || statusConfig.active;
                        const avatarUrl = user.image ? `${imageUrl}${user.image}` : null;
                        const displayName = user.name || (user.email ? user.email.split('@')[0] : `User #${user._id?.slice(-6)}`);
                        const displaySub = user.email || (user.phone ? user.phone : `ID: ${user._id?.slice(0, 8)}...`);

                        return (
                            <Box
                                key={user._id}
                                component={RouterLink}
                                to={`/users/${user._id}`}
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    p: 1.25,
                                    borderRadius: 2.5,
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    textDecoration: 'none',
                                    color: 'inherit',
                                    transition: 'transform 0.18s ease, border-color 0.18s ease, background 0.18s ease',
                                    '&:hover': {
                                        transform: 'translateX(3px)',
                                        borderColor: alpha('#6366F1', 0.35),
                                        background: `linear-gradient(90deg, ${alpha('#6366F1', 0.08)} 0%, transparent 85%)`,
                                    },
                                }}
                            >
                                {/* Left: Avatar + Info */}
                                <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
                                    <Box
                                        sx={{
                                            p: '2px',
                                            flexShrink: 0,
                                            borderRadius: '50%',
                                            // background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
                                            boxShadow: `0 6px 14px ${alpha('#6366F1', 0.28)}`,
                                        }}
                                    >
                                        <Avatar
                                            src={avatarUrl}
                                            alt={displayName}
                                            sx={{
                                                width: 36,
                                                height: 36,
                                                fontSize: '12.5px',
                                                fontWeight: 700,
                                                border: '2px solid',
                                                borderColor: 'background.paper',
                                                bgcolor: alpha('#6366F1', 0.14),
                                                color: '#6366F1',
                                            }}
                                        >
                                            {displayName.slice(0, 2).toUpperCase()}
                                        </Avatar>
                                    </Box>
                                    <Box sx={{ maxWidth: 155, overflow: 'hidden' }}>
                                        <Typography variant="subtitle2" fontWeight={600} noWrap>
                                            {displayName}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" noWrap display="block">
                                            {displaySub}
                                        </Typography>
                                    </Box>
                                </Stack>

                                {/* Right: Date + Status */}
                                <Stack direction="column" alignItems="flex-end" spacing={0.5} flexShrink={0}>
                                    <Chip
                                        label={
                                            <Stack direction="row" alignItems="center" spacing={0.5}>
                                                <Box
                                                    sx={{
                                                        width: 5,
                                                        height: 5,
                                                        borderRadius: '50%',
                                                        bgcolor: stItem.hex,
                                                    }}
                                                />
                                                <span>{stItem.label}</span>
                                            </Stack>
                                        }
                                        size="small"
                                        sx={{
                                            height: 20,
                                            fontSize: '10px',
                                            fontWeight: 700,
                                            color: stItem.hex,
                                            bgcolor: alpha(stItem.hex, 0.12),
                                            border: `1px solid ${alpha(stItem.hex, 0.22)}`,
                                            '& .MuiChip-label': { px: 0.85 },
                                        }}
                                    />
                                    {user.logCreatedDate && (
                                        <Typography variant="caption" color="text.disabled" fontSize="10px">
                                            {formatDateTime(user.logCreatedDate)}
                                        </Typography>
                                    )}
                                </Stack>
                            </Box>
                        );
                    })
                )}
            </Stack>
        </DashboardCard>
    );
};

export default LatestRegistrations;
