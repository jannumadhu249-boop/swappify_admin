import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Stack,
  Button,
  IconButton,
  Tooltip,
  TextField,
  Alert,
  Chip,
  Collapse,
  Paper,
} from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import Grid from '@mui/material/Grid2';
import {
  IconRefresh,
  IconCalendar,
  IconFilter,
  IconCheck,
  IconX,
  IconClock,
} from '@tabler/icons-react';
import axios from 'axios';

// components
import PageContainer from 'src/components/container/PageContainer';
import TopCards from '../../components/dashboards/modern/TopCards';
import RevenueOverview from '../../components/dashboards/modern/RevenueOverview';
import MonthlyOrderTraffic from '../../components/dashboards/modern/MonthlyOrderTraffic';
import InventoryAnalytics from '../../components/dashboards/modern/InventoryAnalytics';
import LatestRegistrations from '../../components/dashboards/modern/LatestRegistrations';
import RecentUploads from '../../components/dashboards/modern/RecentUploads';
import ProductStatusBreakdown from '../../components/dashboards/modern/ProductStatusBreakdown';
import Welcome from 'src/layouts/full/shared/welcome/Welcome';
import { URLS } from 'src/Url';

const periodsList = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
];

const Modern = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const panelBorder = isDark ? alpha('#FFFFFF', 0.08) : alpha('#0F172A', 0.07);
  const softSurface = isDark ? alpha('#FFFFFF', 0.05) : '#F8FAFC';

  // Filters & State
  const [period, setPeriod] = useState('week');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [customFilterActive, setCustomFilterActive] = useState(false);
  const [showCustomRange, setShowCustomRange] = useState(false);

  // Data state
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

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

  // Fetch Dashboard API
  const fetchDashboard = useCallback(
    async (isSilent = false) => {
      try {
        if (!isSilent) setLoading(true);
        else setRefreshing(true);
        setError('');

        const headers = getAuthHeaders();
        if (!headers) return;

        let query = `?period=${encodeURIComponent(period)}`;
        if (customFilterActive && fromDate && toDate) {
          query += `&fromDate=${encodeURIComponent(fromDate)}&toDate=${encodeURIComponent(toDate)}`;
        }

        const url = `${URLS.GetDashboard}${query}`;
        const response = await axios.post(url, {}, headers);

        if (response.data && response.data.success && response.data.data) {
          setDashboardData(response.data.data);
        } else {
          setError(response.data?.message || 'Failed to load dashboard data.');
        }
      } catch (err) {
        console.error('Error fetching dashboard:', err);
        setError(err.response?.data?.message || 'Failed to connect to dashboard service.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [getAuthHeaders, period, customFilterActive, fromDate, toDate]
  );

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // Handle period change from buttons or RevenueOverview
  const handlePeriodChange = (newPeriod) => {
    setPeriod(newPeriod);
    if (customFilterActive) {
      setCustomFilterActive(false);
      setFromDate('');
      setToDate('');
    }
  };

  // Apply custom date range
  const handleApplyCustomDates = () => {
    if (!fromDate || !toDate) {
      setError('Please select both From Date and To Date.');
      return;
    }
    setError('');
    setCustomFilterActive(true);
  };

  // Clear custom date range
  const handleClearCustomDates = () => {
    setFromDate('');
    setToDate('');
    setCustomFilterActive(false);
  };

  const revenueOverview = dashboardData?.revenueOverview;
  const activeDateLabel =
    revenueOverview?.fromDate && revenueOverview?.toDate
      ? `${revenueOverview.fromDate} – ${revenueOverview.toDate}`
      : null;

  // Style variants for the custom date range toggle
  const datesButtonSx = customFilterActive
    ? {
        color: '#FFFFFF',
        background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
        border: '1px solid transparent',
        boxShadow: `0 6px 16px ${alpha('#8B5CF6', 0.32)}`,
      }
    : showCustomRange
      ? {
          color: '#6366F1',
          bgcolor: alpha('#6366F1', 0.1),
          border: `1px solid ${alpha('#6366F1', 0.25)}`,
        }
      : {
          color: 'text.secondary',
          bgcolor: 'transparent',
          border: `1px solid ${panelBorder}`,
          '&:hover': { bgcolor: softSurface, borderColor: alpha('#6366F1', 0.3), color: '#6366F1' },
        };

  return (
    <PageContainer title="Dashboard" description="Modern Classifieds Admin Overview">
      <Box sx={{ mb: 3 }}>
        {/* Top Control Bar */}
        <Paper
          elevation={0}
          sx={{
            position: 'relative',
            overflow: 'hidden',
            p: { xs: 2, sm: 2.5 },
            mb: 3,
            borderRadius: 4,
            border: `1px solid ${panelBorder}`,
            boxShadow: isDark ? '0 12px 34px rgba(0, 0, 0, 0.5)' : '0 12px 34px rgba(15, 23, 42, 0.07)',
            backgroundColor: theme.palette.background.paper,
            backgroundImage: `radial-gradient(120% 150% at 0% 0%, ${alpha('#6366F1', isDark ? 0.22 : 0.09)} 0%, transparent 58%), radial-gradient(100% 130% at 100% 0%, ${alpha('#06B6D4', isDark ? 0.16 : 0.07)} 0%, transparent 58%)`,
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 3,
              // background: 'linear-gradient(90deg, #6366F1 0%, #8B5CF6 48%, #06B6D4 100%)',
            },
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            alignItems={{ xs: 'flex-start', md: 'center' }}
            justifyContent="space-between"
            spacing={2}
          >
            {/* Left: Title + Active Date Range indicator */}
            <Box>
              <Typography
                variant="h4"
                fontWeight={800}
                sx={{
                  letterSpacing: '-0.02em',
                  background: 'linear-gradient(90deg, #6366F1 0%, #8B5CF6 52%, #06B6D4 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  width: 'fit-content',
                }}
              >
                Executive Dashboard
              </Typography>
              <Stack direction="row" alignItems="center" spacing={1} mt={0.5} flexWrap="wrap">
                <Typography variant="caption" color="text.secondary">
                  Real-time analytics and platform metrics
                </Typography>
                {activeDateLabel && (
                  <Chip
                    icon={<IconCalendar size={13} />}
                    label={activeDateLabel}
                    size="small"
                    sx={{
                      fontSize: '11px',
                      height: 22,
                      fontWeight: 600,
                      bgcolor: isDark ? alpha('#FFFFFF', 0.07) : '#F1F5F9',
                      color: 'text.secondary',
                      border: `1px solid ${panelBorder}`,
                      '& .MuiChip-icon': { color: '#6366F1' },
                    }}
                  />
                )}
                {customFilterActive && (
                  <Chip
                    label="Custom Date Filter Active"
                    size="small"
                    sx={{
                      fontSize: '10.5px',
                      height: 22,
                      fontWeight: 700,
                      color: '#8B5CF6',
                      bgcolor: alpha('#8B5CF6', 0.12),
                      border: `1px solid ${alpha('#8B5CF6', 0.25)}`,
                    }}
                  />
                )}
              </Stack>
            </Box>

            {/* Right: Period Switcher & Actions */}
            <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap">
              {/* Period Button Group */}
              <Stack
                direction="row"
                spacing={0.5}
                sx={{
                  bgcolor: softSurface,
                  p: 0.5,
                  borderRadius: 2,
                  border: `1px solid ${panelBorder}`,
                }}
              >
                {periodsList.map((p) => {
                  const isActive = period === p.value && !customFilterActive;
                  return (
                    <Button
                      key={p.value}
                      size="small"
                      disableElevation
                      disableRipple
                      onClick={() => handlePeriodChange(p.value)}
                      sx={{
                        fontSize: '12px',
                        px: 2,
                        py: 0.6,
                        minWidth: 0,
                        fontWeight: 700,
                        borderRadius: 1.5,
                        textTransform: 'capitalize',
                        lineHeight: 1.6,
                        color: isActive ? '#FFFFFF' : 'text.secondary',
                        background: isActive
                          ? 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)'
                          : 'transparent',
                        boxShadow: isActive ? `0 6px 16px ${alpha('#6366F1', 0.3)}` : 'none',
                        '&:hover': {
                          background: isActive
                            ? 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)'
                            : alpha('#6366F1', 0.08),
                        },
                      }}
                    >
                      {p.label}
                    </Button>
                  );
                })}
              </Stack>

              {/* Custom Date Range Toggle */}
              <Tooltip title={showCustomRange ? 'Hide date filters' : 'Custom date range'}>
                <Button
                  size="small"
                  disableElevation
                  onClick={() => setShowCustomRange((prev) => !prev)}
                  startIcon={<IconFilter size={15} />}
                  sx={{
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '12px',
                    height: 36,
                    px: 1.75,
                    ...datesButtonSx,
                  }}
                >
                  Dates
                </Button>
              </Tooltip>

              {/* Refresh Button */}
              <Tooltip title="Refresh dashboard data">
                <IconButton
                  onClick={() => fetchDashboard(true)}
                  disabled={refreshing || loading}
                  sx={{
                    border: `1px solid ${panelBorder}`,
                    borderRadius: 2,
                    color: 'text.secondary',
                    width: 36,
                    height: 36,
                    '&:hover': { bgcolor: softSurface, color: '#6366F1', borderColor: alpha('#6366F1', 0.3) },
                    '@keyframes dashboardRefreshSpin': {
                      from: { transform: 'rotate(0deg)' },
                      to: { transform: 'rotate(360deg)' },
                    },
                  }}
                >
                  <IconRefresh
                    size={18}
                    style={{
                      animation: refreshing ? 'dashboardRefreshSpin 0.9s linear infinite' : 'none',
                    }}
                  />
                </IconButton>
              </Tooltip>
            </Stack>
          </Stack>

          {/* Expandable Custom Date Range Picker */}
          <Collapse in={showCustomRange}>
            <Box
              sx={{
                mt: 2.5,
                pt: 2,
                borderTop: `1px solid ${panelBorder}`,
              }}
            >
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
                <TextField
                  type="date"
                  label="From Date"
                  size="small"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    width: { xs: '100%', sm: 190 },
                    '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: softSurface },
                  }}
                />
                <TextField
                  type="date"
                  label="To Date"
                  size="small"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    width: { xs: '100%', sm: 190 },
                    '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: softSurface },
                  }}
                />

                <Button
                  size="small"
                  disableElevation
                  onClick={handleApplyCustomDates}
                  startIcon={<IconCheck size={16} />}
                  sx={{
                    borderRadius: 2,
                    px: 2.5,
                    height: 40,
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '12.5px',
                    color: '#FFFFFF',
                    background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
                    boxShadow: `0 8px 18px ${alpha('#6366F1', 0.32)}`,
                    '&:hover': { background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)' },
                  }}
                >
                  Apply Dates
                </Button>

                {(customFilterActive || fromDate || toDate) && (
                  <Button
                    variant="text"
                    size="small"
                    onClick={handleClearCustomDates}
                    startIcon={<IconX size={16} />}
                    sx={{
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 600,
                      color: 'text.secondary',
                      '&:hover': { color: '#F43F5E', bgcolor: alpha('#F43F5E', 0.08) },
                    }}
                  >
                    Clear Filter
                  </Button>
                )}
              </Stack>
            </Box>
          </Collapse>
        </Paper>

        {/* Error Alert */}
        {error && (
          <Alert
            severity="error"
            variant="outlined"
            sx={{
              mb: 3,
              borderRadius: 2.5,
              borderColor: alpha('#F43F5E', 0.3),
              bgcolor: alpha('#F43F5E', isDark ? 0.12 : 0.06),
              '& .MuiAlert-icon': { color: '#F43F5E' },
            }}
            action={
              <Button color="inherit" size="small" onClick={() => fetchDashboard()}>
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {/* Dashboard Grid */}
        <Grid container spacing={3}>
          {/* Row 1: KPI Top Cards — full width */}
          <Grid size={12}>
            <TopCards summary={dashboardData?.summary} loading={loading} />
          </Grid>

          {/* Row 2: Revenue Overview (wide) + Order Traffic Donut (narrow) */}
          {/* <Grid size={{ xs: 12, lg: 8 }}>
            <RevenueOverview
              data={dashboardData?.revenueOverview}
              period={period}
              onPeriodChange={handlePeriodChange}
              loading={loading}
            />
          </Grid>
          <Grid size={{ xs: 12, lg: 4 }}>
            <MonthlyOrderTraffic data={dashboardData?.orderTraffic} loading={loading} />
          </Grid> */}

          {/* Row 3: Inventory Analytics (full width) */}
          <Grid size={12}>
            <InventoryAnalytics data={dashboardData?.inventoryAnalytics} loading={loading} />
          </Grid>

          {/* Row 4: Latest Registrations + Platform Status + Recent Uploads */}
          <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex' }}>
            <Box sx={{ width: '100%' }}>
              <LatestRegistrations users={dashboardData?.latestRegistrations} loading={loading} />
            </Box>
          </Grid>
          {/* <Grid size={{ xs: 12, md: 3 }}>
            <ProductStatusBreakdown
              data={dashboardData?.platformStatus}
              totalProducts={dashboardData?.summary?.totalProducts}
              totalUsers={dashboardData?.summary?.totalCustomers}
              loading={loading}
            />
          </Grid> */}
          <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex' }}>
            <Box sx={{ width: '100%' }}>
              <RecentUploads products={dashboardData?.recentUploads} loading={loading} />
            </Box>
          </Grid>
        </Grid>

        {/* Welcome popup */}
        <Welcome />
      </Box>
    </PageContainer>
  );
};

export default Modern;
