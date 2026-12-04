import React from 'react';
import { useTheme, alpha } from '@mui/material/styles';
import { Box, LinearProgress, Stack, Typography, Skeleton } from '@mui/material';
import {
    IconAlertTriangle,
    IconCircleCheck,
    IconClock,
    IconShieldCheck,
    IconActivity,
} from '@tabler/icons-react';
import DashboardCard from '../../shared/DashboardCard';

const ProductStatusBreakdown = ({ data, totalProducts = 0, totalUsers = 0, loading }) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    const verified = Number(data?.verifiedProducts || 0);
    const pending = Number(data?.pendingProducts || 0);
    const rejected = Number(data?.rejectedProducts || 0);
    const kycPending = Number(data?.kycPendingUsers || data?.kyc?.pending || 0);

    const calculatedTotalProducts = Math.max(verified + pending + rejected, Number(totalProducts) || 0, 1);
    const calculatedTotalUsers = Math.max(kycPending, Number(totalUsers) || 0, 1);

    const categories = [
        {
            label: 'Verified Products',
            value: verified,
            total: calculatedTotalProducts,
            color: '#10B981',
            to: '#2DD4BF',
            icon: IconCircleCheck,
        },
        {
            label: 'Pending Review',
            value: pending,
            total: calculatedTotalProducts,
            color: '#38BDF8',
            to: '#22D3EE',
            icon: IconClock,
        },
        {
            label: 'Rejected',
            value: rejected,
            total: calculatedTotalProducts,
            color: '#F43F5E',
            to: '#FB7185',
            icon: IconAlertTriangle,
        },
        {
            label: 'KYC Pending Users',
            value: kycPending,
            total: calculatedTotalUsers,
            color: '#A855F7',
            to: '#C084FC',
            icon: IconShieldCheck,
        },
    ];

    return (
        <DashboardCard
            title="Platform Status"
            subtitle="Products & user KYC overview"
            accent="success"
            icon={<IconActivity />}
        >
            <Stack spacing={2.25}>
                {loading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                        <Box key={i}>
                            <Skeleton variant="text" width="60%" />
                            <Skeleton variant="rounded" height={8} sx={{ mt: 1.25, borderRadius: 3 }} />
                        </Box>
                    ))
                ) : (
                    categories.map((item, i) => {
                        const pct = Math.min(100, Math.round((item.value / item.total) * 100));
                        return (
                            <Box key={i}>
                                <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1} spacing={1}>
                                    <Stack direction="row" alignItems="center" spacing={1.1} minWidth={0}>
                                        <Box
                                            sx={{
                                                width: 26,
                                                height: 26,
                                                flexShrink: 0,
                                                borderRadius: 1.5,
                                                display: 'grid',
                                                placeItems: 'center',
                                                color: '#fff',
                                                background: `linear-gradient(135deg, ${item.color} 0%, ${item.to} 100%)`,
                                                boxShadow: `0 4px 12px ${alpha(item.color, 0.35)}`,
                                            }}
                                        >
                                            <item.icon size={14} stroke={2.2} />
                                        </Box>
                                        <Typography variant="body2" fontWeight={600} color="text.primary" noWrap>
                                            {item.label}
                                        </Typography>
                                    </Stack>
                                    <Stack direction="row" alignItems="center" spacing={0.6} flexShrink={0}>
                                        <Typography variant="subtitle2" fontWeight={700} color="text.primary">
                                            {item.value}
                                        </Typography>
                                        <Typography variant="caption" color="text.disabled">
                                            /{item.total}
                                        </Typography>
                                        <Box
                                            sx={{
                                                px: 0.75,
                                                py: 0.15,
                                                borderRadius: 1,
                                                background: alpha(item.color, isDark ? 0.22 : 0.12),
                                                color: item.color,
                                            }}
                                        >
                                            <Typography sx={{ fontSize: '10px', fontWeight: 700, lineHeight: 1.6 }}>
                                                {pct}%
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </Stack>
                                <LinearProgress
                                    variant="determinate"
                                    value={pct}
                                    sx={{
                                        height: 8,
                                        borderRadius: 5,
                                        bgcolor: alpha(item.color, isDark ? 0.18 : 0.12),
                                        '& .MuiLinearProgress-bar': {
                                            borderRadius: 5,
                                            background: `linear-gradient(90deg, ${item.color} 0%, ${item.to} 100%)`,
                                        },
                                    }}
                                />
                            </Box>
                        );
                    })
                )}
            </Stack>
        </DashboardCard>
    );
};

export default ProductStatusBreakdown;
