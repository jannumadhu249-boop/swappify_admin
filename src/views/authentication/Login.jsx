import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import { useTheme, alpha } from '@mui/material/styles';
import {
  IconMail,
  IconLock,
  IconEye,
  IconEyeOff,
  IconCheck,
  IconShieldCheck,
  IconArrowRight,
  IconChartHistogram,
  IconUsers,
} from '@tabler/icons-react';
import axios from 'axios';

import logo from '../../assets/images/logos/swapify-logo.png';

// components
import PageContainer from 'src/components/container/PageContainer';
import CustomCheckbox from 'src/components/forms/theme-elements/CustomCheckbox';
import CustomTextField from 'src/components/forms/theme-elements/CustomTextField';
import CustomFormLabel from 'src/components/forms/theme-elements/CustomFormLabel';
import { URLS } from '../../Url';

const BRAND_GRADIENT = 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 60%, #06B6D4 100%)';

// The logo PNG is a dark wordmark on a transparent canvas, so it always sits
// on a white chip: readable on the dark brand panel and in dark mode.
const LogoChip = ({ height = 36 }) => (
  <Box
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      px: 1.5,
      py: 1,
      borderRadius: 2,
      bgcolor: '#FFFFFF',
      boxShadow: '0 10px 24px rgba(15, 23, 42, 0.18)',
    }}
  >
    <Box component="img" src={logo} alt="Swapify" sx={{ height, width: 'auto', display: 'block' }} />
  </Box>
);

const highlights = [
  {
    icon: IconChartHistogram,
    title: 'Live business metrics',
    text: 'Revenue, orders and traffic refreshed in real time.',
  },
  {
    icon: IconUsers,
    title: 'Seller & KYC moderation',
    text: 'Review verifications, catalogs and accounts in one place.',
  },
  {
    icon: IconShieldCheck,
    title: 'Role-based access',
    text: 'Granular staff permissions with secure sessions.',
  },
];

/**
 * Login Component
 *
 * A fully self-contained login form component with:
 * - Form state management using useState hooks
 * - API integration for authentication
 * - Error handling and loading states
 * - Form validation
 * - Token and user data persistence
 * - Automatic redirect if already authenticated
 */
const Login = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const panelBorder = isDark ? alpha('#FFFFFF', 0.1) : alpha('#0F172A', 0.08);
  const softSurface = isDark ? alpha('#FFFFFF', 0.05) : '#F8FAFC';

  // Form state - separating local UI state from server state
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberDevice: false,
  });

  // UI state for async operations
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({
    email: '',
    password: '',
  });

  // Password visibility toggle (presentation only)
  const [showPassword, setShowPassword] = useState(false);

  /**
   * useEffect hook to check for existing authentication token
   * Runs on component mount to redirect already authenticated users
   * This prevents logged-in users from accessing the login page
   */
  useEffect(() => {
    // Check if token exists in localStorage
    const token = localStorage.getItem('token');

    if (token) {
      // Optionally: You can also verify token validity with an API call here
      // For now, we'll trust the presence of the token
      console.log('User already authenticated, redirecting to home...');
      navigate('/', { replace: true }); // replace: true prevents going back to login page
    }
  }, [navigate]); // Dependency array includes navigate to satisfy ESLint rules

  /**
   * Handles input field changes with proper event typing
   * @param {React.ChangeEvent<HTMLInputElement>} event - Input change event
   */
  const handleInputChange = (event) => {
    const { id, value } = event.target;

    // Update form data
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));

    // Clear validation error for this field when user starts typing
    if (validationErrors[id]) {
      setValidationErrors((prev) => ({
        ...prev,
        [id]: '',
      }));
    }

    // Clear global error when user modifies input
    if (error) {
      setError('');
    }
  };

  /**
   * Handles checkbox change for "Remember Device"
   * @param {React.ChangeEvent<HTMLInputElement>} event - Checkbox change event
   */
  const handleCheckboxChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      rememberDevice: event.target.checked,
    }));
  };

  /**
   * Client-side form validation
   * @returns {boolean} - Returns true if form is valid
   */
  const validateForm = () => {
    const errors = {};
    let isValid = true;

    // Email validation
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
      isValid = false;
    }

    // Password validation
    if (!formData.password) {
      errors.password = 'Password is required';
      isValid = false;
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
      isValid = false;
    }

    setValidationErrors(errors);
    return isValid;
  };

  /**
   * Handles form submission with async API call
   * Implements proper error handling and race condition prevention
   * @param {React.FormEvent<HTMLFormElement>} event - Form submit event
   */
  const handleSubmit = async (event) => {
    event.preventDefault();

    // Clear previous errors
    setError('');

    // Validate form before submission
    if (!validateForm()) {
      return;
    }

    // Set loading state to prevent duplicate submissions
    setLoading(true);

    try {
      // API call with proper error handling
      const response = await axios.post(
        URLS.Login,
        {
          email: formData.email,
          password: formData.password,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000, // 10 second timeout to prevent hanging requests
        },
      );

      // Check response structure
      if (response.data.success) {
        // Store authentication data
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        localStorage.setItem('rolesAndPermission', JSON.stringify(response.data.rolesAndPermission));

        // Optional: Store remember device preference
        if (formData.rememberDevice) {
          localStorage.setItem('rememberDevice', 'true');
        }

        // Optimistic UI update - navigate immediately
        // Using replace: true to prevent users from going back to login page
        navigate('/', { replace: true });
      } else {
        setError(response.data.message || 'Login failed. Please try again.');
      }
    } catch (err) {
      // Comprehensive error handling
      if (err.response) {
        // Server responded with error status
        setError(err.response.data.message || 'Invalid credentials. Please try again.');
      } else if (err.request) {
        // Request made but no response received
        setError('Network error. Please check your connection and try again.');
      } else {
        // Something else happened
        setError('An unexpected error occurred. Please try again.');
      }

      console.error('Login error:', err);
    } finally {
      // Always reset loading state
      setLoading(false);
    }
  };

  // Shared field styling for a crisp, modern input
  const fieldSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: 2,
      bgcolor: softSurface,
      fontSize: '14px',
      transition: 'box-shadow 0.2s ease, background-color 0.2s ease',
      '& fieldset': { borderColor: panelBorder },
      '&:hover fieldset': { borderColor: alpha('#6366F1', 0.45) },
      '&.Mui-focused': { boxShadow: `0 0 0 3px ${alpha('#6366F1', 0.14)}` },
      '&.Mui-focused fieldset': { borderColor: '#6366F1', borderWidth: '1.5px' },
      '&.Mui-error fieldset': { borderColor: alpha('#F43F5E', 0.6) },
    },
    '& .MuiFormHelperText-root': { fontSize: '11.5px', mt: 0.75 },
  };

  const adornmentIcon = (Icon) => (
    <InputAdornment position="start">
      <Icon size={18} stroke={1.8} color={isDark ? alpha('#FFFFFF', 0.45) : alpha('#0F172A', 0.4)} />
    </InputAdornment>
  );

  return (
    <PageContainer title="Login" description="Login to your account">
      <Box
        sx={{
          minHeight: '100vh',
          // viewport-anchored so the split layout always fills the screen (@root is a flex item)
          width: '100vw',
          maxWidth: '100vw',
          overflowX: 'hidden',
          display: 'flex',
          bgcolor: isDark ? '#0B1120' : '#F1F5F9',
        }}
      >
        {/* ─────────────── Brand / marketing panel ─────────────── */}
        <Box
          sx={{
            display: { xs: 'none', lg: 'flex' },
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden',
            width: { lg: '46%', xl: '42%' },
            p: 5,
            color: '#FFFFFF',
            background: 'linear-gradient(155deg, #1E1B4B 0%, #4338CA 52%, #6366F1 100%)',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: -120,
              right: -100,
              width: 420,
              height: 420,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(6,182,212,0.4) 0%, transparent 68%)',
              filter: 'blur(6px)',
            },
            '&::after': {
              content: '""',
              position: 'absolute',
              bottom: -160,
              left: -120,
              width: 460,
              height: 460,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(139,92,246,0.45) 0%, transparent 70%)',
              filter: 'blur(6px)',
            },
          }}
        >
          {/* grid texture overlay */}
          <Box
            aria-hidden
            sx={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `linear-gradient(${alpha('#FFFFFF', 0.06)} 1px, transparent 1px), linear-gradient(90deg, ${alpha('#FFFFFF', 0.06)} 1px, transparent 1px)`,
              backgroundSize: '44px 44px',
              maskImage: 'radial-gradient(circle at 30% 20%, #000 0%, transparent 78%)',
              WebkitMaskImage: 'radial-gradient(circle at 30% 20%, #000 0%, transparent 78%)',
            }}
          />

          {/* Brand logo */}
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <LogoChip height={36} />
            <Typography
              sx={{
                mt: 1.5,
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: alpha('#FFFFFF', 0.62),
              }}
            >
              Admin Panel
            </Typography>
          </Box>

          {/* Headline + highlights */}
          <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 440 }}>
            <Typography
              sx={{
                fontSize: 30,
                fontWeight: 800,
                lineHeight: 1.25,
                letterSpacing: '-0.02em',
                mb: 1.5,
              }}
            >
              Run your marketplace
              <br />
              with total clarity.
            </Typography>
            <Typography sx={{ fontSize: 13.5, lineHeight: 1.7, color: alpha('#FFFFFF', 0.72), mb: 3.5 }}>
              One secure command center for orders, sellers, catalog quality and payouts.
            </Typography>

            <Stack spacing={2.25}>
              {highlights.map((item) => (
                <Stack key={item.title} direction="row" spacing={1.75} alignItems="flex-start">
                  <Box
                    sx={{
                      width: 30,
                      height: 30,
                      borderRadius: 1.5,
                      flexShrink: 0,
                      bgcolor: alpha('#FFFFFF', 0.12),
                      border: `1px solid ${alpha('#FFFFFF', 0.18)}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <item.icon size={16} stroke={1.9} color={alpha('#FFFFFF', 0.92)} />
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 13, fontWeight: 700, mb: 0.25 }}>{item.title}</Typography>
                    <Typography sx={{ fontSize: 12, lineHeight: 1.6, color: alpha('#FFFFFF', 0.6) }}>
                      {item.text}
                    </Typography>
                  </Box>
                </Stack>
              ))}
            </Stack>
          </Box>

          {/* Footer note */}
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            sx={{ position: 'relative', zIndex: 1, color: alpha('#FFFFFF', 0.55) }}
          >
            <IconShieldCheck size={15} stroke={1.8} />
            <Typography sx={{ fontSize: 11.5, letterSpacing: '0.02em' }}>
              Encrypted admin session · Authorized personnel only
            </Typography>
          </Stack>
        </Box>

        {/* ─────────────── Form panel ─────────────── */}
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            px: { xs: 2, sm: 4 },
            py: { xs: 4, sm: 6 },
            background: isDark
              ? `radial-gradient(90% 80% at 100% 0%, ${alpha('#6366F1', 0.16)} 0%, transparent 60%)`
              : `radial-gradient(90% 80% at 100% 0%, ${alpha('#6366F1', 0.1)} 0%, transparent 58%), radial-gradient(70% 60% at 0% 100%, ${alpha('#06B6D4', 0.1)} 0%, transparent 60%)`,
          }}
        >
          <Box sx={{ width: '100%', maxWidth: 430 }}>
            {/* Logo — shown whenever the brand panel is hidden */}
            <Box
              sx={{
                display: { xs: 'flex', lg: 'none' },
                justifyContent: 'center',
                mb: 3,
              }}
            >
              <LogoChip height={32} />
            </Box>

            {/* Heading */}
            <Box sx={{ mb: 2.75 }}>
              <Typography
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.75,
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: '#6366F1',
                  bgcolor: alpha('#6366F1', isDark ? 0.18 : 0.1),
                  border: `1px solid ${alpha('#6366F1', 0.22)}`,
                  borderRadius: 5,
                  px: 1.25,
                  py: 0.4,
                  mb: 1.75,
                }}
              >
                <IconShieldCheck size={12} stroke={2} />
                Secure Access
              </Typography>

              <Typography
                sx={{
                  fontSize: { xs: 25, sm: 28 },
                  fontWeight: 800,
                  letterSpacing: '-0.025em',
                  lineHeight: 1.2,
                  color: 'text.primary',
                }}
              >
                Welcome back
              </Typography>
              <Typography sx={{ fontSize: 13.5, color: 'text.secondary', mt: 0.75, lineHeight: 1.6 }}>
                Sign in with your admin credentials to continue.
              </Typography>
            </Box>

            {/* Form card */}
            <Box
              sx={{
                position: 'relative',
                overflow: 'hidden',
                p: { xs: 2.5, sm: 3 },
                borderRadius: 3,
                bgcolor: 'background.paper',
                border: `1px solid ${panelBorder}`,
                boxShadow: isDark ? '0 18px 42px rgba(0, 0, 0, 0.55)' : '0 18px 42px rgba(15, 23, 42, 0.08)',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 3,
                  // background: BRAND_GRADIENT,
                },
              }}
            >
              {/* Error Alert - displayed when login fails */}
              {error && (
                <Alert
                  severity="error"
                  variant="outlined"
                  onClose={() => setError('')}
                  sx={{
                    mb: 2,
                    borderRadius: 2,
                    fontSize: '12.5px',
                    borderColor: alpha('#F43F5E', 0.35),
                    bgcolor: alpha('#F43F5E', isDark ? 0.14 : 0.06),
                    color: isDark ? '#FDA4AF' : '#B91C1C',
                    '& .MuiAlert-icon': { color: '#F43F5E' },
                    '& .MuiAlert-message': { py: 0.25 },
                  }}
                >
                  {error}
                </Alert>
              )}

              {/* Login Form */}
              <form onSubmit={handleSubmit} noValidate>
                <Stack spacing={2}>
                  {/* Email Field */}
                  <Box>
                    <CustomFormLabel
                      htmlFor="email"
                      sx={{ mt: 0, mb: 0.75, fontSize: 12.5, fontWeight: 700, color: 'text.secondary', letterSpacing: '0.01em' }}
                    >
                      Email address
                    </CustomFormLabel>
                    <CustomTextField
                      id="email"
                      type="email"
                      variant="outlined"
                      fullWidth
                      value={formData.email}
                      onChange={handleInputChange}
                      error={Boolean(validationErrors.email)}
                      helperText={validationErrors.email}
                      disabled={loading}
                      autoComplete="email"
                      placeholder="you@company.com"
                      required
                      sx={fieldSx}
                      InputProps={{ startAdornment: adornmentIcon(IconMail) }}
                    />
                  </Box>

                  {/* Password Field */}
                  <Box>
                    <CustomFormLabel
                      htmlFor="password"
                      sx={{ mt: 0, mb: 0.75, fontSize: 12.5, fontWeight: 700, color: 'text.secondary', letterSpacing: '0.01em' }}
                    >
                      Password
                    </CustomFormLabel>
                    <CustomTextField
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      variant="outlined"
                      fullWidth
                      value={formData.password}
                      onChange={handleInputChange}
                      error={Boolean(validationErrors.password)}
                      helperText={validationErrors.password}
                      disabled={loading}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      required
                      sx={fieldSx}
                      InputProps={{
                        startAdornment: adornmentIcon(IconLock),
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              edge="end"
                              size="small"
                              onClick={() => setShowPassword((prev) => !prev)}
                              disabled={loading}
                              aria-label={showPassword ? 'Hide password' : 'Show password'}
                              sx={{ color: 'text.disabled', '&:hover': { color: '#6366F1' } }}
                            >
                              {showPassword ? <IconEyeOff size={17} stroke={1.8} /> : <IconEye size={17} stroke={1.8} />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Box>

                  {/* Remember Device & Forgot Password Row */}
                  <Stack
                    justifyContent="space-between"
                    direction="row"
                    alignItems="center"
                    spacing={1}
                    sx={{ pt: 0.25 }}
                  >
                    <FormGroup>
                      <FormControlLabel
                        control={
                          <CustomCheckbox
                            checked={formData.rememberDevice}
                            onChange={handleCheckboxChange}
                            disabled={loading}
                          />
                        }
                        label="Remember this Device"
                        sx={{
                          m: 0,
                          '& .MuiFormControlLabel-label': {
                            fontSize: '12.5px',
                            fontWeight: 500,
                            color: 'text.secondary',
                          },
                        }}
                      />
                    </FormGroup>
                    <Typography
                      component="a"
                      href="/auth/forgot-password"
                      sx={{
                        fontSize: '12.5px',
                        fontWeight: 700,
                        textDecoration: 'none',
                        color: '#6366F1',
                        cursor: 'pointer',
                        transition: 'color 0.2s ease',
                        '&:hover': {
                          textDecoration: 'underline',
                          color: '#4F46E5',
                        },
                      }}
                    >
                      Forgot Password?
                    </Typography>
                  </Stack>

                  {/* Submit Button with Loading State */}
                  <Box sx={{ pt: 0.5 }}>
                    <Button
                      color="primary"
                      variant="contained"
                      size="large"
                      fullWidth
                      type="submit"
                      disabled={loading}
                      disableElevation
                      endIcon={!loading ? <IconArrowRight size={17} stroke={2.2} /> : null}
                      sx={{
                        position: 'relative',
                        height: 46,
                        borderRadius: 2,
                        fontWeight: 700,
                        fontSize: '14px',
                        letterSpacing: '0.01em',
                        textTransform: 'none',
                        color: '#FFFFFF',
                        background: BRAND_GRADIENT,
                        boxShadow: `0 10px 22px ${alpha('#6366F1', 0.34)}`,
                        transition: 'transform 0.18s ease, box-shadow 0.18s ease, filter 0.18s ease',
                        '&:hover': {
                          background: BRAND_GRADIENT,
                          filter: 'brightness(1.05)',
                          boxShadow: `0 14px 28px ${alpha('#6366F1', 0.42)}`,
                          transform: 'translateY(-1px)',
                        },
                        '&:active': { transform: 'translateY(0)' },
                        '&.Mui-disabled': {
                          color: '#FFFFFF',
                          background: BRAND_GRADIENT,
                          opacity: 0.7,
                        },
                      }}
                    >
                      {loading ? (
                        <>
                          <CircularProgress
                            size={20}
                            sx={{
                              position: 'absolute',
                              left: '50%',
                              marginLeft: '-10px',
                              color: '#FFFFFF',
                              '& .MuiCircularProgress-circle': { strokeWidth: 3 },
                            }}
                          />
                          <span style={{ visibility: 'hidden' }}>Sign In</span>
                        </>
                      ) : (
                        'Sign In'
                      )}
                    </Button>
                  </Box>
                </Stack>
              </form>

              {/* Card footer */}
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="center"
                spacing={0.75}
                sx={{ mt: 2.25, pt: 2, borderTop: `1px dashed ${panelBorder}`, color: 'text.disabled' }}
              >
                <IconLock size={13} stroke={1.8} />
                <Typography sx={{ fontSize: '11px', letterSpacing: '0.01em' }}>
                  Protected by role-based access control
                </Typography>
              </Stack>
            </Box>

            {/* Page footer */}
            <Stack direction="row" alignItems="center" justifyContent="center" spacing={0.75} sx={{ mt: 2.5 }}>
              <IconCheck size={13} stroke={2} color="#10B981" />
              <Typography sx={{ fontSize: '11.5px', color: 'text.disabled' }}>
                © {new Date().getFullYear()} Swapify Admin. All rights reserved.
              </Typography>
            </Stack>
          </Box>
        </Box>
      </Box>
    </PageContainer>
  );
};

export default Login;
