import React from 'react';
import Chart from 'react-apexcharts';
import { useTheme, alpha } from '@mui/material/styles';
import { Box, Stack, Typography, Skeleton } from '@mui/material';
import { IconChartBar } from '@tabler/icons-react';
import DashboardCard from '../../shared/DashboardCard';

const InventoryAnalytics = ({ data, loading }) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    const listedColor = '#06B6D4';
    const soldColor = '#6366F1';

    const items = data?.data || [];
    const categories = items.map((d) => d.month);
    const listedSeries = items.map((d) => d.productsListed);
    const soldSeries = items.map((d) => d.productsSold);

    const summary = [
        { label: 'Total Listed', value: Number(data?.totalListed || 0).toLocaleString('en-IN'), color: listedColor },
        // { label: 'Total Sold', value: Number(data?.totalSold || 0).toLocaleString('en-IN'), color: soldColor },
        // { label: 'Sell-through Rate', value: `${Number(data?.sellThroughRate || 0).toFixed(1)}%`, color: '#10B981' },
    ];

    const options = {
        chart: {
            type: 'bar',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            foreColor: isDark ? '#94A3B8' : '#8798AD',
            toolbar: { show: false },
            height: 260,
            parentHeightOffset: 0,
            animations: { enabled: true, speed: 650 },
        },
        colors: [listedColor, soldColor],
        fill: {
            type: 'gradient',
            gradient: {
                shade: 'light',
                type: 'vertical',
                shadeIntensity: 0.25,
                gradientToColors: ['#22D3EE', '#8B5CF6'],
                inverseColors: false,
                opacityFrom: 1,
                opacityTo: 0.92,
                stops: [0, 100],
            },
        },
        plotOptions: {
            bar: {
                horizontal: false,
                columnWidth: '42%',
                borderRadius: 6,
                borderRadiusApplication: 'end',
            },
        },
        stroke: {
            show: true,
            width: 3,
            colors: ['transparent'],
        },
        dataLabels: { enabled: false },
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
        grid: {
            borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)',
            strokeDashArray: 5,
            padding: { left: 8, right: 8 },
            xaxis: { lines: { show: false } },
            yaxis: { lines: { show: true } },
        },
        states: {
            hover: { filter: { type: 'lighten', value: 0.08 } },
            active: { filter: { type: 'none' } },
        },
        yaxis: {
            tickAmount: 4,
            labels: {
                formatter: (v) => Math.round(v),
                style: { fontSize: '11px', fontWeight: 500 },
            },
        },
        xaxis: {
            categories: categories.length > 0 ? categories : ['No Data'],
            axisBorder: { show: false },
            axisTicks: { show: false },
            labels: { style: { fontSize: '11px', fontWeight: 500 } },
        },
        tooltip: {
            theme: isDark ? 'dark' : 'light',
            style: { fontSize: '12px' },
        },
        noData: {
            text: 'No inventory activity in this period',
            align: 'center',
            verticalAlign: 'middle',
            style: { color: '#94a3b8', fontSize: '13px' },
        },
    };

    const series = [
        {
            name: 'Products Listed',
            data: listedSeries,
        },
        {
            name: 'Products Sold',
            data: soldSeries,
        },
    ];

    return (
        <DashboardCard
            title="Inventory Analytics"
            subtitle="Products listed vs sold in selected period"
            accent="secondary"
            icon={<IconChartBar />}
            action={
                <Stack direction="row" spacing={1.25} flexWrap="wrap">
                    {summary.map((s, i) => (
                        <Box
                            key={i}
                            sx={{
                                px: 1.5,
                                py: 0.75,
                                minWidth: 78,
                                textAlign: 'center',
                                borderRadius: 2.5,
                                border: `1px solid ${alpha(s.color, 0.22)}`,
                                background: `linear-gradient(140deg, ${alpha(s.color, isDark ? 0.2 : 0.12)} 0%, transparent 78%)`,
                            }}
                        >
                            <Typography
                                variant="subtitle1"
                                fontWeight={700}
                                sx={{ color: s.color, lineHeight: 1.25 }}
                            >
                                {loading ? <Skeleton width={40} /> : s.value}
                            </Typography>
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}
                            >
                                {s.label}
                            </Typography>
                        </Box>
                    ))}
                </Stack>
            }
        >
            <Box>
                {loading ? (
                    <Skeleton variant="rounded" height={260} width="100%" sx={{ borderRadius: 3 }} />
                ) : (
                    <Chart options={options} series={series} type="bar" height="260px" />
                )}
            </Box>
        </DashboardCard>
    );
};

export default InventoryAnalytics;
