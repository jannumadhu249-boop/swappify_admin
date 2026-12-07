import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Checkbox,
  Stack,
  Breadcrumbs,
  Link,
  Chip,
  Tooltip,
  Avatar,
} from '@mui/material';
import {
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon,
  Security as SecurityIcon,
  Edit as EditIcon,
  Visibility as VisibilityIcon,
  CheckCircleOutline as CheckCircleOutlineIcon,
} from '@mui/icons-material';
import axios from 'axios';

// components
import PageContainer from 'src/components/container/PageContainer';
import { URLS } from '../../Url';
import { hasPermission } from 'src/utils/permissions';

/**
 * Permissions Management Component
 * 
 * Manages permissions for a specific role in a matrix/grid format
 * - Displays modules in rows and actions (View, Add, Edit, Delete) in columns
 * - Checkboxes to toggle permissions
 * - Permissions saved as ModuleNameAction format (e.g., DepartmentAdd)
 */
const Permissions = () => {
  const navigate = useNavigate();
  const { id: roleId } = useParams(); // Extract 'id' from params and rename to roleId
  const location = useLocation();

  // Get role info from navigation state
  const roleName = location.state?.roleName || 'Unknown Role';
  const mode = location.state?.mode || 'view'; // 'view' or 'edit'

  // App modules based on sidebar
  const MODULES = [
    'Dashboard',
    'Roles',
    'Departments',
    'Staff',
    'Categories',
    'Sub-Categories',
    'Brands',
    'Products',
    'Specifications',
    'Speacifications Value',
    'Customers',
    'Sellers',
    'Testimonials',
    'FAQs',
    'Notifications',
    'Banners',
    'Settings',
    'Locations'
  ];

  const ACTIONS = ['View', 'Add', 'Edit', 'Delete'];

  // State
  const [permissions, setPermissions] = useState({});
  const [originalPermissions, setOriginalPermissions] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const canEditRoles = hasPermission('Roles', 'edit');
  const [isEditMode, setIsEditMode] = useState(mode === 'edit' && canEditRoles);

  /**
   * Get authentication token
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
   * Fetch role permissions on mount
   * FIX: Added roleId to dependency array
   */
  useEffect(() => {
    console.log('useEffect triggered, roleId:', roleId); // Debug log
    if (roleId) {
      fetchRolePermissions();
    } else {
      console.error('No roleId found in URL params');
      setError('Invalid role ID');
      setLoading(false);
    }
  }, [roleId]); // ✅ FIXED: Added roleId to dependency array

  /**
   * Fetches role by ID to get current permissions
   */
  const fetchRolePermissions = async () => {
    const token = getAuthToken();
    if (!token) return;

    setLoading(true);
    setError('');

    console.log('Fetching permissions for roleId:', roleId); // Debug log

    try {
      const response = await axios.post(
        URLS.GetRoleById,
        { id: roleId },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      console.log('API Response:', response.data); // Debug log

      if (response.data.success) {
        const roleData = response.data.role;
        const permissionsArray = roleData.rolesAndPermission || [];

        console.log('Permissions Array:', permissionsArray); // Debug log

        // Convert array of objects to permission matrix object
        const permissionsObj = {};
        MODULES.forEach(module => {
          permissionsObj[module] = {};
          const modulePerms = permissionsArray.find(p => p.module === module) || { view: false, add: false, edit: false, delete: false };
          
          ACTIONS.forEach(action => {
            permissionsObj[module][action] = modulePerms[action.toLowerCase()] || false;
          });
        });

        console.log('Permissions Object:', permissionsObj); // Debug log

        setPermissions(permissionsObj);
        setOriginalPermissions(JSON.parse(JSON.stringify(permissionsObj))); // Deep copy
      } else {
        setError(response.data.message || 'Failed to fetch permissions');
      }
    } catch (err) {
      console.error('Fetch permissions error:', err); // Debug log
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError('Failed to load permissions');
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handles checkbox toggle
   */
  const handlePermissionToggle = (module, action) => {
    if (!isEditMode) return; // Prevent changes in view mode

    setPermissions(prev => ({
      ...prev,
      [module]: {
        ...prev[module],
        [action]: !prev[module][action]
      }
    }));
  };

  /**
   * Toggle all permissions for a module (row)
   */
  const handleToggleAllModule = (module) => {
    if (!isEditMode) return;

    const allChecked = ACTIONS.every(action => permissions[module][action]);

    setPermissions(prev => ({
      ...prev,
      [module]: ACTIONS.reduce((acc, action) => {
        acc[action] = !allChecked;
        return acc;
      }, {})
    }));
  };

  /**
   * Toggle all permissions for an action (column)
   */
  const handleToggleAllAction = (action) => {
    if (!isEditMode) return;

    const allChecked = MODULES.every(module => permissions[module]?.[action]);

    setPermissions(prev => {
      const newPermissions = { ...prev };
      MODULES.forEach(module => {
        newPermissions[module] = {
          ...newPermissions[module],
          [action]: !allChecked
        };
      });
      return newPermissions;
    });
  };

  /**
   * Check if all permissions in a row are checked
   */
  const isAllModuleChecked = (module) => {
    return ACTIONS.every(action => permissions[module]?.[action]);
  };

  /**
   * Check if some permissions in a row are checked
   */
  const isSomeModuleChecked = (module) => {
    const checkedCount = ACTIONS.filter(action => permissions[module]?.[action]).length;
    return checkedCount > 0 && checkedCount < ACTIONS.length;
  };

  /**
   * Check if all permissions in a column are checked
   */
  const isAllActionChecked = (action) => {
    return MODULES.every(module => permissions[module]?.[action]);
  };

  /**
   * Check if some permissions in a column are checked
   */
  const isSomeActionChecked = (action) => {
    const checkedCount = MODULES.filter(module => permissions[module]?.[action]).length;
    return checkedCount > 0 && checkedCount < MODULES.length;
  };

  /**
   * Convert permissions object to array format for API
   */
  const convertPermissionsToArray = () => {
    const permissionsArray = [];

    Object.keys(permissions).forEach(module => {
      const modulePerms = {
        module: module,
        view: permissions[module]['View'] || false,
        add: permissions[module]['Add'] || false,
        edit: permissions[module]['Edit'] || false,
        delete: permissions[module]['Delete'] || false
      };
      permissionsArray.push(modulePerms);
    });

    return permissionsArray;
  };

  /**
   * Check if permissions have changed
   */
  const hasChanges = () => {
    return JSON.stringify(permissions) !== JSON.stringify(originalPermissions);
  };

  /**
   * Save permissions
   */
  const handleSavePermissions = async () => {
    if (!hasChanges()) {
      setError('No changes to save');
      setTimeout(() => setError(''), 3000);
      return;
    }

    const token = getAuthToken();
    if (!token) return;

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const permissionsArray = convertPermissionsToArray();

      console.log('Saving permissions:', permissionsArray); // Debug log

      const response = await axios.put(
        `${URLS.EditRole}/${roleId}`,
        {
          roleName: roleName,
          rolesAndPermission: permissionsArray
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
        setSuccess(response.data.message || 'Permissions updated successfully');
        setOriginalPermissions(JSON.parse(JSON.stringify(permissions)));
        setTimeout(() => {
          setSuccess('');
          navigate('/roles');
        }, 2000);
      } else {
        setError(response.data.message || 'Failed to update permissions');
      }
    } catch (err) {
      console.error('Save permissions error:', err);
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError('Failed to save permissions');
      }
    } finally {
      setSaving(false);
    }
  };

  /**
   * Cancel and go back
   */
  const handleCancel = () => {
    navigate('/roles');
  };

  /**
   * Switch to edit mode
   */
  const handleEnableEdit = () => {
    setIsEditMode(true);
  };

  // Loading state
  if (loading) {
    return (
      <PageContainer title="Permissions" description="Manage role permissions">
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          minHeight="60vh"
          sx={{ bgcolor: 'grey.50' }}
        >
          <CircularProgress size={60} />
        </Box>
      </PageContainer>
    );
  }

  return (
    <PageContainer title="Permissions" description="Manage role permissions">
      <Box sx={{ bgcolor: 'grey.50', minHeight: '100vh', py: 3 }}>
        {/* Breadcrumb */}
        <Box sx={{ mb: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
          <Breadcrumbs
            separator={<NavigateNextIcon fontSize="small" />}
            aria-label="breadcrumb"
          >
            <Link
              underline="hover"
              sx={{
                display: 'flex',
                alignItems: 'center',
                color: 'text.secondary',
                '&:hover': { color: 'primary.main' },
                cursor: 'pointer',
                transition: 'color 0.2s'
              }}
              onClick={() => navigate('/')}
            >
              <HomeIcon sx={{ mr: 0.5 }} fontSize="small" />
              Home
            </Link>
            <Link
              underline="hover"
              sx={{
                display: 'flex',
                alignItems: 'center',
                color: 'text.secondary',
                '&:hover': { color: 'primary.main' },
                cursor: 'pointer',
                transition: 'color 0.2s'
              }}
              onClick={() => navigate('/roles')}
            >
              Roles
            </Link>
            <Typography
              sx={{
                display: 'flex',
                alignItems: 'center',
                color: 'text.primary',
                fontWeight: 600
              }}
            >
              Permissions
            </Typography>
          </Breadcrumbs>

          <Button
            size="small"
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={handleCancel}
          >
            Back to Roles
          </Button>
        </Box>

        {/* Header Card */}
        <Card
          elevation={0}
          sx={{
            borderRadius: 2.5,
            border: '1px solid',
            borderColor: 'divider',
            mb: 2.5,
            bgcolor: 'background.paper',
          }}
        >
          <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar
                  sx={{
                    width: 48,
                    height: 48,
                    bgcolor: 'primary.light',
                    color: 'primary.main',
                    borderRadius: 2,
                  }}
                >
                  <SecurityIcon fontSize="medium" />
                </Avatar>
                <Box>
                  <Stack direction="row" alignItems="center" spacing={1.25} flexWrap="wrap">
                    <Typography variant="h4" fontWeight={700}>
                      {roleName}
                    </Typography>
                    <Chip
                      icon={isEditMode ? <EditIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                      label={isEditMode ? 'Edit Mode' : 'View Only'}
                      color={isEditMode ? 'primary' : 'default'}
                      size="small"
                      variant={isEditMode ? 'filled' : 'outlined'}
                      sx={{ fontWeight: 600 }}
                    />
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {isEditMode
                      ? 'Toggle individual actions, entire modules, or full action columns, then save your changes.'
                      : 'Viewing assigned permissions for this role. Enable edit mode to modify access.'}
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={1.5} alignItems="center">
                {!isEditMode ? (
                  canEditRoles && (
                    <Button
                      variant="contained"
                      startIcon={<EditIcon />}
                      onClick={handleEnableEdit}
                    >
                      Enable Edit
                    </Button>
                  )
                ) : (
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />}
                    onClick={handleSavePermissions}
                    disabled={saving || !hasChanges()}
                  >
                    {saving ? 'Saving...' : 'Save Permissions'}
                  </Button>
                )}
              </Stack>
            </Box>
          </CardContent>
        </Card>

        {/* Alert Messages */}
        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setSuccess('')}>
            {success}
          </Alert>
        )}

        {/* Info Alert for View Mode */}
        {!isEditMode && (
          <Alert severity="info" sx={{ mb: 2, borderRadius: 2 }}>
            You are viewing permissions in read-only mode. Click &quot;Enable Edit&quot; to make changes.
          </Alert>
        )}

        {/* Permissions Matrix Table */}
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            borderRadius: 2.5,
            border: '1px solid',
            borderColor: 'divider',
            mb: 2.5,
            overflowX: 'auto',
          }}
        >
          <Table sx={{ minWidth: 680 }} aria-label="permissions table">
            <TableHead>
              <TableRow
                sx={{
                  bgcolor: 'grey.100',
                  '& th': {
                    fontWeight: 700,
                    fontSize: '0.813rem',
                    letterSpacing: '0.3px',
                    py: 1.5,
                    color: 'text.primary',
                    borderBottom: '1px solid',
                    borderRight: '1px solid',
                    borderColor: 'divider',
                    '&:last-child': { borderRight: 0 },
                  }
                }}
              >
                <TableCell sx={{ minWidth: 220 }}>
                  Module
                </TableCell>
                {isEditMode && (
                  <TableCell align="center" width="110">
                    <Stack direction="column" alignItems="center" spacing={0.25}>
                      <Typography variant="subtitle2" fontWeight={700}>All</Typography>
                      <Typography variant="caption" color="text.secondary">Row</Typography>
                    </Stack>
                  </TableCell>
                )}
                {ACTIONS.map((action) => (
                  <TableCell key={action} align="center" width="120">
                    <Stack direction="column" alignItems="center" spacing={0.5}>
                      <Typography variant="subtitle2" fontWeight={700}>{action}</Typography>
                      {isEditMode && (
                        <Tooltip title={`Toggle all ${action}`} arrow>
                          <Checkbox
                            size="small"
                            checked={isAllActionChecked(action)}
                            indeterminate={isSomeActionChecked(action)}
                            onChange={() => handleToggleAllAction(action)}
                            sx={{ p: 0 }}
                          />
                        </Tooltip>
                      )}
                    </Stack>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {MODULES.map((module) => {
                const enabledCount = ACTIONS.filter((a) => permissions[module]?.[a]).length;
                return (
                  <TableRow
                    key={module}
                    sx={{
                      '&:nth-of-type(odd)': { bgcolor: 'grey.50' },
                      '&:hover': {
                        bgcolor: isEditMode ? 'action.hover' : 'grey.100',
                      },
                      '&:last-child td': { borderBottom: 0 }
                    }}
                  >
                    <TableCell
                      sx={{
                        borderRight: '1px solid',
                        borderColor: 'divider',
                        py: 1.25,
                      }}
                    >
                      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                        <Typography variant="body1" fontWeight={600}>
                          {module}
                        </Typography>
                        <Chip
                          size="small"
                          label={`${enabledCount}/${ACTIONS.length}`}
                          color={enabledCount === ACTIONS.length ? 'success' : enabledCount > 0 ? 'primary' : 'default'}
                          variant="outlined"
                          sx={{ height: 22, fontSize: '0.72rem', fontWeight: 600 }}
                        />
                      </Stack>
                    </TableCell>
                    {isEditMode && (
                      <TableCell
                        align="center"
                        sx={{
                          borderRight: '1px solid',
                          borderColor: 'divider',
                          py: 1,
                        }}
                      >
                        <Tooltip title={`Toggle all permissions for ${module}`} arrow>
                          <Checkbox
                            checked={isAllModuleChecked(module)}
                            indeterminate={isSomeModuleChecked(module)}
                            onChange={() => handleToggleAllModule(module)}
                            color="primary"
                          />
                        </Tooltip>
                      </TableCell>
                    )}
                    {ACTIONS.map((action) => (
                      <TableCell
                        key={`${module}-${action}`}
                        align="center"
                        sx={{
                          borderRight: '1px solid',
                          borderColor: 'divider',
                          '&:last-child': { borderRight: 0 },
                          py: 1,
                        }}
                      >
                        <Checkbox
                          checked={permissions[module]?.[action] || false}
                          onChange={() => handlePermissionToggle(module, action)}
                          disabled={!isEditMode}
                          color="success"
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Action Buttons */}
        {isEditMode && (
          <Card
            elevation={0}
            sx={{
              borderRadius: 2.5,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
            }}
          >
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <CheckCircleOutlineIcon
                    fontSize="small"
                    color={hasChanges() ? 'warning' : 'disabled'}
                  />
                  <Typography variant="body2" color="text.secondary">
                    {hasChanges() ? 'You have unsaved permission changes.' : 'No unsaved changes.'}
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={1.5}>
                  <Button
                    variant="outlined"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />}
                    onClick={handleSavePermissions}
                    disabled={saving || !hasChanges()}
                  >
                    {saving ? 'Saving...' : 'Save Permissions'}
                  </Button>
                </Stack>
              </Box>
            </CardContent>
          </Card>
        )}
      </Box>
    </PageContainer>
  );
};

export default Permissions;
