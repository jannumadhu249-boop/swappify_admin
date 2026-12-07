import React from 'react';
import { Navigate } from 'react-router-dom';
import { Box, Button, Card, CardContent, Typography } from '@mui/material';
import { LockOutlined as LockOutlinedIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { canViewModule, getFirstAllowedRoute } from '../../utils/permissions';

/**
 * Route guard that enforces authentication and `rolesAndPermission` module `view` access.
 */
const PermissionGuard = ({ module, redirectToAllowed = false, children }) => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/auth/login" replace />;
  }

  if (module && !canViewModule(module)) {
    const fallbackRoute = getFirstAllowedRoute();
    if (redirectToAllowed && fallbackRoute && fallbackRoute !== window.location.pathname) {
      return <Navigate to={fallbackRoute} replace />;
    }

    return (
      <Box
        sx={{
          minHeight: '65vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 3,
        }}
      >
        <Card
          elevation={0}
          sx={{
            maxWidth: 460,
            width: '100%',
            borderRadius: 2.5,
            border: '1px solid',
            borderColor: 'divider',
            textAlign: 'center',
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <LockOutlinedIcon color="error" sx={{ fontSize: 48, mb: 1.5 }} />
            <Typography variant="h4" fontWeight={700} gutterBottom>
              Access Denied
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              You do not have permission to view the <strong>{module}</strong> module. Contact your administrator if you need access.
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate(fallbackRoute || '/profile', { replace: true })}
            >
              Go to Allowed Page
            </Button>
          </CardContent>
        </Card>
      </Box>
    );
  }

  return children;
};

export default PermissionGuard;
