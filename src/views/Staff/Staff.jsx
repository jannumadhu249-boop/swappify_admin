import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Stack,
  Tooltip,
  InputAdornment,
  TablePagination,
  TableFooter,
  Breadcrumbs,
  Link,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Avatar,
  Grid,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Close as CloseIcon,
  Search as SearchIcon,
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  FirstPage as FirstPageIcon,
  KeyboardArrowLeft,
  KeyboardArrowRight,
  LastPage as LastPageIcon,
  Visibility as VisibilityIcon,
  CloudUpload as CloudUploadIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { IconEye, IconPencil, IconTrash } from '@tabler/icons-react';
import { useTheme } from '@mui/material/styles';
import axios from 'axios';
import StyledIconButton from 'src/components/shared/StyledIconButton';

// components
import PageContainer from 'src/components/container/PageContainer';
import { URLS, getMediaUrl } from '../../Url';
import { hasPermission } from 'src/utils/permissions';

/**
 * Custom Pagination Actions Component
 */
function TablePaginationActions(props) {
  const theme = useTheme();
  const { count, page, rowsPerPage, onPageChange } = props;

  const handleFirstPageButtonClick = (event) => {
    onPageChange(event, 0);
  };

  const handleBackButtonClick = (event) => {
    onPageChange(event, page - 1);
  };

  const handleNextButtonClick = (event) => {
    onPageChange(event, page + 1);
  };

  const handleLastPageButtonClick = (event) => {
    onPageChange(event, Math.max(0, Math.ceil(count / rowsPerPage) - 1));
  };

  return (
    <Box sx={{ flexShrink: 0, ml: 2.5 }}>
      <IconButton
        onClick={handleFirstPageButtonClick}
        disabled={page === 0}
        aria-label="first page"
      >
        {theme.direction === 'rtl' ? <LastPageIcon /> : <FirstPageIcon />}
      </IconButton>
      <IconButton
        onClick={handleBackButtonClick}
        disabled={page === 0}
        aria-label="previous page"
      >
        {theme.direction === 'rtl' ? <KeyboardArrowRight /> : <KeyboardArrowLeft />}
      </IconButton>
      <IconButton
        onClick={handleNextButtonClick}
        disabled={page >= Math.ceil(count / rowsPerPage) - 1}
        aria-label="next page"
      >
        {theme.direction === 'rtl' ? <KeyboardArrowLeft /> : <KeyboardArrowRight />}
      </IconButton>
      <IconButton
        onClick={handleLastPageButtonClick}
        disabled={page >= Math.ceil(count / rowsPerPage) - 1}
        aria-label="last page"
      >
        {theme.direction === 'rtl' ? <FirstPageIcon /> : <LastPageIcon />}
      </IconButton>
    </Box>
  );
}

/**
 * Staff Management Component
 * 
 * Manages staff members with CRUD operations
 * Handles image uploads using FormData
 */
const Staff = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Server state
  const [staff, setStaff] = useState([]);
  const [filteredStaff, setFilteredStaff] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [roles, setRoles] = useState([]);

  // Search and pagination state
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Dialog states
  const [openDialog, setOpenDialog] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentStaff, setCurrentStaff] = useState({
    name: '',
    departmentId: '',
    roleId: '',
    phone: '',
    email: '',
    password: '',
    address: '',
    image: null
  });
  const [imagePreview, setImagePreview] = useState(null);

  // Delete confirmation dialog state
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState(null);

  // View details dialog state
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [viewStaff, setViewStaff] = useState(null);

  // UI states
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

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
   * Fetch data on mount
   */
  useEffect(() => {
    fetchStaff();
    fetchDepartments();
    fetchRoles();
  }, []);

  /**
   * Debounced search effect
   */
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStaff();
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  /**
   * Fetches all staff from API
   */
  const fetchStaff = async () => {
    const token = getAuthToken();
    if (!token) return;

    setLoading(true);
    setError('');

    try {
      let url = URLS.GetAllStaff;
      if (searchQuery) {
        // Assuming the API handles query params for GET request or body for POST
        // Based on previous components, it seems we append query params
        // However, this is a POST request according to line 221
        // Checking Orders.jsx implementation, it used POST with body or GET with params?
        // Let's check the original code again. Line 221 says axios.post(URLS.GetAllStaff, {}, ...)
        // Usually search is passed in body for POST or params for GET.
        // The user said "just send the searchwuery in the params".
        // I will append it to the URL query string even if it is a POST, or check if I should change to GET?
        // Wait, standard practice for search often uses GET. But if the backend expects POST...
        // In Orders.jsx it was axios.post(..., { ...searchParams })
        // Let's look at KycVerified which was handled recently.
        // KycVerified used axios.post(url += `?searchQuery=${searchQuery}`, { KycStatus: 'verified' })
        // So I will append to URL query string.
        url += `?searchQuery=${searchQuery}`;
      }

      const response = await axios.post(url, {}, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        timeout: 10000
      });

      if (response.data.success) {
        setStaff(response.data.staff || []);
        setFilteredStaff(response.data.staff || []);
      } else {
        setError(response.data.message || 'Failed to fetch staff');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError('Failed to load staff');
      }
      console.error('Fetch staff error:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fetches all departments for dropdown
   */
  const fetchDepartments = async () => {
    const token = getAuthToken();
    if (!token) return;

    try {
      const response = await axios.get(URLS.GetAllDepartments, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        timeout: 10000
      });

      if (response.data.success || response.data.succcess) {
        setDepartments(response.data.departments || []);
      }
    } catch (err) {
      console.error('Fetch departments error:', err);
    }
  };

  /**
   * Fetches all roles for dropdown
   */
  const fetchRoles = async () => {
    const token = getAuthToken();
    if (!token) return;

    try {
      const response = await axios.get(URLS.GetAllRoles, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        timeout: 10000
      });

      if (response.data.success) {
        setRoles(response.data.roles || []);
      }
    } catch (err) {
      console.error('Fetch roles error:', err);
    }
  };

  /**
   * Opens Add Staff dialog
   */
  const handleOpenAddDialog = () => {
    setCurrentStaff({
      name: '',
      departmentId: '',
      roleId: '',
      phone: '',
      email: '',
      password: '',
      address: '',
      image: null
    });
    setImagePreview(null);
    setValidationErrors({});
    setError('');
    setSuccess('');
    setIsEditMode(false);
    setOpenDialog(true);
  };

  /**
   * Opens Edit Staff dialog
   */
  const handleOpenEditDialog = async (staffMember) => {
    setError('');
    setSuccess('');

    // Fetch full staff details
    const token = getAuthToken();
    if (!token) return;

    try {
      const response = await axios.post(
        URLS.GetStaffById,
        { id: staffMember._id },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      if (response.data.success) {
        const staffData = response.data.staff;
        setCurrentStaff({
          id: staffData._id,
          name: staffData.name,
          departmentId: staffData.departmentId,
          roleId: staffData.roleId,
          phone: staffData.phone,
          email: staffData.email,
          password: '', // Don't pre-fill password
          address: staffData.address,
          image: null
        });

        // Set image preview if exists
        if (staffData.image) {
          setImagePreview(getMediaUrl(staffData.image) || null);
        }

        setValidationErrors({});
        setIsEditMode(true);
        setOpenDialog(true);
      }
    } catch (err) {
      console.error('Fetch staff details error:', err);
      setError('Failed to load staff details');
    }
  };

  /**
   * Closes Add/Edit dialog
   */
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setCurrentStaff({
      name: '',
      departmentId: '',
      roleId: '',
      phone: '',
      email: '',
      password: '',
      address: '',
      image: null
    });
    setImagePreview(null);
    setValidationErrors({});
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  /**
   * Handles input changes
   */
  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setCurrentStaff(prev => ({
      ...prev,
      [name]: value
    }));

    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  /**
   * Handles file input change
   */
  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (!validTypes.includes(file.type)) {
        setValidationErrors(prev => ({
          ...prev,
          image: 'Please select a valid image file (JPEG, PNG, GIF)'
        }));
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        setValidationErrors(prev => ({
          ...prev,
          image: 'Image size should not exceed 5MB'
        }));
        return;
      }

      setCurrentStaff(prev => ({
        ...prev,
        image: file
      }));

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);

      if (validationErrors.image) {
        setValidationErrors(prev => ({
          ...prev,
          image: ''
        }));
      }
    }
  };

  /**
   * Handles search
   */
  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
    setPage(0);
  };

  /**
   * Handles pagination
   */
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  /**
   * Validates staff form
   */
  const validateStaffForm = () => {
    const errors = {};
    let isValid = true;

    // Name validation
    if (!currentStaff.name.trim()) {
      errors.name = 'Name is required';
      isValid = false;
    } else if (currentStaff.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
      isValid = false;
    }

    // Email validation
    if (!currentStaff.email.trim()) {
      errors.email = 'Email is required';
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(currentStaff.email)) {
      errors.email = 'Please enter a valid email';
      isValid = false;
    }

    // Phone validation
    if (!currentStaff.phone.trim()) {
      errors.phone = 'Phone is required';
      isValid = false;
    } else if (!/^[0-9]{10}$/.test(currentStaff.phone)) {
      errors.phone = 'Phone must be 10 digits';
      isValid = false;
    }

    // Password validation (only for add, not edit)
    if (!isEditMode) {
      if (!currentStaff.password) {
        errors.password = 'Password is required';
        isValid = false;
      } else if (currentStaff.password.length < 6) {
        errors.password = 'Password must be at least 6 characters';
        isValid = false;
      }
    }

    // Department validation
    if (!currentStaff.departmentId) {
      errors.departmentId = 'Department is required';
      isValid = false;
    }

    // Role validation
    if (!currentStaff.roleId) {
      errors.roleId = 'Role is required';
      isValid = false;
    }

    // Address validation
    if (!currentStaff.address.trim()) {
      errors.address = 'Address is required';
      isValid = false;
    }

    setValidationErrors(errors);
    return isValid;
  };

  /**
   * Handles form submission (Add/Edit Staff)
   */
  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    if (!validateStaffForm()) {
      return;
    }

    const token = getAuthToken();
    if (!token) return;

    setSubmitting(true);

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('name', currentStaff.name.trim());
      formData.append('departmentId', currentStaff.departmentId);
      formData.append('roleId', currentStaff.roleId);
      formData.append('phone', currentStaff.phone.trim());
      formData.append('email', currentStaff.email.trim());
      formData.append('address', currentStaff.address.trim());

      // Add password only if provided
      if (currentStaff.password) {
        formData.append('password', currentStaff.password);
      }

      // Add image if selected
      if (currentStaff.image) {
        formData.append('image', currentStaff.image);
      }

      let response;
      if (isEditMode) {
        // Edit existing staff
        response = await axios.put(
          `${URLS.EditStaff}/${currentStaff.id}`,
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
              'Authorization': `Bearer ${token}`
            },
            timeout: 15000
          }
        );
      } else {
        // Add new staff
        response = await axios.post(
          URLS.AddStaff,
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
              'Authorization': `Bearer ${token}`
            },
            timeout: 15000
          }
        );
      }

      if (response.data.success) {
        setSuccess(response.data.message || `Staff ${isEditMode ? 'updated' : 'added'} successfully`);
        await fetchStaff();
        handleCloseDialog();
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(response.data.message || `Failed to ${isEditMode ? 'update' : 'add'} staff`);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError(`Failed to ${isEditMode ? 'update' : 'add'} staff`);
      }
      console.error('Submit staff error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Opens view details dialog
   */
  const handleViewStaff = async (staffMember) => {
    const token = getAuthToken();
    if (!token) return;

    try {
      const response = await axios.post(
        URLS.GetStaffById,
        { id: staffMember._id },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      if (response.data.success) {
        setViewStaff(response.data.staff);
        setOpenViewDialog(true);
      }
    } catch (err) {
      console.error('Fetch staff details error:', err);
      setError('Failed to load staff details');
    }
  };

  /**
   * Closes view dialog
   */
  const handleCloseViewDialog = () => {
    setOpenViewDialog(false);
    setViewStaff(null);
  };

  /**
   * Opens delete confirmation dialog
   */
  const handleOpenDeleteDialog = (staffMember) => {
    setStaffToDelete(staffMember);
    setError('');
    setSuccess('');
    setOpenDeleteDialog(true);
  };

  /**
   * Closes delete dialog
   */
  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setStaffToDelete(null);
  };

  /**
   * Handles staff deletion
   */
  const handleDelete = async () => {
    if (!staffToDelete) return;

    const token = getAuthToken();
    if (!token) return;

    setDeleting(true);
    setError('');

    try {
      const response = await axios.delete(
        `${URLS.DeleteStaff}/${staffToDelete._id}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      if (response.data.success) {
        setSuccess(response.data.message || 'Staff deleted successfully');
        await fetchStaff();
        handleCloseDeleteDialog();
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(response.data.message || 'Failed to delete staff');
        handleCloseDeleteDialog();
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError('Failed to delete staff');
      }
      console.error('Delete staff error:', err);
      handleCloseDeleteDialog();
    } finally {
      setDeleting(false);
    }
  };

  // Calculate pagination
  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredStaff.length) : 0;
  const paginatedStaff = rowsPerPage > 0
    ? filteredStaff.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
    : filteredStaff;



  return (
    <PageContainer title="Staff" description="Manage staff members">
      <Box sx={{ minHeight: '100vh', py: 3 }}>
        {/* Breadcrumb */}
        <Box sx={{ mb: 3 }}>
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
            <Typography
              sx={{
                display: 'flex',
                alignItems: 'center',
                color: 'text.primary',
                fontWeight: 600
              }}
            >
              Staff
            </Typography>
          </Breadcrumbs>
        </Box>

        {/* Header Card */}
        {/* Header Card */}
        <Card
          elevation={0}
          sx={{
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
            mb: 2
          }}
        >
          <CardContent sx={{ p: 0.1, '&:last-child': { pb: 0.5 } }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
              <Typography variant="h4" fontWeight={600}>
                Staff Management
              </Typography>

              <Stack direction="row" spacing={2} flexWrap="wrap">
                <TextField
                  size="small"
                  placeholder="Search staff..."
                  variant="outlined"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  sx={{
                    minWidth: { xs: '100%', sm: 250 },
                    '& .MuiOutlinedInput-root': {
                      bgcolor: 'background.paper'
                    }
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
                {hasPermission('Staff', 'add') && (
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleOpenAddDialog}
                    sx={{
                      whiteSpace: 'nowrap',
                      width: { xs: '100%', sm: 'auto' }
                    }}
                  >
                    Add Staff
                  </Button>
                )}
              </Stack>
            </Box>
          </CardContent>
        </Card>

        {/* Alert Messages */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
            {success}
          </Alert>
        )}

        {/* Staff Table */}
        {loading ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight="60vh"
            sx={{ bgcolor: 'grey.50' }}
          >
            <CircularProgress size={60} />
          </Box>
        ) : (
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider'
            }}
          >
            <Table sx={{ minWidth: 650 }} aria-label="staff table">
              <TableHead>
                <TableRow
                  sx={{
                    bgcolor: 'grey.100',
                    '& th': {
                      fontWeight: 600,
                      fontSize: '0.813rem',
                      letterSpacing: '0.3px',
                      py: 1,
                      color: 'text.primary'
                    }
                  }}
                >
                  <TableCell width="80">S.No</TableCell>
                  <TableCell width="80">Photo</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell width="120">Status</TableCell>
                  <TableCell width="200" align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedStaff.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                      <Typography variant="body1" color="text.secondary">
                        {searchQuery ? `No staff found matching "${searchQuery}"` : 'No staff found. Click "Add Staff" to create one.'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedStaff.map((member, index) => (
                    <TableRow
                      key={member._id}
                      sx={{
                        '&:nth-of-type(odd)': { bgcolor: 'grey.50' },
                        '&:hover': {
                          bgcolor: 'action.hover',
                          cursor: 'pointer'
                        },
                        '&:last-child td': { borderBottom: 0 }
                      }}
                    >
                      <TableCell>
                        <Typography variant="body2" fontWeight={500}>
                          {page * rowsPerPage + index + 1}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Avatar
                          src={member.image ? getMediaUrl(member.image) : null}
                          alt={member.name}
                          sx={{ width: 40, height: 40 }}
                        >
                          <PersonIcon />
                        </Avatar>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body1" fontWeight={600}>
                          {member.name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {member.email}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {member.phone}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={member.status}
                          color={member.status === 'active' ? 'success' : 'error'}
                          size="small"
                          sx={{
                            textTransform: 'capitalize',
                            fontWeight: 600,
                            fontSize: '0.75rem'
                          }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Stack direction="row" spacing={1} justifyContent="center">
                          <Tooltip title="View Details" arrow>
                            <StyledIconButton
                              size="small"
                              color="info"
                              onClick={() => handleViewStaff(member)}
                            >
                              <IconEye size="20" stroke={1.5} />
                            </StyledIconButton>
                          </Tooltip>
                          {hasPermission('Staff', 'edit') && (
                            <Tooltip title="Edit Staff" arrow>
                              <StyledIconButton
                                size="small"
                                color="primary"
                                onClick={() => handleOpenEditDialog(member)}
                              >
                                <IconPencil size="20" stroke={1.5} />
                              </StyledIconButton>
                            </Tooltip>
                          )}
                          {hasPermission('Staff', 'delete') && (
                            <Tooltip title="Delete Staff" arrow>
                              <StyledIconButton
                                size="small"
                                color="error"
                                onClick={() => handleOpenDeleteDialog(member)}
                              >
                                <IconTrash size="20" stroke={1.5} />
                              </StyledIconButton>
                            </Tooltip>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                )}
                {emptyRows > 0 && (
                  <TableRow style={{ height: 53 * emptyRows }}>
                    <TableCell colSpan={7} />
                  </TableRow>
                )}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TablePagination
                    rowsPerPageOptions={[5, 10, 25, { label: 'All', value: -1 }]}
                    colSpan={7}
                    count={filteredStaff.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    SelectProps={{
                      native: true,
                    }}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    ActionsComponent={TablePaginationActions}
                    sx={{
                      '& .MuiTablePagination-toolbar': {
                        bgcolor: 'grey.50'
                      }
                    }}
                  />
                </TableRow>
              </TableFooter>
            </Table>
          </TableContainer>
        )}

        {/* Add/Edit Staff Dialog */}
        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="md"
          fullWidth
          aria-labelledby="staff-dialog-title"
          PaperProps={{
            sx: { borderRadius: 2 }
          }}
        >
          <DialogTitle id="staff-dialog-title">
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h5" fontWeight={600}>
                {isEditMode ? 'Edit Staff' : 'Add New Staff'}
              </Typography>
              <IconButton onClick={handleCloseDialog} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>

          <DialogContent dividers>
            <Grid container spacing={3} sx={{ mt: 0.5 }}>
              {/* Profile Image Upload */}
              <Grid item xs={12} sx={{ textAlign: 'center' }}>
                <Box
                  sx={{
                    display: 'inline-block',
                    position: 'relative',
                  }}
                >
                  <Avatar
                    src={imagePreview}
                    sx={{
                      width: 120,
                      height: 120,
                      mx: 'auto',
                      mb: 2,
                      border: '4px solid',
                      borderColor: 'divider'
                    }}
                  >
                    <PersonIcon sx={{ fontSize: 60 }} />
                  </Avatar>
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    id="staff-image-upload"
                  />
                  <label htmlFor="staff-image-upload">
                    <Button
                      variant="outlined"
                      component="span"
                      startIcon={<CloudUploadIcon />}
                      size="small"
                    >
                      Upload Photo
                    </Button>
                  </label>
                  {validationErrors.image && (
                    <FormHelperText error sx={{ textAlign: 'center', mt: 1 }}>
                      {validationErrors.image}
                    </FormHelperText>
                  )}
                </Box>
              </Grid>

              {/* Name */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Full Name"
                  name="name"
                  variant="outlined"
                  value={currentStaff.name}
                  onChange={handleInputChange}
                  error={Boolean(validationErrors.name)}
                  helperText={validationErrors.name}
                  disabled={submitting}
                  required
                />
              </Grid>

              {/* Email */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email"
                  name="email"
                  type="email"
                  variant="outlined"
                  value={currentStaff.email}
                  onChange={handleInputChange}
                  error={Boolean(validationErrors.email)}
                  helperText={validationErrors.email}
                  disabled={submitting}
                  required
                />
              </Grid>

              {/* Phone */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Phone"
                  name="phone"
                  variant="outlined"
                  value={currentStaff.phone}
                  onChange={handleInputChange}
                  error={Boolean(validationErrors.phone)}
                  helperText={validationErrors.phone}
                  disabled={submitting}
                  inputProps={{ maxLength: 10 }}
                  required
                />
              </Grid>

              {/* Password */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={isEditMode ? "Password (leave blank to keep current)" : "Password"}
                  name="password"
                  type="password"
                  variant="outlined"
                  value={currentStaff.password}
                  onChange={handleInputChange}
                  error={Boolean(validationErrors.password)}
                  helperText={validationErrors.password}
                  disabled={submitting}
                  required={!isEditMode}
                />
              </Grid>

              {/* Department */}
              <Grid item xs={12} sm={6}>
                <FormControl
                  fullWidth
                  error={Boolean(validationErrors.departmentId)}
                  disabled={submitting}
                >
                  <InputLabel>Department *</InputLabel>
                  <Select
                    name="departmentId"
                    value={currentStaff.departmentId}
                    onChange={handleInputChange}
                    label="Department *"
                  >
                    <MenuItem value="">
                      <em>Select Department</em>
                    </MenuItem>
                    {departments.map((dept) => (
                      <MenuItem key={dept._id} value={dept._id}>
                        {dept.departmentName}
                      </MenuItem>
                    ))}
                  </Select>
                  {validationErrors.departmentId && (
                    <FormHelperText>{validationErrors.departmentId}</FormHelperText>
                  )}
                </FormControl>
              </Grid>

              {/* Role */}
              <Grid item xs={12} sm={6}>
                <FormControl
                  fullWidth
                  error={Boolean(validationErrors.roleId)}
                  disabled={submitting}
                >
                  <InputLabel>Role *</InputLabel>
                  <Select
                    name="roleId"
                    value={currentStaff.roleId}
                    onChange={handleInputChange}
                    label="Role *"
                  >
                    <MenuItem value="">
                      <em>Select Role</em>
                    </MenuItem>
                    {roles.map((role) => (
                      <MenuItem key={role._id} value={role._id}>
                        {role.roleName}
                      </MenuItem>
                    ))}
                  </Select>
                  {validationErrors.roleId && (
                    <FormHelperText>{validationErrors.roleId}</FormHelperText>
                  )}
                </FormControl>
              </Grid>

              {/* Address */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Address"
                  name="address"
                  variant="outlined"
                  multiline
                  rows={3}
                  value={currentStaff.address}
                  onChange={handleInputChange}
                  error={Boolean(validationErrors.address)}
                  helperText={validationErrors.address}
                  disabled={submitting}
                  required
                />
              </Grid>
            </Grid>
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button
              onClick={handleCloseDialog}
              color="secondary"
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              variant="contained"
              color="primary"
              disabled={submitting}
              startIcon={submitting ? <CircularProgress size={20} /> : null}
            >
              {submitting ? (isEditMode ? 'Updating...' : 'Submitting...') : (isEditMode ? 'Update Staff' : 'Submit')}
            </Button>
          </DialogActions>
        </Dialog>

        {/* View Staff Details Dialog */}
        <Dialog
          open={openViewDialog}
          onClose={handleCloseViewDialog}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: { borderRadius: 2 }
          }}
        >
          <DialogTitle>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h5" fontWeight={600}>
                Staff Details
              </Typography>
              <IconButton onClick={handleCloseViewDialog} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>

          <DialogContent dividers>
            {viewStaff && (
              <Box>
                <Box sx={{ textAlign: 'center', mb: 3 }}>
                  <Avatar
                    src={viewStaff.image ? getMediaUrl(viewStaff.image) : null}
                    sx={{
                      width: 100,
                      height: 100,
                      mx: 'auto',
                      mb: 2,
                      border: '4px solid',
                      borderColor: 'divider'
                    }}
                  >
                    <PersonIcon sx={{ fontSize: 50 }} />
                  </Avatar>
                  <Typography variant="h6" fontWeight={600}>
                    {viewStaff.name}
                  </Typography>
                  <Chip
                    label={viewStaff.status}
                    color={viewStaff.status === 'active' ? 'success' : 'error'}
                    size="small"
                    sx={{ mt: 1, textTransform: 'capitalize' }}
                  />
                </Box>

                <Stack spacing={2}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Email
                    </Typography>
                    <Typography variant="body1">
                      {viewStaff.email}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Phone
                    </Typography>
                    <Typography variant="body1">
                      {viewStaff.phone}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Address
                    </Typography>
                    <Typography variant="body1">
                      {viewStaff.address}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Department
                    </Typography>
                    <Typography variant="body1">
                      {viewStaff.departmentName}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Role ID
                    </Typography>
                    <Typography variant="body1">
                      {viewStaff.roleName}
                    </Typography>
                  </Box>
                </Stack>
              </Box>
            )}
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={handleCloseViewDialog} variant="outlined">
              Close
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog
          open={openDeleteDialog}
          onClose={handleCloseDeleteDialog}
          maxWidth="xs"
          fullWidth
          aria-labelledby="delete-dialog-title"
          PaperProps={{
            sx: { borderRadius: 2 }
          }}
        >
          <DialogTitle id="delete-dialog-title">
            <Typography variant="h6" fontWeight={600} color="error">
              Confirm Delete
            </Typography>
          </DialogTitle>

          <DialogContent>
            <Typography variant="body1">
              Are you sure you want to delete{' '}
              <strong>"{staffToDelete?.name}"</strong>?
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              This action cannot be undone.
            </Typography>
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button
              onClick={handleCloseDeleteDialog}
              color="secondary"
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDelete}
              variant="contained"
              color="error"
              disabled={deleting}
              startIcon={deleting ? <CircularProgress size={20} /> : <DeleteIcon />}
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box >
    </PageContainer >
  );
};

export default Staff;
