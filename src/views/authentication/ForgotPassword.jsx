import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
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
  IconArrowLeft,
  IconArrowRight,
  IconShieldCheck,
  IconClock,
  IconRefresh,
  IconCircleCheck,
  IconMailCheck,
} from '@tabler/icons-react';

import axios from 'axios';

import logo from '../../assets/images/logos/swapify-logo.png';
import { URLS } from '../../Url';

// components
import PageContainer from 'src/components/container/PageContainer';
import CustomTextField from 'src/components/forms/theme-elements/CustomTextField';
import CustomFormLabel from 'src/components/forms/theme-elements/CustomFormLabel';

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
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;
const MIN_PASSWORD_LENGTH = 6;

const STEP_LABELS = ['Email', 'Verify', 'Password'];

const recoverySteps = [
  { title: 'Enter your admin email', text: 'Use the address linked to your staff account.' },
  { title: 'Enter the 6-digit OTP', text: 'A one-time code is emailed to you, no link needed.' },
  { title: 'Set a new password', text: 'Confirm the new password and sign back in.' },
];

const stepCopy = [
  {
    badge: 'Account Recovery',
    title: 'Forgot password?',
    subtitle: 'Enter the email linked to your admin account and we will send a 6-digit verification code.',
  },
  {
    badge: 'Verify Identity',
    title: 'Enter verification code',
    subtitle: 'Enter the 6-digit one-time code we emailed you to continue.',
  },
  {
    badge: 'New Credentials',
    title: 'Set a new password',
    subtitle: 'Choose a strong password you have not used before.',
  },
  {
    badge: 'All Set',
    title: 'Password updated',
    subtitle: 'Your password has been reset. Sign in again with your new credentials.',
  },
];

/* ─────────────────────── shared field styling ─────────────────────── */

const useFieldSx = (isDark, panelBorder, softSurface) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 2,
    bgcolor: softSurface,
    fontSize: '14px',
    transition: 'box-shadow 0.2s ease',
    '& fieldset': { borderColor: panelBorder },
    '&:hover fieldset': { borderColor: alpha('#6366F1', 0.45) },
    '&.Mui-focused': { boxShadow: `0 0 0 3px ${alpha('#6366F1', 0.14)}` },
    '&.Mui-focused fieldset': { borderColor: '#6366F1', borderWidth: '1.5px' },
    '&.Mui-error fieldset': { borderColor: alpha('#F43F5E', 0.6) },
  },
  '& .MuiFormHelperText-root': { fontSize: '11.5px', mt: 0.75 },
  '& .MuiInputAdornment-root .MuiIconButton-root': { color: isDark ? alpha('#FFFFFF', 0.45) : alpha('#0F172A', 0.4) },
});

/* ─────────────────────── gradient submit button ─────────────────────── */

const GradientButton = ({ loading, busyLabel, children, endIcon, ...props }) => (
  <Button
    color="primary"
    variant="contained"
    size="large"
    fullWidth
    disableElevation
    endIcon={!loading ? endIcon : null}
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
      '&.Mui-disabled': { color: '#FFFFFF', background: BRAND_GRADIENT, opacity: 0.7 },
    }}
    {...props}
  >
    {loading ? (
      <>
        <CircularProgress
          size={20}
          sx={{ position: 'absolute', left: '50%', marginLeft: '-10px', color: '#FFFFFF', '& .MuiCircularProgress-circle': { strokeWidth: 3 } }}
        />
        <span style={{ visibility: 'hidden' }}>{busyLabel || children}</span>
      </>
    ) : (
      children
    )}
  </Button>
);

/* ─────────────────────── password field with reveal ─────────────────────── */

const PasswordField = ({ id, label, value, onChange, error, helperText, disabled, placeholder, autoComplete, fieldSx, isDark }) => {
  const [visible, setVisible] = useState(false);

  return (
    <Box>
      <CustomFormLabel
        htmlFor={id}
        sx={{ mt: 0, mb: 0.75, fontSize: 12.5, fontWeight: 700, color: 'text.secondary', letterSpacing: '0.01em' }}
      >
        {label}
      </CustomFormLabel>
      <CustomTextField
        id={id}
        type={visible ? 'text' : 'password'}
        variant="outlined"
        fullWidth
        value={value}
        onChange={onChange}
        error={Boolean(error)}
        helperText={helperText}
        disabled={disabled}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required
        sx={fieldSx}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <IconLock size={18} stroke={1.8} color={isDark ? alpha('#FFFFFF', 0.45) : alpha('#0F172A', 0.4)} />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                edge="end"
                size="small"
                onClick={() => setVisible((prev) => !prev)}
                disabled={disabled}
                aria-label={visible ? 'Hide password' : 'Show password'}
                sx={{ '&:hover': { color: '#6366F1' } }}
              >
                {visible ? <IconEyeOff size={17} stroke={1.8} /> : <IconEye size={17} stroke={1.8} />}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />
    </Box>
  );
};

/* ─────────────────────── step rail ─────────────────────── */

const StepRail = ({ active, panelBorder }) => (
  <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2.25 }}>
    {STEP_LABELS.map((label, index) => {
      const isActive = index === active;
      const isDone = index < active;

      return (
        <React.Fragment key={label}>
          <Stack direction="row" alignItems="center" spacing={0.75} sx={{ flexShrink: 0 }}>
            <Box
              sx={{
                width: 21,
                height: 21,
                borderRadius: '50%',
                fontSize: 10.5,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: isActive ? '#FFFFFF' : isDone ? '#6366F1' : 'text.disabled',
                background: isActive ? BRAND_GRADIENT : isDone ? alpha('#6366F1', 0.12) : 'transparent',
                border: isActive ? 'none' : `1px solid ${isDone ? alpha('#6366F1', 0.32) : panelBorder}`,
              }}
            >
              {isDone ? <IconCheck size={11} stroke={3} /> : index + 1}
            </Box>
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: isActive ? 800 : 600,
                color: isActive ? 'text.primary' : 'text.disabled',
                display: { xs: 'none', sm: 'block' },
              }}
            >
              {label}
            </Typography>
          </Stack>
          {index < STEP_LABELS.length - 1 && (
            <Box sx={{ flex: 1, minWidth: 10, height: 1, bgcolor: isDone ? alpha('#6366F1', 0.35) : panelBorder }} />
          )}
        </React.Fragment>
      );
    })}
  </Stack>
);

/* ─────────────────────── OTP input group ─────────────────────── */

const OtpBoxes = ({ value, onChange, onKeyDown, onPaste, inputRefs, error, disabled, fieldSx }) => (
  <Stack direction="row" spacing={{ xs: 0.75, sm: 1.25 }} onPaste={onPaste} sx={{ width: '100%' }}>
    {value.map((digit, index) => (
      <CustomTextField
        // eslint-disable-next-line react/no-array-index-key
        key={index}
        inputRef={(el) => {
          inputRefs.current[index] = el;
        }}
        value={digit}
        onChange={(e) => onChange(index, e.target.value)}
        onKeyDown={(e) => onKeyDown(index, e)}
        onFocus={(e) => e.target.select()}
        error={Boolean(error)}
        disabled={disabled}
        variant="outlined"
        sx={{
          ...fieldSx,
          flex: 1,
          maxWidth: 54,
          '& .MuiOutlinedInput-root': {
            ...fieldSx['& .MuiOutlinedInput-root'],
            '& input': { textAlign: 'center', fontSize: 19, fontWeight: 700, padding: '10px 0' },
          },
        }}
        inputProps={{
          maxLength: 1,
          inputMode: 'numeric',
          autoComplete: 'one-time-code',
          'aria-label': `Verification code digit ${index + 1}`,
        }}
      />
    ))}
  </Stack>
);

/* ─────────────────────── password strength ─────────────────────── */

const scorePassword = (value) => {
  let score = 0;
  if (value.length >= MIN_PASSWORD_LENGTH) score += 1;
  if (value.length >= 10) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;
  return Math.min(score, 4);
};

const STRENGTH = [
  { label: 'Too short', color: '#F43F5E' },
  { label: 'Weak', color: '#F59E0B' },
  { label: 'Fair', color: '#F59E0B' },
  { label: 'Good', color: '#10B981' },
  { label: 'Strong', color: '#10B981' },
];

const PasswordStrength = ({ value, panelBorder }) => {
  if (!value) return null;

  const score = scorePassword(value);
  const { label, color } = STRENGTH[score];

  return (
    <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: -0.5 }}>
      <Stack direction="row" spacing={0.5} sx={{ flex: 1 }}>
        {[0, 1, 2, 3].map((segment) => (
          <Box
            key={segment}
            sx={{
              flex: 1,
              height: 4,
              borderRadius: 1,
              bgcolor: segment < score ? color : panelBorder,
              transition: 'background-color 0.25s ease',
            }}
          />
        ))}
      </Stack>
      <Typography sx={{ fontSize: '10.5px', fontWeight: 700, color, minWidth: 52, textAlign: 'right' }}>
        {label}
      </Typography>
    </Stack>
  );
};

const getApiErrorMessage = (err, fallback) => {
  if (err.response) {
    return err.response.data?.message || fallback;
  }
  if (err.request) {
    return 'Network error. Please check your connection and try again.';
  }
  return fallback;
};

const isApiSuccess = (data) => {
  if (!data) return false;
  if (typeof data.success === 'boolean') return data.success;
  if (typeof data.status === 'boolean') return data.status;
  return true;
};

const extractUserId = (data) =>
  data?.userId ||
  data?.data?.userId ||
  data?.user?._id ||
  data?.data?._id ||
  data?._id ||
  '';

/**
 * ForgotPassword Component — OTP based account recovery
 *
 * Step 1: enter admin email  → request a 6-digit one-time code (`URLS.ForgotPassword`)
 * Step 2: enter the OTP      → verify identity (`URLS.VerifyForgotPassword`)
 * Step 3: new + confirm      → reset the password (`URLS.ResetPassword`)
 */
const ForgotPassword = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const panelBorder = isDark ? alpha('#FFFFFF', 0.1) : alpha('#0F172A', 0.08);
  const softSurface = isDark ? alpha('#FFFFFF', 0.05) : '#F8FAFC';
  const fieldSx = useFieldSx(isDark, panelBorder, softSurface);

  const [step, setStep] = useState(0); // 0 email · 1 otp · 2 password · 3 done
  const [email, setEmail] = useState('');
  const [otpSentTo, setOtpSentTo] = useState('');
  const [userId, setUserId] = useState('');
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  const otpRefs = useRef([]);

  // Resend cooldown ticker
  useEffect(() => {
    if (resendIn <= 0) return undefined;
    const timer = setTimeout(() => setResendIn((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  // Focus the first OTP box as soon as step 2 opens
  useEffect(() => {
    if (step === 1) otpRefs.current[0]?.focus();
  }, [step]);

  // Redirect to login after password reset succeeds
  useEffect(() => {
    if (step !== 3) return undefined;
    const timer = setTimeout(() => {
      navigate('/auth/login', { replace: true });
    }, 1500);
    return () => clearTimeout(timer);
  }, [step, navigate]);

  const clearError = (key) => {
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
    if (formError) setFormError('');
    if (formSuccess) setFormSuccess('');
  };

  /* ───────────── step 1: request the OTP ───────────── */

  const requestOtp = async (address) => {
    const trimmedEmail = address.trim();
    setLoading(true);
    setFormError('');
    setFormSuccess('');

    try {
      const response = await axios.post(
        URLS.ForgotPassword,
        { email: trimmedEmail },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 10000,
        },
      );

      if (isApiSuccess(response.data)) {
        const resolvedUserId = extractUserId(response.data);
        if (resolvedUserId) setUserId(resolvedUserId);
        setStep(1);
        setOtpSentTo(trimmedEmail);
        setResendIn(RESEND_SECONDS);
      } else {
        setFormError(response.data?.message || 'We could not send the verification code. Please try again.');
      }
    } catch (err) {
      console.error('OTP request error:', err);
      setFormError(getApiErrorMessage(err, 'We could not send the verification code. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = (event) => {
    event.preventDefault();
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setErrors({ email: 'Email is required' });
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setErrors({ email: 'Please enter a valid email address' });
      return;
    }

    setErrors({});
    requestOtp(trimmedEmail);
  };

  const handleResendOtp = () => {
    if (resendIn > 0 || loading) return;
    setOtp(Array(OTP_LENGTH).fill(''));
    requestOtp(otpSentTo || email);
  };

  const handleChangeEmail = () => {
    setStep(0);
    setOtpSentTo('');
    setUserId('');
    setOtp(Array(OTP_LENGTH).fill(''));
    setErrors({});
    setFormError('');
    setResendIn(0);
  };

  /* ───────────── step 2: OTP entry ───────────── */

  const handleOtpChange = (index, value) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    clearError('otp');

    if (digit && index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      otpRefs.current[index - 1]?.focus();
    } else if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      event.preventDefault();
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (event) => {
    const digits = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!digits) return;

    event.preventDefault();
    const next = Array(OTP_LENGTH).fill('');
    digits.split('').forEach((digit, index) => {
      next[index] = digit;
    });
    setOtp(next);
    clearError('otp');
    otpRefs.current[Math.min(digits.length, OTP_LENGTH - 1)]?.focus();
  };

  const handleOtpSubmit = async (event) => {
    event.preventDefault();

    const code = otp.join('');
    if (code.length !== OTP_LENGTH) {
      setErrors({ otp: 'Enter the complete 6-digit code' });
      return;
    }

    setErrors({});
    setLoading(true);
    setFormError('');
    setFormSuccess('');

    try {
      const response = await axios.post(
        URLS.VerifyForgotPassword,
        {
          email: (otpSentTo || email).trim(),
          otp: code,
        },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 10000,
        },
      );

      if (isApiSuccess(response.data)) {
        const resolvedUserId = extractUserId(response.data);
        if (resolvedUserId) setUserId(resolvedUserId);
        setStep(2);
      } else {
        setFormError(response.data?.message || 'That code is invalid or expired. Request a new one.');
      }
    } catch (err) {
      console.error('OTP verification error:', err);
      setFormError(getApiErrorMessage(err, 'That code is invalid or expired. Request a new one.'));
    } finally {
      setLoading(false);
    }
  };

  /* ───────────── step 3: set the new password ───────────── */

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {};
    if (!newPassword) {
      nextErrors.newPassword = 'New password is required';
    } else if (newPassword.length < MIN_PASSWORD_LENGTH) {
      nextErrors.newPassword = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your new password';
    } else if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (!userId) {
      setFormError('Session expired. Please verify your email and OTP again.');
      return;
    }

    setErrors({});
    setLoading(true);
    setFormError('');
    setFormSuccess('');

    try {
      const response = await axios.post(
        URLS.ResetPassword,
        {
          userId,
          newpassword: newPassword,
          confirmpassword: confirmPassword,
        },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 10000,
        },
      );

      if (isApiSuccess(response.data)) {
        setFormSuccess(response.data?.message || 'Password reset successfully. Redirecting to sign in...');
        setStep(3);
      } else {
        setFormError(response.data?.message || 'We could not update your password. Please try again.');
      }
    } catch (err) {
      console.error('Password reset error:', err);
      setFormError(getApiErrorMessage(err, 'We could not update your password. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const copy = stepCopy[step];

  const backToLogin = (
    <Stack
      direction="row"
      alignItems="center"
      spacing={0.75}
      component={Link}
      to="/auth/login"
      sx={{
        alignSelf: 'flex-start',
        mb: 3,
        fontSize: '12.5px',
        fontWeight: 700,
        color: 'text.secondary',
        textDecoration: 'none',
        transition: 'color 0.2s ease, transform 0.2s ease',
        '&:hover': { color: '#6366F1', transform: 'translateX(-2px)' },
      }}
    >
      <IconArrowLeft size={15} stroke={2.2} />
      Back to sign in
    </Stack>
  );

  return (
    <PageContainer title="Forgot Password" description="Reset your admin password with a one-time code">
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
        {/* ─────────────── Brand / guidance panel ─────────────── */}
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

          {/* Headline + recovery steps */}
          <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 430 }}>
            <Typography sx={{ fontSize: 30, fontWeight: 800, lineHeight: 1.25, letterSpacing: '-0.02em', mb: 1.5 }}>
              Reset your access
              <br />
              the secure way.
            </Typography>
            <Typography sx={{ fontSize: 13.5, lineHeight: 1.7, color: alpha('#FFFFFF', 0.72), mb: 3.5 }}>
              A one-time code keeps your account safe, no email link required.
            </Typography>

            <Stack spacing={2.25}>
              {recoverySteps.map((item, index) => {
                const isActive = index === step;
                const isDone = index < step;

                return (
                  <Stack key={item.title} direction="row" spacing={1.75} alignItems="flex-start">
                    <Box
                      sx={{
                        width: 30,
                        height: 30,
                        borderRadius: '50%',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 12,
                        fontWeight: 800,
                        color: '#FFFFFF',
                        background: isActive
                          ? alpha('#FFFFFF', 0.28)
                          : isDone
                            ? alpha('#FFFFFF', 0.18)
                            : alpha('#FFFFFF', 0.1),
                        border: `1px solid ${alpha('#FFFFFF', isActive ? 0.5 : 0.2)}`,
                        transition: 'background 0.25s ease, border-color 0.25s ease',
                      }}
                    >
                      {isDone ? <IconCheck size={14} stroke={3} /> : index + 1}
                    </Box>
                    <Box>
                      <Typography
                        sx={{
                          fontSize: 13,
                          fontWeight: 700,
                          mb: 0.25,
                          color: alpha('#FFFFFF', isActive || isDone ? 0.95 : 0.7),
                        }}
                      >
                        {item.title}
                      </Typography>
                      <Typography sx={{ fontSize: 12, lineHeight: 1.6, color: alpha('#FFFFFF', 0.55) }}>
                        {item.text}
                      </Typography>
                    </Box>
                  </Stack>
                );
              })}
            </Stack>
          </Box>

          {/* Footer note */}
          <Stack direction="row" alignItems="center" spacing={1} sx={{ position: 'relative', zIndex: 1, color: alpha('#FFFFFF', 0.55) }}>
            <IconShieldCheck size={15} stroke={1.8} />
            <Typography sx={{ fontSize: 11.5, letterSpacing: '0.02em' }}>
              One-time codes expire quickly and can be used once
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
            <Box sx={{ display: { xs: 'flex', lg: 'none' }, justifyContent: 'center', mb: 3 }}>
              <LogoChip height={32} />
            </Box>

            {backToLogin}

            {/* Heading */}
            <Box sx={{ mb: 2.5 }}>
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
                {copy.badge}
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
                {copy.title}
              </Typography>
              <Typography sx={{ fontSize: 13.5, color: 'text.secondary', mt: 0.75, lineHeight: 1.6 }}>
                {copy.subtitle}
              </Typography>
            </Box>

            {/* Card */}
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
                //   background: BRAND_GRADIENT,
                },
              }}
            >
              <StepRail active={step} panelBorder={panelBorder} />

              {formSuccess && (
                <Alert
                  severity="success"
                  variant="outlined"
                  onClose={() => setFormSuccess('')}
                  sx={{
                    mb: 2,
                    borderRadius: 2,
                    fontSize: '12.5px',
                    borderColor: alpha('#10B981', 0.35),
                    bgcolor: alpha('#10B981', isDark ? 0.14 : 0.08),
                    color: isDark ? '#6EE7B7' : '#047857',
                    '& .MuiAlert-icon': { color: '#10B981' },
                    '& .MuiAlert-message': { py: 0.25 },
                  }}
                >
                  {formSuccess}
                </Alert>
              )}

              {formError && (
                <Alert
                  severity="error"
                  variant="outlined"
                  onClose={() => setFormError('')}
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
                  {formError}
                </Alert>
              )}

              {/* ───────── step 1: email ───────── */}
              {step === 0 && (
                <form onSubmit={handleEmailSubmit} noValidate>
                  <Stack spacing={2}>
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
                        value={email}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          clearError('email');
                        }}
                        error={Boolean(errors.email)}
                        helperText={errors.email}
                        disabled={loading}
                        autoComplete="email"
                        placeholder="you@company.com"
                        required
                        sx={fieldSx}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <IconMail size={18} stroke={1.8} color={isDark ? alpha('#FFFFFF', 0.45) : alpha('#0F172A', 0.4)} />
                            </InputAdornment>
                          ),
                        }}
                      />
                    </Box>

                    <Box sx={{ pt: 0.5 }}>
                      <GradientButton
                        type="submit"
                        loading={loading}
                        busyLabel="Sending code"
                        endIcon={<IconArrowRight size={17} stroke={2.2} />}
                      >
                        Send OTP
                      </GradientButton>
                    </Box>
                  </Stack>
                </form>
              )}

              {/* ───────── step 2: OTP ───────── */}
              {step === 1 && (
                <form onSubmit={handleOtpSubmit} noValidate>
                  <Stack spacing={2}>
                    <Stack direction="row" alignItems="center" spacing={1.25}>
                      <Box
                        sx={{
                          width: 34,
                          height: 34,
                          borderRadius: 1.5,
                          flexShrink: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: alpha('#6366F1', isDark ? 0.18 : 0.1),
                          border: `1px solid ${alpha('#6366F1', 0.24)}`,
                          color: '#6366F1',
                        }}
                      >
                        <IconMailCheck size={17} stroke={1.8} />
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontSize: 11, fontWeight: 600, color: 'text.secondary' }}>
                          Code sent to
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: 12.5,
                            fontWeight: 700,
                            color: 'text.primary',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {otpSentTo || email}
                        </Typography>
                      </Box>
                    </Stack>

                    <Box>
                      <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'text.secondary', mb: 1 }}>
                        6-digit code
                      </Typography>
                      <OtpBoxes
                        value={otp}
                        onChange={handleOtpChange}
                        onKeyDown={handleOtpKeyDown}
                        onPaste={handleOtpPaste}
                        inputRefs={otpRefs}
                        error={errors.otp}
                        disabled={loading}
                        fieldSx={fieldSx}
                      />
                      {errors.otp && (
                        <Typography sx={{ fontSize: '11.5px', color: 'error.main', mt: 0.75 }}>{errors.otp}</Typography>
                      )}
                    </Box>

                    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                      <Stack direction="row" alignItems="center" spacing={0.5} sx={{ color: 'text.disabled' }}>
                        <IconClock size={13} stroke={1.8} />
                        <Typography sx={{ fontSize: '11.5px' }}>
                          {resendIn > 0 ? `Resend available in ${resendIn}s` : 'Code not received?'}
                        </Typography>
                      </Stack>
                      <Typography
                        component="button"
                        type="button"
                        onClick={handleResendOtp}
                        disabled={resendIn > 0 || loading}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.5,
                          border: 'none',
                          background: 'none',
                          padding: 0,
                          font: 'inherit',
                          fontSize: '12.5px',
                          fontWeight: 700,
                          color: resendIn > 0 || loading ? 'text.disabled' : '#6366F1',
                          cursor: resendIn > 0 || loading ? 'not-allowed' : 'pointer',
                          '&:hover': { textDecoration: resendIn > 0 || loading ? 'none' : 'underline' },
                        }}
                      >
                        <IconRefresh size={13} stroke={2.2} />
                        Resend
                      </Typography>
                    </Stack>

                    <Stack spacing={1}>
                      <GradientButton
                        type="submit"
                        loading={loading}
                        busyLabel="Verifying"
                        endIcon={<IconShieldCheck size={17} stroke={2} />}
                      >
                        Verify Code
                      </GradientButton>
                      <Button
                        variant="text"
                        size="small"
                        fullWidth
                        onClick={handleChangeEmail}
                        disabled={loading}
                        sx={{
                          borderRadius: 2,
                          textTransform: 'none',
                          fontWeight: 600,
                          fontSize: '12.5px',
                          color: 'text.secondary',
                          '&:hover': { color: '#6366F1', bgcolor: alpha('#6366F1', 0.08) },
                        }}
                      >
                        Change email
                      </Button>
                    </Stack>
                  </Stack>
                </form>
              )}

              {/* ───────── step 3: new password + confirm ───────── */}
              {step === 2 && (
                <form onSubmit={handlePasswordSubmit} noValidate>
                  <Stack spacing={2}>
                    <PasswordField
                      id="newPassword"
                      label="New password"
                      value={newPassword}
                      onChange={(event) => {
                        setNewPassword(event.target.value);
                        clearError('newPassword');
                      }}
                      error={errors.newPassword}
                      helperText={errors.newPassword}
                      disabled={loading}
                      autoComplete="new-password"
                      placeholder="At least 6 characters"
                      fieldSx={fieldSx}
                      isDark={isDark}
                    />

                    {/* <PasswordStrength value={newPassword} panelBorder={panelBorder} /> */}

                    <PasswordField
                      id="confirmPassword"
                      label="Confirm password"
                      value={confirmPassword}
                      onChange={(event) => {
                        setConfirmPassword(event.target.value);
                        clearError('confirmPassword');
                      }}
                      error={
                        errors.confirmPassword ||
                        (confirmPassword && confirmPassword !== newPassword ? 'Passwords do not match' : '')
                      }
                      helperText={
                        errors.confirmPassword ||
                        (confirmPassword && confirmPassword !== newPassword ? 'Passwords do not match' : '')
                      }
                      disabled={loading}
                      autoComplete="new-password"
                      placeholder="Re-enter your new password"
                      fieldSx={fieldSx}
                      isDark={isDark}
                    />

                    <Box sx={{ pt: 0.5 }}>
                      <GradientButton
                        type="submit"
                        loading={loading}
                        busyLabel="Updating"
                        endIcon={<IconArrowRight size={17} stroke={2.2} />}
                      >
                        Reset Password
                      </GradientButton>
                    </Box>
                  </Stack>
                </form>
              )}

              {/* ───────── step 4: done ───────── */}
              {step === 3 && (
                <Stack spacing={2} alignItems="stretch">
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Box
                      sx={{
                        width: 42,
                        height: 42,
                        borderRadius: '50%',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: alpha('#10B981', isDark ? 0.18 : 0.1),
                        border: `1px solid ${alpha('#10B981', 0.3)}`,
                        color: '#10B981',
                      }}
                    >
                      <IconCircleCheck size={22} stroke={1.9} />
                    </Box>
                    <Box>
                      <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: 'text.primary' }}>
                        Password reset successfully
                      </Typography>
                      <Typography sx={{ fontSize: '11.5px', color: 'text.secondary' }}>
                        Your account is ready for a fresh sign in.
                      </Typography>
                    </Box>
                  </Stack>

                  <Button
                    component={Link}
                    to="/auth/login"
                    variant="contained"
                    size="large"
                    fullWidth
                    disableElevation
                    sx={{
                      height: 44,
                      borderRadius: 2,
                      fontWeight: 700,
                      fontSize: '13.5px',
                      textTransform: 'none',
                      color: '#FFFFFF',
                      background: BRAND_GRADIENT,
                      boxShadow: `0 10px 22px ${alpha('#6366F1', 0.32)}`,
                      '&:hover': { background: BRAND_GRADIENT, filter: 'brightness(1.05)' },
                    }}
                  >
                    Back to sign in
                  </Button>
                </Stack>
              )}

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
                  Never share your one-time code with anyone
                </Typography>
              </Stack>
            </Box>

            {/* Page footer */}
            <Stack direction="row" alignItems="center" justifyContent="center" sx={{ mt: 2.5 }}>
              <Typography sx={{ fontSize: '11.5px', color: 'text.disabled' }}>
                Need help? Contact your platform administrator.
              </Typography>
            </Stack>
          </Box>
        </Box>
      </Box>
    </PageContainer>
  );
};

export default ForgotPassword;
