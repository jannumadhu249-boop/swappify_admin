import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Avatar,
  Grid,
  TextField,
  Alert,
  CircularProgress,
  Stack,
  InputAdornment,
  IconButton,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  PhotoCamera,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Visibility,
  VisibilityOff,
  LockReset as LockResetIcon,
  PersonOutline,
  EmailOutlined,
  LocalPhoneOutlined,
  LockOutlined,
  VerifiedUserOutlined,
  CloudUploadOutlined,
  ImageOutlined,
} from '@mui/icons-material';
import axios from 'axios';

// components
import PageContainer from 'src/components/container/PageContainer';
import { URLS, imageUrl } from '../../Url';

/* ---------- Design tokens ---------- */

const cardShellSx = (isDark, from = '#6366F1', to = '#8B5CF6') => ({
  position: 'relative',
  overflow: 'hidden',
  p: 0,
  borderRadius: 5,
  border: `1px solid ${isDark ? alpha('#FFFFFF', 0.08) : alpha('#0F172A', 0.07)}`,
  bgcolor: 'background.paper',
  boxShadow: isDark ? '0 14px 38px rgba(0, 0, 0, 0.5)' : '0 14px 38px rgba(15, 23, 42, 0.08)',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    // background: `linear-gradient(90deg, ${from} 0%, ${to} 100%)`,
  },
  '&::after': {
    content: '""',
    position: 'absolute',
    top: -90,
    right: -70,
    width: 200,
    height: 200,
    borderRadius: '50%',
    background: `radial-gradient(circle, ${alpha(to, isDark ? 0.18 : 0.1)} 0%, transparent 70%)`,
    pointerEvents: 'none',
  },
});

const iconTileSx = (from, to) => ({
  width: 38,
  height: 38,
  flexShrink: 0,
  borderRadius: 2,
  display: 'grid',
  placeItems: 'center',
  color: '#fff',
  background: `linear-gradient(135deg, ${from} 0%, ${to} 100%)`,
  boxShadow: `0 8px 18px ${alpha(from, 0.32)}`,
});

const primaryButtonSx = {
  borderRadius: 2.5,
  textTransform: 'none',
  fontWeight: 700,
  fontSize: '12.5px',
  px: 2.5,
  height: 38,
  color: '#FFFFFF',
  background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
  boxShadow: `0 8px 18px ${alpha('#6366F1', 0.3)}`,
  '&:hover': { background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)' },
  '&.Mui-disabled': {
    color: '#FFFFFF',
    background: 'linear-gradient(135deg, #A5B4FC 0%, #C4B5FD 100%)',
  },
};

const warningButtonSx = {
  ...primaryButtonSx,
  background: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)',
  boxShadow: `0 8px 18px ${alpha('#F59E0B', 0.3)}`,
  '&:hover': { background: 'linear-gradient(135deg, #D97706 0%, #F59E0B 100%)' },
  '&.Mui-disabled': {
    color: '#FFFFFF',
    background: 'linear-gradient(135deg, #FCD34D 0%, #FDE68A 100%)',
  },
};

const ghostButtonSx = {
  borderRadius: 2.5,
  textTransform: 'none',
  fontWeight: 600,
  fontSize: '12.5px',
  px: 2.5,
  height: 38,
  borderColor: 'divider',
  color: 'text.secondary',
  '&:hover': {
    borderColor: alpha('#F43F5E', 0.35),
    color: '#F43F5E',
    bgcolor: alpha('#F43F5E', 0.06),
  },
};

const fieldInputSx = (isDark) => ({
  borderRadius: 2.5,
  bgcolor: isDark ? alpha('#FFFFFF', 0.04) : '#F8FAFC',
});

/* ---------- Presentational helpers ---------- */

// Read-only field row with a themed icon tile
const FieldTile = ({ icon: FieldIcon, label, value, from, to, isDark }) => (
  <Stack
    direction="row"
    spacing={1.5}
    alignItems="center"
    sx={{
      px: 1.75,
      py: 1.5,
      borderRadius: 2.5,
      border: `1px solid ${isDark ? alpha('#FFFFFF', 0.08) : alpha('#0F172A', 0.07)}`,
      background: `linear-gradient(135deg, ${alpha(from, isDark ? 0.16 : 0.09)} 0%, transparent 78%)`,
      transition: 'border-color 0.2s ease, transform 0.2s ease',
      '&:hover': { borderColor: alpha(from, 0.32), transform: 'translateY(-1px)' },
    }}
  >
    <Box
      sx={{
        width: 36,
        height: 36,
        flexShrink: 0,
        borderRadius: 2,
        display: 'grid',
        placeItems: 'center',
        color: '#fff',
        background: `linear-gradient(135deg, ${from} 0%, ${to} 100%)`,
        boxShadow: `0 6px 14px ${alpha(from, 0.3)}`,
      }}
    >
      <FieldIcon sx={{ fontSize: 18 }} />
    </Box>
    <Box minWidth={0}>
      <Typography
        sx={{
          fontSize: '10.5px',
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: 'text.secondary',
          lineHeight: 1.6,
        }}
      >
        {label}
      </Typography>
      <Typography variant="body1" fontWeight={600} noWrap title={value} sx={{ lineHeight: 1.35 }}>
        {value}
      </Typography>
    </Box>
  </Stack>
);

// Password input with leading icon and visibility toggle
const PasswordField = ({ name, label, value, show, onChange, onToggle, error, disabled, placeholder, icon: FieldIcon, from, isDark }) => (
  <TextField
    name={name}
    type={show ? 'text' : 'password'}
    value={value}
    onChange={onChange}
    fullWidth
    variant="outlined"
    label={label}
    InputLabelProps={{ shrink: true }}
    error={Boolean(error)}
    helperText={error}
    disabled={disabled}
    placeholder={placeholder}
    InputProps={{
      startAdornment: (
        <InputAdornment position="start">
          <FieldIcon sx={{ fontSize: 18, color: from }} />
        </InputAdornment>
      ),
      endAdornment: (
        <InputAdornment position="end">
          <IconButton aria-label="toggle password visibility" onClick={onToggle} edge="end" size="small">
            {show ? <VisibilityOff sx={{ fontSize: 19 }} /> : <Visibility sx={{ fontSize: 19 }} />}
          </IconButton>
        </InputAdornment>
      ),
      sx: fieldInputSx(isDark),
    }}
  />
);

/**
 * Profile Component
 * 
 * A comprehensive profile management component with:
 * - Profile data fetching with authentication
 * - Separate image and details update functionality
 * - Change password with validation and visibility toggle
 * - Image preview before upload with URL cleanup
 * - Form validation for all editable fields
 * - Loading states and error handling
 * - Responsive design with Material UI
 * - Phone number editing capability
 * - Proper memory management for image previews
 */
const ProfilePage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  // Server state - profile data from API
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    status: '',
    image: ''
  });

  // Local UI state for editing profile details
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: ''
  });

  // Change password state
  const [changePasswordMode, setChangePasswordMode] = useState(false);
  const [passwordData, setPasswordData] = useState({
    password: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    password: false,
    newPassword: false,
    confirmPassword: false
  });
  const [passwordErrors, setPasswordErrors] = useState({
    password: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Image upload state
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // UI states for async operations
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [validationErrors, setValidationErrors] = useState({
    name: '',
    email: '',
    phone: ''
  });

  /**
   * Get authentication token from localStorage
   * Redirects to login if token is missing
   * @returns {string|null} - Bearer token or null if not found
   */
  const getAuthToken = () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/auth/login', { replace: true });
      return null;
    }
    return token;
  };

  /**
   * Construct full image URL from relative path
   * @param {string} imagePath - Relative image path from API
   * @returns {string} - Full image URL or empty string
   */
  const getImageUrl = (imagePath) => {
    if (!imagePath) return '';
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
    return `${imageUrl}${cleanPath}`;
  };

  /**
   * Fetch profile data on component mount
   * Clean up image preview URLs on unmount to prevent memory leaks
   */
  useEffect(() => {
    fetchProfile();

    // Cleanup function to revoke object URLs
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, []);

  /**
   * Fetches user profile data from API
   * Implements proper error handling and token validation
   */
  const fetchProfile = async () => {
    const token = getAuthToken();
    if (!token) return;

    setLoading(true);
    setError('');

    try {
      const response = await axios.post(
        URLS.GetProfile,
        {}, // Empty body for POST request
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          timeout: 10000
        }
      );

      if (response.data.success) {
        const profile = response.data.profile;
        // Don't include _id in state as it's not needed for display
        setProfileData({
          name: profile.name,
          email: profile.email,
          phone: profile.phone,
          status: profile.status,
          image: profile.image
        });
        setFormData({
          name: profile.name,
          email: profile.email,
          phone: profile.phone
        });
      } else {
        setError(response.data.message || 'Failed to fetch profile data');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        // Token expired or invalid
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else if (err.response) {
        setError(err.response.data.message || 'Failed to load profile');
      } else if (err.request) {
        setError('Network error. Please check your connection.');
      } else {
        setError('An unexpected error occurred');
      }
      console.error('Profile fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handles input changes in edit mode
   * Clears field-specific validation errors and global messages
   * @param {React.ChangeEvent<HTMLInputElement>} event
   */
  const handleInputChange = (event) => {
    const { name, value } = event.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    // Clear messages
    setError('');
    setSuccess('');
  };

  /**
   * Handles password field changes
   * @param {React.ChangeEvent<HTMLInputElement>} event
   */
  const handlePasswordChange = (event) => {
    const { name, value } = event.target;
    
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear password error for this field
    if (passwordErrors[name]) {
      setPasswordErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    // Clear messages
    setError('');
    setSuccess('');
  };

  /**
   * Toggles password visibility
   * @param {string} field - Which password field to toggle
   */
  const handleTogglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  /**
   * Validates profile form data
   * Includes validation for name, email, and phone number
   * @returns {boolean} - Returns true if valid
   */
  const validateForm = () => {
    const errors = {};
    let isValid = true;

    // Name validation
    if (!formData.name.trim()) {
      errors.name = 'Name is required';
      isValid = false;
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
      isValid = false;
    } else if (formData.name.trim().length > 50) {
      errors.name = 'Name must not exceed 50 characters';
      isValid = false;
    }

    // Email validation
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
      isValid = false;
    }

    // Phone validation - allows digits, spaces, dashes, parentheses
    if (!formData.phone.trim()) {
      errors.phone = 'Phone number is required';
      isValid = false;
    } else if (!/^[0-9]{10}$/.test(formData.phone.replace(/[\s\-()]/g, ''))) {
      errors.phone = 'Please enter a valid 10-digit phone number';
      isValid = false;
    }

    setValidationErrors(errors);
    return isValid;
  };

  /**
   * Validates password change form
   * Includes current password, new password strength, and confirmation match
   * @returns {boolean} - Returns true if valid
   */
  const validatePasswordForm = () => {
    const errors = {};
    let isValid = true;

    // Current password validation
    if (!passwordData.password) {
      errors.password = 'Current password is required';
      isValid = false;
    }

    // New password validation
    if (!passwordData.newPassword) {
      errors.newPassword = 'New password is required';
      isValid = false;
    } else if (passwordData.newPassword.length < 6) {
      errors.newPassword = 'Password must be at least 6 characters';
      isValid = false;
    } else if (passwordData.newPassword === passwordData.password) {
      errors.newPassword = 'New password must be different from current password';
      isValid = false;
    }

    // Confirm password validation
    if (!passwordData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password';
      isValid = false;
    } else if (passwordData.confirmPassword !== passwordData.newPassword) {
      errors.confirmPassword = 'Passwords do not match';
      isValid = false;
    }

    setPasswordErrors(errors);
    return isValid;
  };

  /**
   * Handles profile details update
   * Separate from image upload for better UX and modularity
   */
  const handleUpdateProfile = async () => {
    setError('');
    setSuccess('');

    if (!validateForm()) {
      return;
    }

    const token = getAuthToken();
    if (!token) return;

    setUpdating(true);

    try {
      const response = await axios.put(
        URLS.UpdateProfileDetails,
        {
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.replace(/[\s\-()]/g, '') // Clean phone number
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      if (response.data.success) {
        setSuccess(response.data.message || 'Profile updated successfully');
        
        // Update local state with new data
        setProfileData(prev => ({
          ...prev,
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.replace(/[\s\-()]/g, '')
        }));

        // Exit edit mode after successful update
        setEditMode(false);
        window.dispatchEvent(new Event('profileUpdated'));

        // Clear success message after 5 seconds
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(response.data.message || 'Failed to update profile');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else if (err.response) {
        setError(err.response.data.message || 'Failed to update profile');
      } else if (err.request) {
        setError('Network error. Please try again.');
      } else {
        setError('An unexpected error occurred');
      }
      console.error('Profile update error:', err);
    } finally {
      setUpdating(false);
    }
  };

  /**
   * Handles password change
   * Implements validation and secure password update
   */
  const handleChangePassword = async () => {
    setError('');
    setSuccess('');

    if (!validatePasswordForm()) {
      return;
    }

    const token = getAuthToken();
    if (!token) return;

    setChangingPassword(true);

    try {
      const response = await axios.put(
        URLS.ChangePassword,
        {
          password: passwordData.password,
          newPassword: passwordData.newPassword,
          confirmPassword: passwordData.confirmPassword
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      if (response.data.success) {
        setSuccess(response.data.message || 'Password updated successfully');
        
        // Reset password form
        setPasswordData({
          password: '',
          newPassword: '',
          confirmPassword: ''
        });
        setPasswordErrors({
          password: '',
          newPassword: '',
          confirmPassword: ''
        });

        // Exit change password mode
        setChangePasswordMode(false);

        // Clear success message after 5 seconds
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(response.data.message || 'Failed to change password');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else if (err.response) {
        setError(err.response.data.message || 'Failed to change password');
      } else if (err.request) {
        setError('Network error. Please try again.');
      } else {
        setError('An unexpected error occurred');
      }
      console.error('Change password error:', err);
    } finally {
      setChangingPassword(false);
    }
  };

  /**
   * Handles image file selection
   * Creates preview URL for immediate feedback with proper memory management
   * @param {React.ChangeEvent<HTMLInputElement>} event
   */
  const handleImageSelect = (event) => {
    const file = event.target.files?.[0];
    
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Please select a valid image file (JPEG, PNG, GIF, or WebP)');
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (file.size > maxSize) {
      setError('Image size must be less than 5MB');
      return;
    }

    // Revoke previous preview URL to prevent memory leaks
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }

    setSelectedImage(file);
    
    // Create preview URL
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    
    setError('');
    setSuccess('');
  };

  /**
   * Handles profile image upload
   * Uses FormData for multipart/form-data request
   * Note: Don't manually set Content-Type header with FormData
   */
  const handleImageUpload = async () => {
    if (!selectedImage) {
      setError('Please select an image first');
      return;
    }

    const token = getAuthToken();
    if (!token) return;

    setUploadingImage(true);
    setError('');
    setSuccess('');

    try {
      // Create FormData object for file upload
      const formData = new FormData();
      formData.append('image', selectedImage);

      const response = await axios.put(
        URLS.UpdateProfileImage,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            // Don't set Content-Type - axios will set it automatically with boundary
          },
          timeout: 15000 // Longer timeout for file upload
        }
      );

      if (response.data.success) {
        setSuccess(response.data.message || 'Profile picture updated successfully');
        
        // Refresh profile data to get new image URL
        await fetchProfile();
        window.dispatchEvent(new Event('profileUpdated'));
        
        // Clean up: Revoke object URL and clear selection
        if (imagePreview && imagePreview.startsWith('blob:')) {
          URL.revokeObjectURL(imagePreview);
        }
        setSelectedImage(null);
        setImagePreview(null);

        // Clear success message after 5 seconds
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(response.data.message || 'Failed to update profile picture');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else if (err.response) {
        setError(err.response.data.message || 'Failed to upload image');
      } else if (err.request) {
        setError('Network error. Please try again.');
      } else {
        setError('An unexpected error occurred');
      }
      console.error('Image upload error:', err);
    } finally {
      setUploadingImage(false);
    }
  };

  /**
   * Cancels image selection and clears preview
   * Properly cleans up object URL to prevent memory leaks
   */
  const handleCancelImageUpload = () => {
    // Revoke object URL before clearing
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    
    setSelectedImage(null);
    setImagePreview(null);
    setError('');
    setSuccess('');
  };

  /**
   * Cancels edit mode and resets form to original values
   * Clears all validation errors and messages
   */
  const handleCancelEdit = () => {
    setFormData({
      name: profileData.name,
      email: profileData.email,
      phone: profileData.phone
    });
    setValidationErrors({ name: '', email: '', phone: '' });
    setEditMode(false);
    setError('');
    setSuccess('');
  };

  /**
   * Cancels change password mode and resets password form
   */
  const handleCancelPasswordChange = () => {
    setPasswordData({
      password: '',
      newPassword: '',
      confirmPassword: ''
    });
    setPasswordErrors({
      password: '',
      newPassword: '',
      confirmPassword: ''
    });
    setShowPasswords({
      password: false,
      newPassword: false,
      confirmPassword: false
    });
    setChangePasswordMode(false);
    setError('');
    setSuccess('');
  };

  // Loading state
  if (loading) {
    return (
      <PageContainer title="Profile" description="User profile page">
        <Box
          display="flex"
          flexDirection="column"
          justifyContent="center"
          alignItems="center"
          minHeight="60vh"
          gap={2}
        >
          <Box sx={{ position: 'relative', display: 'grid', placeItems: 'center' }}>
            <CircularProgress size={66} thickness={3.5} sx={{ color: '#6366F1' }} />
            <PersonOutline sx={{ position: 'absolute', fontSize: 26, color: '#8B5CF6' }} />
          </Box>
          <Typography variant="body2" color="text.secondary" fontWeight={600}>
            Loading your profile...
          </Typography>
        </Box>
      </PageContainer>
    );
  }

  // Derived presentation values for the identity card
  const isActiveAccount = profileData.status === 'active';
  const statusColor = isActiveAccount ? '#10B981' : '#F43F5E';

  return (
    <PageContainer title="Profile" description="User profile page">
      <Grid container spacing={3}>
        {/* Left Column - Profile Image */}
        <Grid item xs={12} md={4}>
          <Card elevation={0} sx={cardShellSx(isDark)}>
            {/* Gradient cover banner */}
            <Box
              sx={{
                height: 118,
                position: 'relative',
                background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 52%, #06B6D4 100%)',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  inset: 0,
                  background: 'radial-gradient(circle at 18% 20%, rgba(255,255,255,0.3) 0%, transparent 48%)',
                },
              }}
            />

            <CardContent sx={{ p: 0, position: 'relative', zIndex: 1 }}>
              {/* Avatar + identity */}
              <Box sx={{ px: 3, pb: 3, textAlign: 'center', mt: '-62px' }}>
                <Box
                  sx={{
                    display: 'inline-block',
                    p: '4px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
                    boxShadow: `0 16px 32px ${alpha('#6366F1', 0.35)}`,
                  }}
                >
                  <Avatar
                    src={imagePreview || getImageUrl(profileData.image)}
                    alt={profileData.name}
                    sx={{
                      width: 128,
                      height: 128,
                      border: '4px solid',
                      borderColor: 'background.paper',
                      bgcolor: alpha('#6366F1', 0.14),
                      color: '#6366F1',
                      fontSize: 42,
                      fontWeight: 700,
                    }}
                  >
                    {(profileData.name || '?').slice(0, 1).toUpperCase()}
                  </Avatar>
                </Box>

                <Typography variant="h5" fontWeight={700} mt={1.75} sx={{ letterSpacing: '-0.01em' }}>
                  {profileData.name || 'N/A'}
                </Typography>

                {/* Profile Status Badge */}
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.75,
                    mt: 1,
                    px: 1.5,
                    py: 0.5,
                    borderRadius: 5,
                    bgcolor: alpha(statusColor, 0.12),
                    border: `1px solid ${alpha(statusColor, 0.22)}`,
                  }}
                >
                  <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: statusColor }} />
                  <Typography
                    sx={{
                      fontSize: '10.5px',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: statusColor,
                    }}
                  >
                    {profileData.status || 'N/A'}
                  </Typography>
                </Box>
              </Box>

              {/* Image Upload Section */}
              <Box sx={{ px: 3, pb: 3 }}>
                <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
                  <PhotoCamera sx={{ fontSize: 16, color: '#6366F1' }} />
                  <Typography variant="subtitle2" fontWeight={700}>
                    Update Profile Picture
                  </Typography>
                </Stack>

                <Box
                  sx={{
                    border: '1.5px dashed',
                    borderColor: alpha('#6366F1', 0.32),
                    borderRadius: 3,
                    px: 2,
                    py: 2.5,
                    textAlign: 'center',
                    bgcolor: alpha('#6366F1', isDark ? 0.1 : 0.04),
                  }}
                >
                  <CloudUploadOutlined sx={{ fontSize: 30, color: alpha('#6366F1', 0.9) }} />
                  <Typography variant="caption" color="text.secondary" display="block" mt={0.5} mb={1.75}>
                    JPEG, PNG, GIF or WebP — up to 5MB
                  </Typography>

                  {/* File Input Button */}
                  <Button
                    variant="outlined"
                    component="label"
                    startIcon={<PhotoCamera />}
                    fullWidth
                    disabled={uploadingImage}
                    sx={{
                      borderRadius: 2.5,
                      textTransform: 'none',
                      fontWeight: 700,
                      fontSize: '12.5px',
                      height: 40,
                      borderColor: alpha('#6366F1', 0.35),
                      color: '#6366F1',
                      '&:hover': { borderColor: '#6366F1', bgcolor: alpha('#6366F1', 0.06) },
                    }}
                  >
                    Choose Image
                    <input
                      type="file"
                      hidden
                      accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                      onChange={handleImageSelect}
                    />
                  </Button>
                </Box>

                {/* Upload/Cancel Buttons - Only show when image selected */}
                {selectedImage && (
                  <Stack spacing={1.5} mt={2}>
                    <Stack direction="row" spacing={1}>
                      <Button
                        variant="contained"
                        disableElevation
                        onClick={handleImageUpload}
                        disabled={uploadingImage}
                        fullWidth
                        startIcon={
                          uploadingImage ? (
                            <CircularProgress size={16} sx={{ color: '#FFFFFF' }} />
                          ) : (
                            <SaveIcon />
                          )
                        }
                        sx={primaryButtonSx}
                      >
                        {uploadingImage ? 'Uploading...' : 'Upload'}
                      </Button>
                      <Button
                        variant="outlined"
                        onClick={handleCancelImageUpload}
                        disabled={uploadingImage}
                        fullWidth
                        startIcon={<CancelIcon />}
                        sx={ghostButtonSx}
                      >
                        Cancel
                      </Button>
                    </Stack>

                    <Stack direction="row" alignItems="center" justifyContent="center" spacing={0.75}>
                      <ImageOutlined sx={{ fontSize: 15, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary" noWrap title={selectedImage.name}>
                        {selectedImage.name} ({(selectedImage.size / 1024).toFixed(2)} KB)
                      </Typography>
                    </Stack>
                  </Stack>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Column - Profile Details */}
        <Grid item xs={12} md={8}>
          <Stack spacing={3}>
            {/* Profile Details Card */}
            <Card elevation={0} sx={cardShellSx(isDark)}>
              <CardContent sx={{ p: 0, position: 'relative', zIndex: 1 }}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  spacing={2}
                  sx={{ px: { xs: 2.5, sm: 3 }, pt: { xs: 2.5, sm: 3 }, pb: 2, flexWrap: 'wrap', rowGap: 1.5 }}
                >
                  <Stack direction="row" alignItems="center" spacing={1.5}>
                    <Box sx={iconTileSx('#6366F1', '#8B5CF6')}>
                      <PersonOutline sx={{ fontSize: 19 }} />
                    </Box>
                    <Typography variant="h5" fontWeight={700} sx={{ letterSpacing: '-0.01em' }}>
                      Profile Details
                    </Typography>
                  </Stack>
                  
                  {!editMode && (
                    <Button
                      variant="contained"
                      disableElevation
                      startIcon={<EditIcon sx={{ fontSize: 17 }} />}
                      onClick={() => setEditMode(true)}
                      sx={{ ...primaryButtonSx, height: 36, px: 2, fontSize: '12px' }}
                    >
                      Edit Profile
                    </Button>
                  )}
                </Stack>

                {/* Alert Messages */}
                <Box sx={{ px: { xs: 2.5, sm: 3 } }}>
                  {error && (
                    <Alert
                      severity="error"
                      variant="outlined"
                      sx={{
                        mb: 2,
                        borderRadius: 2.5,
                        borderColor: alpha('#F43F5E', 0.3),
                        bgcolor: alpha('#F43F5E', isDark ? 0.12 : 0.06),
                        '& .MuiAlert-icon': { color: '#F43F5E' },
                      }}
                      onClose={() => setError('')}
                    >
                      {error}
                    </Alert>
                  )}

                  {success && (
                    <Alert
                      severity="success"
                      variant="outlined"
                      sx={{
                        mb: 2,
                        borderRadius: 2.5,
                        borderColor: alpha('#10B981', 0.3),
                        bgcolor: alpha('#10B981', isDark ? 0.12 : 0.06),
                        '& .MuiAlert-icon': { color: '#10B981' },
                      }}
                      onClose={() => setSuccess('')}
                    >
                      {success}
                    </Alert>
                  )}
                </Box>

                {/* Profile Information */}
                <Grid container spacing={2.5} sx={{ px: { xs: 2.5, sm: 3 }, pb: 3 }}>
                  {/* Name Field */}
                  <Grid item xs={12} sm={6}>
                    {editMode ? (
                      <TextField
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        fullWidth
                        variant="outlined"
                        label="Name"
                        InputLabelProps={{ shrink: true }}
                        error={Boolean(validationErrors.name)}
                        helperText={validationErrors.name}
                        disabled={updating}
                        placeholder="Enter your name"
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <PersonOutline sx={{ fontSize: 18, color: '#6366F1' }} />
                            </InputAdornment>
                          ),
                          sx: fieldInputSx(isDark),
                        }}
                      />
                    ) : (
                      <FieldTile
                        icon={PersonOutline}
                        label="Name"
                        value={profileData.name || 'N/A'}
                        from="#6366F1"
                        to="#8B5CF6"
                        isDark={isDark}
                      />
                    )}
                  </Grid>

                  {/* Email Field */}
                  <Grid item xs={12} sm={6}>
                    {editMode ? (
                      <TextField
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        fullWidth
                        variant="outlined"
                        label="Email"
                        InputLabelProps={{ shrink: true }}
                        error={Boolean(validationErrors.email)}
                        helperText={validationErrors.email}
                        disabled={updating}
                        placeholder="Enter your email"
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <EmailOutlined sx={{ fontSize: 18, color: '#06B6D4' }} />
                            </InputAdornment>
                          ),
                          sx: fieldInputSx(isDark),
                        }}
                      />
                    ) : (
                      <FieldTile
                        icon={EmailOutlined}
                        label="Email"
                        value={profileData.email || 'N/A'}
                        from="#06B6D4"
                        to="#38BDF8"
                        isDark={isDark}
                      />
                    )}
                  </Grid>

                  {/* Phone Field - Now Editable */}
                  <Grid item xs={12} sm={6}>
                    {editMode ? (
                      <TextField
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleInputChange}
                        fullWidth
                        variant="outlined"
                        label="Phone"
                        InputLabelProps={{ shrink: true }}
                        error={Boolean(validationErrors.phone)}
                        helperText={validationErrors.phone}
                        disabled={updating}
                        placeholder="Enter your phone number"
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <LocalPhoneOutlined sx={{ fontSize: 18, color: '#10B981' }} />
                            </InputAdornment>
                          ),
                          sx: fieldInputSx(isDark),
                        }}
                      />
                    ) : (
                      <FieldTile
                        icon={LocalPhoneOutlined}
                        label="Phone"
                        value={profileData.phone || 'N/A'}
                        from="#10B981"
                        to="#2DD4BF"
                        isDark={isDark}
                      />
                    )}
                  </Grid>
                </Grid>

                {/* Action Buttons - Only show in edit mode */}
                {editMode && (
                  <Stack
                    direction="row"
                    spacing={1.5}
                    justifyContent="flex-end"
                    sx={{ px: { xs: 2.5, sm: 3 }, pb: { xs: 2.5, sm: 3 } }}
                  >
                    <Button
                      variant="outlined"
                      startIcon={<CancelIcon />}
                      onClick={handleCancelEdit}
                      disabled={updating}
                      sx={ghostButtonSx}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="contained"
                      disableElevation
                      startIcon={
                        updating ? <CircularProgress size={16} sx={{ color: '#FFFFFF' }} /> : <SaveIcon />
                      }
                      onClick={handleUpdateProfile}
                      disabled={updating}
                      sx={primaryButtonSx}
                    >
                      {updating ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </Stack>
                )}
              </CardContent>
            </Card>

            {/* Change Password Card */}
            <Card elevation={0} sx={cardShellSx(isDark, '#F59E0B', '#FBBF24')}>
              <CardContent sx={{ p: 0, position: 'relative', zIndex: 1 }}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  spacing={2}
                  sx={{ px: { xs: 2.5, sm: 3 }, pt: { xs: 2.5, sm: 3 }, pb: 2, flexWrap: 'wrap', rowGap: 1.5 }}
                >
                  <Stack direction="row" alignItems="center" spacing={1.5}>
                    <Box sx={iconTileSx('#F59E0B', '#FBBF24')}>
                      <LockOutlined sx={{ fontSize: 19 }} />
                    </Box>
                    <Typography variant="h5" fontWeight={700} sx={{ letterSpacing: '-0.01em' }}>
                      Change Password
                    </Typography>
                  </Stack>
                  
                  {!changePasswordMode && (
                    <Button
                      variant="contained"
                      disableElevation
                      startIcon={<LockResetIcon sx={{ fontSize: 17 }} />}
                      onClick={() => setChangePasswordMode(true)}
                      sx={{ ...warningButtonSx, height: 36, px: 2, fontSize: '12px' }}
                    >
                      Change Password
                    </Button>
                  )}
                </Stack>

                {changePasswordMode ? (
                  <Grid container spacing={2.5} sx={{ px: { xs: 2.5, sm: 3 }, pb: 3 }}>
                    {/* Current Password */}
                    <Grid item xs={12}>
                      <PasswordField
                        name="password"
                        label="Current Password"
                        value={passwordData.password}
                        show={showPasswords.password}
                        onChange={handlePasswordChange}
                        onToggle={() => handleTogglePasswordVisibility('password')}
                        error={passwordErrors.password}
                        disabled={changingPassword}
                        placeholder="Enter current password"
                        icon={LockOutlined}
                        from="#F59E0B"
                        isDark={isDark}
                      />
                    </Grid>

                    {/* New Password */}
                    <Grid item xs={12} sm={6}>
                      <PasswordField
                        name="newPassword"
                        label="New Password"
                        value={passwordData.newPassword}
                        show={showPasswords.newPassword}
                        onChange={handlePasswordChange}
                        onToggle={() => handleTogglePasswordVisibility('newPassword')}
                        error={passwordErrors.newPassword}
                        disabled={changingPassword}
                        placeholder="Enter new password"
                        icon={LockResetIcon}
                        from="#6366F1"
                        isDark={isDark}
                      />
                    </Grid>

                    {/* Confirm Password */}
                    <Grid item xs={12} sm={6}>
                      <PasswordField
                        name="confirmPassword"
                        label="Confirm New Password"
                        value={passwordData.confirmPassword}
                        show={showPasswords.confirmPassword}
                        onChange={handlePasswordChange}
                        onToggle={() => handleTogglePasswordVisibility('confirmPassword')}
                        error={passwordErrors.confirmPassword}
                        disabled={changingPassword}
                        placeholder="Confirm new password"
                        icon={VerifiedUserOutlined}
                        from="#10B981"
                        isDark={isDark}
                      />
                    </Grid>

                    {/* Action Buttons */}
                    <Grid item xs={12}>
                      <Stack direction="row" spacing={1.5} justifyContent="flex-end" sx={{ pt: 0.5 }}>
                        <Button
                          variant="outlined"
                          startIcon={<CancelIcon />}
                          onClick={handleCancelPasswordChange}
                          disabled={changingPassword}
                          sx={ghostButtonSx}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="contained"
                          disableElevation
                          startIcon={
                            changingPassword ? (
                              <CircularProgress size={16} sx={{ color: '#FFFFFF' }} />
                            ) : (
                              <LockResetIcon />
                            )
                          }
                          onClick={handleChangePassword}
                          disabled={changingPassword}
                          sx={warningButtonSx}
                        >
                          {changingPassword ? 'Changing...' : 'Change Password'}
                        </Button>
                      </Stack>
                    </Grid>
                  </Grid>
                ) : (
                  <Box
                    sx={{
                      mx: { xs: 2.5, sm: 3 },
                      mb: 3,
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 1.5,
                      p: 2.5,
                      borderRadius: 3,
                      border: `1px dashed ${alpha('#F59E0B', 0.35)}`,
                      bgcolor: alpha('#F59E0B', isDark ? 0.1 : 0.05),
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
                        background: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)',
                        boxShadow: `0 6px 14px ${alpha('#F59E0B', 0.32)}`,
                      }}
                    >
                      <VerifiedUserOutlined sx={{ fontSize: 18 }} />
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ pt: 0.25 }}>
                      Click "Change Password" to update your password securely.
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default ProfilePage;
