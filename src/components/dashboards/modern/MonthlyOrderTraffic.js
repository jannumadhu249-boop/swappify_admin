import React from 'react';
import Chart from 'react-apexcharts';
import { useTheme, alpha } from '@mui/material/styles';
import { Box, Stack, Typography, Skeleton } from '@mui/material';
import {
    IconShoppingCart,
    IconShoppingCartCheck,
    IconPackageOff,
    IconClock,
    IconChartPie,
} from '@tabler/icons-react';
import DashboardCard from '../../shared/DashboardCard';

const MonthlyOrderTraffic = ({ data, loading }) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    const totalOrders = Number(data?.totalOrders || 0);
    const fulfilled = Number(data?.fulfilledOrders || 0);
    const cancelled = Number(data?.cancelledOrders || 0);
    const pending = Math.max(0, totalOrders - fulfilled - cancelled);

    const stats = [
        {
            label: 'Total Orders',
            value: totalOrders.toLocaleString('en-IN'),
            icon: IconShoppingCart,
            color: '#6366F1',
            to: '#8B5CF6',
        },
        {
            label: 'Fulfilled',
            value: fulfilled.toLocaleString('en-IN'),
            icon: IconShoppingCartCheck,
            color: '#10B981',
            to: '#2DD4BF',
        },
        {
            label: 'Pending Processing',
            value: pending.toLocaleString('en-IN'),
            icon: IconClock,
            color: '#38BDF8',
            to: '#22D3EE',
        },
        {
            label: 'Cancelled',
            value: cancelled.toLocaleString('en-IN'),
            icon: IconPackageOff,
            color: '#F43F5E',
            to: '#FB7185',
        },
    ];

    const hasData = totalOrders > 0;
    const series = hasData ? [fulfilled, pending, cancelled] : [0, 0, 0];

    const options = {
        chart: {
            type: 'donut',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            toolbar: { show: false },
            animations: { enabled: true, speed: 650 },
        },
        labels: ['Fulfilled', 'Pending', 'Cancelled'],
        colors: ['#10B981', '#38BDF8', '#F43F5E'],
        fill: {
            type: 'gradient',
            gradient: {
                shade: 'light',
                type: 'diagonal1',
                shadeIntensity: 0.35,
                gradientToColors: ['#2DD4BF', '#22D3EE', '#FB7185'],
                inverseColors: false,
                opacityFrom: 1,
                opacityTo: 1,
                stops: [0, 100],
            },
        },
        plotOptions: {
            pie: {
                expandOnClick: false,
                donut: {
                    size: '74%',
                    labels: {
                        show: true,
                        name: {
                            show: true,
                            fontSize: '12px',
                            fontWeight: 600,
                            color: isDark ? '#94A3B8' : '#8798AD',
                            offsetY: -10,
                        },
                        value: {
                            show: true,
                            fontSize: '24px',
                            fontWeight: 700,
                            color: theme.palette.text.primary,
                            offsetY: 6,
                            formatter: (val) => val,
                        },
                        total: {
                            show: true,
                            label: 'Total Orders',
                            fontSize: '11px',
                            fontWeight: 600,
                            color: isDark ? '#94A3B8' : '#8798AD',
                            formatter: () => totalOrders.toLocaleString('en-IN'),
                        },
                    },
                },
            },
        },
        dataLabels: { enabled: false },
        stroke: { width: 4, colors: [theme.palette.background.paper] },
        legend: { show: false },
        states: {
            hover: { filter: { type: 'lighten', value: 0.06 } },
            active: { filter: { type: 'none' } },
        },
        tooltip: {
            theme: isDark ? 'dark' : 'light',
            style: { fontSize: '12px' },
        },
        noData: {
            text: 'No orders recorded',
            align: 'center',
            verticalAlign: 'middle',
            style: { color: '#94a3b8', fontSize: '13px' },
        },
    };

    return (
        <DashboardCard
            title="Order Traffic"
            subtitle="Order fulfillment breakdown"
            accent="secondary"
            icon={<IconChartPie />}
        >
            <Box>
                {loading ? (
                    <Skeleton variant="circular" width={180} height={180} sx={{ mx: 'auto', my: 2 }} />
                ) : hasData ? (
                    <Box
                        sx={{
                            borderRadius: 3,
                            background: isDark
                                ? `radial-gradient(circle at 50% 45%, ${alpha('#06B6D4', 0.12)} 0%, transparent 70%)`
                                : `radial-gradient(circle at 50% 45%, ${alpha('#06B6D4', 0.07)} 0%, transparent 70%)`,
                        }}
                    >
                        <Chart options={options} series={series} type="donut" height="220px" />
                    </Box>
                ) : (
                    <Box sx={{ py: 4, textAlign: 'center' }}>
                        <Typography variant="body2" color="text.secondary">
                            No orders in selected period
                        </Typography>
                    </Box>
                )}

                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 1.25,
                        mt: 1,
                    }}
                >
                    {stats.map((stat, i) => (
                        <Box
                            key={i}
                            sx={{
                                p: 1.5,
                                borderRadius: 2.5,
                                border: `1px solid ${isDark ? alpha('#FFFFFF', 0.08) : alpha('#0F172A', 0.06)}`,
                                background: `linear-gradient(150deg, ${alpha(stat.color, isDark ? 0.18 : 0.1)} 0%, transparent 72%)`,
                                transition: 'transform 0.2s ease, border-color 0.2s ease',
                                '&:hover': {
                                    transform: 'translateY(-2px)',
                                    borderColor: alpha(stat.color, 0.35),
                                },
                            }}
                        >
                            <Stack direction="row" alignItems="center" spacing={0.75} mb={0.75}>
                                <Box
                                    sx={{
                                        width: 24,
                                        height: 24,
                                        flexShrink: 0,
                                        borderRadius: 1,
                                        display: 'grid',
                                        placeItems: 'center',
                                        color: '#fff',
                                        background: `linear-gradient(135deg, ${stat.color} 0%, ${stat.to} 100%)`,
                                        boxShadow: `0 4px 10px ${alpha(stat.color, 0.35)}`,
                                    }}
                                >
                                    <stat.icon size={14} stroke={2} />
                                </Box>
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    fontWeight={600}
                                    noWrap
                                    title={stat.label}
                                    sx={{ fontSize: '10.5px' }}
                                >
                                    {stat.label}
                                </Typography>
                            </Stack>
                            <Typography variant="h5" fontWeight={700} color="text.primary" sx={{ lineHeight: 1.2 }}>
                                {loading ? <Skeleton width={34} /> : stat.value}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            </Box>
        </DashboardCard>
    );
};

export default MonthlyOrderTraffic;
