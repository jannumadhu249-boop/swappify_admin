// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import React, { useContext } from 'react';
import { useTheme, alpha } from '@mui/material/styles';
import { Card, CardContent, Typography, Stack, Box } from '@mui/material';
import { CustomizerContext } from 'src/context/CustomizerContext';

// Accent gradient pairs used across the dashboard widgets
const ACCENTS = {
  primary: ['#6366F1', '#8B5CF6'],
  secondary: ['#06B6D4', '#38BDF8'],
  success: ['#10B981', '#2DD4BF'],
  warning: ['#F59E0B', '#FBBF24'],
  error: ['#F43F5E', '#FB7185'],
  neutral: ['#64748B', '#94A3B8'],
};

const DashboardCard = ({
  title,
  subtitle,
  children,
  action,
  footer,
  cardheading,
  headtitle,
  headsubtitle,
  middlecontent,
  icon,
  accent = 'primary',
  contentSx,
}) => {
  const { isCardShadow } = useContext(CustomizerContext);

  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const [accentFrom, accentTo] = ACCENTS[accent] || ACCENTS.primary;
  const borderColor = isDark ? alpha('#FFFFFF', 0.08) : alpha('#0F172A', 0.07);

  return (
    <Card
      elevation={0}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        p: 0,
        borderRadius: 5,
        border: `1px solid ${borderColor}`,
        backgroundColor: theme.palette.background.paper,
        backgroundImage: isDark
          ? `radial-gradient(120% 95% at 100% 0%, ${alpha(accentFrom, 0.16)} 0%, transparent 58%)`
          : `radial-gradient(120% 95% at 100% 0%, ${alpha(accentFrom, 0.07)} 0%, transparent 58%)`,
        boxShadow: isCardShadow
          ? isDark
            ? '0 14px 38px rgba(0, 0, 0, 0.55)'
            : '0 14px 38px rgba(15, 23, 42, 0.1)'
          : isDark
            ? '0 4px 18px rgba(0, 0, 0, 0.35)'
            : '0 4px 18px rgba(15, 23, 42, 0.04)',
        transition: 'transform 0.28s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.28s ease, border-color 0.28s ease',
        // Gradient accent hairline
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          // background: `linear-gradient(90deg, ${accentFrom} 0%, ${accentTo} 100%)`,
          opacity: 0.95,
        },
        // Soft ambient glow
        '&::after': {
          content: '""',
          position: 'absolute',
          top: -80,
          right: -60,
          width: 190,
          height: 190,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${alpha(accentTo, isDark ? 0.24 : 0.15)} 0%, transparent 70%)`,
          pointerEvents: 'none',
        },
        '&:hover': {
          transform: 'translateY(-3px)',
          borderColor: alpha(accentFrom, 0.32),
          boxShadow: isDark ? '0 22px 48px rgba(0, 0, 0, 0.6)' : '0 22px 48px rgba(15, 23, 42, 0.12)',
        },
      }}
    >
      {cardheading ? (
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ px: 3, pt: 3, pb: 3 }}>
            <Typography variant="h5" fontWeight={700}>
              {headtitle}
            </Typography>
            <Typography variant="subtitle2" color="text.secondary">
              {headsubtitle}
            </Typography>
          </Box>
        </CardContent>
      ) : (
        <CardContent sx={{ p: 0, position: 'relative', zIndex: 1 }}>
          {title ? (
            <Stack
              direction="row"
              spacing={1.5}
              justifyContent="space-between"
              alignItems="flex-start"
              sx={{ px: { xs: 2.5, sm: 3 }, pt: { xs: 2.5, sm: 3 }, pb: 2, flexWrap: 'wrap', rowGap: 1.5 }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center" minWidth={0}>
                {icon ? (
                  <Box
                    sx={{
                      width: 38,
                      height: 38,
                      flexShrink: 0,
                      borderRadius: 2,
                      display: 'grid',
                      placeItems: 'center',
                      color: '#fff',
                      background: `linear-gradient(135deg, ${accentFrom} 0%, ${accentTo} 100%)`,
                      boxShadow: `0 8px 18px ${alpha(accentFrom, 0.34)}`,
                      '& svg': { width: 19, height: 19 },
                    }}
                  >
                    {icon}
                  </Box>
                ) : null}
                <Box minWidth={0}>
                  <Typography
                    variant="subtitle1"
                    fontWeight={700}
                    color="text.primary"
                    sx={{ lineHeight: 1.3, letterSpacing: '-0.01em' }}
                  >
                    {title}
                  </Typography>
                  {subtitle ? (
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.25 }}>
                      {subtitle}
                    </Typography>
                  ) : null}
                </Box>
              </Stack>
              {action ? <Box sx={{ flexShrink: 0, pt: 0.25 }}>{action}</Box> : null}
            </Stack>
          ) : null}

          <Box
            sx={{
              px: { xs: 2.5, sm: 3 },
              pt: title ? 0 : { xs: 2.5, sm: 3 },
              pb: { xs: 2.5, sm: 3 },
              ...contentSx,
            }}
          >
            {children}
          </Box>
        </CardContent>
      )}

      {middlecontent}
      {footer}
    </Card>
  );
};

export default DashboardCard;
