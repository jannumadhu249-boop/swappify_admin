import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Stack, Skeleton, Tooltip } from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import Grid from '@mui/material/Grid2';
import {
  IconUsers,
  IconBuildingStore,
  IconPackage,
  IconCurrencyRupee,
  IconArrowUpRight,
} from '@tabler/icons-react';

const TopCards = ({ summary, loading }) => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const panelBorder = isDark ? alpha('#FFFFFF', 0.1) : alpha('#0F172A', 0.08);

  const formatRevenue = (val) => {
    if (val == null) return '₹0';
    const num = Number(val);
    if (num >= 100000) {
      return '₹' + (num / 100000).toFixed(1) + 'L';
    } else if (num >= 1000) {
      return '₹' + (num / 1000).toFixed(1) + 'k';
    }
    return '₹' + num.toLocaleString('en-IN');
  };

  const cards = [
    {
      icon: IconUsers,
      title: 'Total Customers',
      digits: summary?.totalCustomers != null ? summary.totalCustomers.toLocaleString('en-IN') : '0',
      subtitle: 'Registered buyers',
      path: '/customers',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      lightBg: alpha('#667eea', isDark ? 0.16 : 0.09),
      iconColor: '#667eea',
    },
    // {
    //   icon: IconBuildingStore,
    //   title: 'Total Sellers',
    //   digits: summary?.totalSellers != null ? summary.totalSellers.toLocaleString('en-IN') : '0',
    //   subtitle: 'Active merchants',
    //   path: '/kyc-verified',
    //   gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    //   lightBg: alpha('#f5576c', isDark ? 0.16 : 0.09),
    //   iconColor: '#f5576c',
    // },
    {
      icon: IconPackage,
      title: 'Total Products',
      digits: summary?.totalProducts != null ? summary.totalProducts.toLocaleString('en-IN') : '0',
      subtitle: 'Catalog listings',
      path: '/all-products',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      lightBg: alpha('#4facfe', isDark ? 0.16 : 0.09),
      iconColor: '#4facfe',
    },
    // {
    //   icon: IconShoppingCartCheck,
    //   title: 'Sold Products',
    //   digits: summary?.soldProducts != null ? summary.soldProducts.toLocaleString('en-IN') : '0',
    //   subtitle: 'Orders fulfilled',
    //   gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    //   lightBg: 'rgba(67, 233, 123, 0.08)',
    //   iconColor: '#43e97b',
    // },
    // {
    //   icon: IconCurrencyRupee,
    //   title: 'Total Revenue',
    //   digits: formatRevenue(summary?.totalRevenue),
    //   fullDigits: summary?.totalRevenue != null ? `₹${Number(summary.totalRevenue).toLocaleString('en-IN')}` : '₹0',
    //   subtitle: 'Total volume',
    //   path: '/reports/payment-reports',
    //   gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    //   lightBg: alpha('#fa709a', isDark ? 0.16 : 0.09),
    //   iconColor: '#fa709a',
    // },
      {
      icon: IconPackage,
      title: 'Total Tickets',
      digits: summary?.totalProducts != null ? summary.totalProducts.toLocaleString('en-IN') : '0',
      subtitle: 'Support Tickets',
      path: '/tickets',
      gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      lightBg: alpha('#fa709a', isDark ? 0.16 : 0.09),
      iconColor: '#fa709a',
    },
  ];

  const handleNavigate = (path) => navigate(path);

  return (
    <Grid container spacing={2.5}>
      {cards.map((card) => (
        <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={card.title}>
          <Box
            role="button"
            tabIndex={0}
            aria-label={`${card.title} — open details`}
            onClick={() => handleNavigate(card.path)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleNavigate(card.path);
              }
            }}
            sx={{
              position: 'relative',
              overflow: 'hidden',
              p: 2,
              borderRadius: 2.5,
              bgcolor: 'background.paper',
              border: `1px solid ${panelBorder}`,
              boxShadow: isDark ? '0 6px 20px rgba(0, 0, 0, 0.35)' : '0 6px 20px rgba(15, 23, 42, 0.05)',
              cursor: 'pointer',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
              '&:hover': {
                transform: 'translateY(-3px)',
                borderColor: alpha(card.iconColor, 0.38),
                boxShadow: isDark
                  ? '0 14px 28px rgba(0, 0, 0, 0.45)'
                  : `0 14px 28px ${alpha(card.iconColor, 0.18)}`,
                '& .topcard-arrow': {
                  color: '#FFFFFF',
                  borderColor: 'transparent',
                  background: card.gradient,
                  transform: 'translate(2px, -2px)',
                },
              },
              '&:focus-visible': {
                outline: `2px solid ${alpha(card.iconColor, 0.6)}`,
                outlineOffset: 2,
              },
              // accent bar
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '3px',
                background: card.gradient,
              },
              // corner tint that warms up on hover
              '&::after': {
                content: '""',
                position: 'absolute',
                top: -30,
                right: -30,
                width: 110,
                height: 110,
                borderRadius: '50%',
                background: `radial-gradient(circle, ${alpha(card.iconColor, isDark ? 0.22 : 0.14)} 0%, transparent 70%)`,
                opacity: 0.5,
                pointerEvents: 'none',
                transition: 'opacity 0.25s ease',
              },
            }}
          >
            {/* Icon + go-to arrow */}
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1.5}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 1.75,
                  background: card.lightBg,
                  border: `1px solid ${alpha(card.iconColor, 0.18)}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <card.icon size={20} color={card.iconColor} stroke={1.9} />
              </Box>

              <Box
                className="topcard-arrow"
                sx={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  border: `1px solid ${panelBorder}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'text.disabled',
                  transition: 'all 0.2s ease',
                }}
              >
                <IconArrowUpRight size={14} stroke={2.2} />
              </Box>
            </Stack>

            {/* Value */}
            {loading ? (
              <Skeleton variant="text" width={80} height={34} sx={{ mb: 0.25 }} />
            ) : card.fullDigits ? (
              <Tooltip title={card.fullDigits} placement="top" arrow>
                <Typography
                  fontWeight={800}
                  sx={{ fontSize: 23, lineHeight: 1.15, letterSpacing: '-0.02em', color: 'text.primary' }}
                >
                  {card.digits}
                </Typography>
              </Tooltip>
            ) : (
              <Typography
                fontWeight={800}
                sx={{ fontSize: 23, lineHeight: 1.15, letterSpacing: '-0.02em', color: 'text.primary' }}
              >
                {card.digits}
              </Typography>
            )}

            {/* Title */}
            <Typography
              sx={{
                mt: 0.35,
                fontSize: '10.5px',
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'text.secondary',
              }}
            >
              {card.title}
            </Typography>

            {/* Subtitle */}
            <Stack
              direction="row"
              alignItems="center"
              spacing={0.5}
              mt={1.25}
              pt={1.25}
              sx={{ borderTop: `1px dashed ${panelBorder}` }}
            >
              <Typography
                variant="caption"
                color="text.disabled"
                noWrap
                sx={{ fontSize: '11.5px', lineHeight: 1.4 }}
              >
                {card.subtitle}
              </Typography>
            </Stack>
          </Box>
        </Grid>
      ))}
    </Grid>
  );
};

export default TopCards;
