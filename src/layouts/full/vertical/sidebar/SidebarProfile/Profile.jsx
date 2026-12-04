import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Avatar, Typography, IconButton, Tooltip, useMediaQuery } from '@mui/material';
import { CustomizerContext } from 'src/context/CustomizerContext';
import { useContext } from 'react';
import { IconPower } from '@tabler/icons';
import { Link } from "react-router-dom";
import axios from 'axios';
import { URLS, imageUrl } from 'src/Url';

export const Profile = () => {
  const { isSidebarHover, isCollapse } = useContext(CustomizerContext);
  const navigate = useNavigate();

  const lgUp = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  const hideMenu = lgUp ? isCollapse == 'mini-sidebar' && !isSidebarHover : '';

  // Profile state
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    image: '',
    status: ''
  });

  /**
   * Get authentication token from localStorage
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
   * Fetch profile data on component mount and listen for profile updates
   */
  useEffect(() => {
    fetchProfile();
    const handleProfileUpdated = () => {
      fetchProfile();
    };
    window.addEventListener('profileUpdated', handleProfileUpdated);
    return () => {
      window.removeEventListener('profileUpdated', handleProfileUpdated);
    };
  }, []);

  /**
   * Fetches user profile data from API
   */
  const fetchProfile = async () => {
    const token = getAuthToken();
    if (!token) return;

    try {
      const response = await axios.post(
        URLS.GetProfile,
        {},
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          timeout: 10000
        }
      );

      if (response.data.success) {
        const profile = response.data.profile;
        setProfileData({
          name: profile.name,
          email: profile.email,
          image: profile.image,
          status: profile.status
        });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      }
      console.error('Profile fetch error:', err);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/auth/login', { replace: true });
  };

  return (
    <Box
      display={'flex'}
      alignItems="center"
      gap={2}
      sx={{ m: 3, p: 2, bgcolor: `${'secondary.light'}` }}
    >
      {!hideMenu ? (
        <>
          <Avatar
            alt={profileData.name || 'User'}
            src={getImageUrl(profileData.image)}
          />

          <Box>
            <Typography variant="h6" color="textPrimary">
              {profileData.name || 'Loading...'}
            </Typography>
            <Typography variant="caption" color="textSecondary">
              {profileData.status || 'User'}
            </Typography>
          </Box>
          <Box sx={{ ml: 'auto' }}>
            <Tooltip title="Logout" placement="top">
              <IconButton color="primary" onClick={handleLogout} aria-label="logout" size="small">
                <IconPower size="20" />
              </IconButton>
            </Tooltip>
          </Box>
        </>
      ) : (
        ''
      )}
    </Box>
  );
};
