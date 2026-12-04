import React from 'react';
import Chart from 'react-apexcharts';
import { useTheme, alpha } from '@mui/material/styles';
import { Box, Button, Stack, Typography, Skeleton } from '@mui/material';
import { IconTrendingUp, IconCurrencyRupee, IconShoppingBag } from '@tabler/icons-react';
import DashboardCard from '../../shared/DashboardCard';

const HighlightTile = ({ label, value, icon, from, to, loading }) => (
    <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        sx={{
            flex: 1,
            minWidth: 0,
            px: 2,
            py: 1.25,
            borderRadius: 2.5,
            background: `linear-gradient(135deg, ${alpha(from, 0.12)} 0%, ${alpha(to, 0.04)} 100%)`,
            border: `1px solid ${alpha(from, 0.18)}`,
        }}
    >
        <Box
            sx={{
                width: 34,
                height: 34,
                flexShrink: 0,
                borderRadius: 2,
                display: 'grid',
                placeItems: 'center',
                color: '#fff',
                background: `linear-gradient(135deg, ${from} 0%, ${to} 100%)`,
                boxShadow: `0 6px 14px ${alpha(from, 0.35)}`,
            }}
        >
            {icon}
        </Box>
        <Box minWidth={0}>
            <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontSize: '10.5px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}
            >
                {label}
            </Typography>
            <Typography variant="h5" fontWeight={700} sx={{ lineHeight: 1.25 }}>
                {loading ? <Skeleton width={70} /> : value}
            </Typography>
        </Box>
    </Stack>
);

const RevenueOverview = ({ data, period = 'week', onPeriodChange, loading }) => {
    const theme = useTheme();

    const chartData = data?.data || [];
    const categories = chartData.map((d) => d.date);
    const revenueData = chartData.map((d) => d.revenue);
    const ordersData = chartData.map((d) => d.orders);

    const totalRevenueInPeriod = revenueData.reduce((a, b) => a + Number(b || 0), 0);
    const totalOrdersInPeriod = ordersData.reduce((a, b) => a + Number(b || 0), 0);

    const isDark = theme.palette.mode === 'dark';
    const revenueColor = '#6366F1';
    const orderColor = '#06B6D4';

    const options = {
        chart: {
            type: 'area',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            foreColor: isDark ? '#94A3B8' : '#8798AD',
            toolbar: { show: false },
            height: 320,
            parentHeightOffset: 0,
            zoom: { enabled: false },
            animations: { enabled: true, speed: 650 },
        },
        colors: [revenueColor, orderColor],
        fill: {
            type: 'gradient',
            gradient: {
                shadeIntensity: 1,
                opacityFrom: 0.5,
                opacityTo: 0.02,
                stops: [0, 90, 100],
            },
        },
        stroke: { curve: 'smooth', width: [3, 2.2], lineCap: 'round' },
        markers: {
            size: 0,
            strokeWidth: 0,
            hover: { size: 5 },
            colors: ['#FFFFFF'],
        },
        dataLabels: { enabled: false },
        grid: {
            borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)',
            strokeDashArray: 5,
            padding: { left: 8, right: 8, top: 0 },
            xaxis: { lines: { show: false } },
            yaxis: { lines: { show: true } },
        },
        yaxis: [
            {
                labels: {
                    formatter: (v) => '₹' + Math.round(v).toLocaleString('en-IN'),
                    style: { fontSize: '11px', fontWeight: 500 },
                },
            },
            {
                opposite: true,
                labels: {
                    formatter: (v) => Math.round(v),
                    style: { fontSize: '11px', fontWeight: 500 },
                },
            },
        ],
        xaxis: {
            categories: categories.length > 0 ? categories : ['No Data'],
            axisBorder: { show: false },
            axisTicks: { show: false },
            labels: {
                style: { fontSize: '11px', fontWeight: 500 },
                rotate: -20,
            },
        },
        legend: {
            show: true,
            position: 'top',
            horizontalAlign: 'right',
            fontSize: '12px',
            fontWeight: 600,
            labels: { colors: isDark ? '#CBD5E1' : '#475569' },
            markers: { size: 6, offsetX: -2 },
            itemMargin: { horizontal: 10 },
        },
        tooltip: {
            theme: isDark ? 'dark' : 'light',
            x: { show: true },
            style: { fontSize: '12px' },
            y: {
                formatter: (val, opts) => {
                    if (opts.seriesIndex === 0) return '₹' + Number(val).toLocaleString('en-IN');
                    return val + ' orders';
                },
            },
        },
        noData: {
            text: 'No revenue data in this period',
            align: 'center',
            verticalAlign: 'middle',
            style: { color: '#94a3b8', fontSize: '14px' },
        },
    };

    const series = [
        { name: 'Revenue', data: revenueData },
        { name: 'Orders', data: ordersData },
    ];

    const periodsList = [
        { value: 'day', label: 'Day' },
        { value: 'week', label: 'Week' },
        { value: 'month', label: 'Month' },
        { value: 'year', label: 'Year' },
    ];

    return (
        <DashboardCard
            title="Revenue Overview"
            subtitle={
                data?.fromDate && data?.toDate
                    ? `Showing ${data.fromDate} to ${data.toDate}`
                    : 'Revenue & order volume over time'
            }
            accent="primary"
            icon={<IconTrendingUp />}
            action={
                <Box
                    sx={{
                        display: 'inline-flex',
                        p: 0.5,
                        borderRadius: 2,
                        bgcolor: isDark ? alpha('#FFFFFF', 0.06) : '#F1F5F9',
                        border: `1px solid ${isDark ? alpha('#FFFFFF', 0.08) : alpha('#0F172A', 0.05)}`,
                    }}
                >
                    {periodsList.map((p) => (
                        <Button
                            key={p.value}
                            size="small"
                            disableElevation
                            disableRipple
                            onClick={() => onPeriodChange && onPeriodChange(p.value)}
                            sx={{
                                fontSize: '11.5px',
                                px: 1.5,
                                py: 0.35,
                                minWidth: 0,
                                borderRadius: 1.5,
                                textTransform: 'capitalize',
                                fontWeight: 700,
                                lineHeight: 1.6,
                                color: period === p.value ? '#FFFFFF' : 'text.secondary',
                                background:
                                    period === p.value
                                        ? 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)'
                                        : 'transparent',
                                boxShadow:
                                    period === p.value ? `0 4px 12px ${alpha('#6366F1', 0.35)}` : 'none',
                                '&:hover': {
                                    background:
                                        period === p.value
                                            ? 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)'
                                            : alpha('#6366F1', 0.08),
                                },
                            }}
                        >
                            {p.label}
                        </Button>
                    ))}
                </Box>
            }
        >
            <Box>
                {/* Highlights bar */}
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} mb={2.5}>
                    <HighlightTile
                        label="Period Revenue"
                        value={`₹${totalRevenueInPeriod.toLocaleString('en-IN')}`}
                        icon={<IconCurrencyRupee size={17} />}
                        from={revenueColor}
                        to="#8B5CF6"
                        loading={loading}
                    />
                    <HighlightTile
                        label="Period Orders"
                        value={totalOrdersInPeriod.toLocaleString('en-IN')}
                        icon={<IconShoppingBag size={17} />}
                        from={orderColor}
                        to="#38BDF8"
                        loading={loading}
                    />
                </Stack>

                {loading ? (
                    <Skeleton variant="rounded" height={300} width="100%" sx={{ borderRadius: 3 }} />
                ) : (
                    <Chart options={options} series={series} type="area" height="300px" />
                )}
            </Box>
        </DashboardCard>
    );
};

export default RevenueOverview;
