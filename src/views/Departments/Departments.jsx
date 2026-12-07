import React, { useState, useEffect } from 'react';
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
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { IconPencil, IconTrash } from '@tabler/icons-react';
import StyledIconButton from 'src/components/shared/StyledIconButton';
import axios from 'axios';

// components
import PageContainer from 'src/components/container/PageContainer';
import { URLS } from '../../Url';
import { hasPermission } from 'src/utils/permissions';

/**
 * Custom Pagination Actions Component
 * Provides first, previous, next, and last page navigation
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
 * Department Management Component
 * 
 * A comprehensive CRUD component for managing departments with:
 * - Modern breadcrumb navigation
 * - Search/filter functionality
 * - Pagination with customizable rows per page
 * - Fetch and display all departments in a styled table
 * - Add new departments via dialog
 * - Edit existing departments inline
 * - Delete departments with confirmation
 * - Real-time validation and error handling
 * - Loading states for all async operations
 * - Responsive Material UI design with proper visual hierarchy
 * - Token-based authentication
 * - Separated header and table for better visual distinction
 */
const Department = () => {
  const navigate = useNavigate();

  // Server state - departments data from API
  const [departments, setDepartments] = useState([]);
  const [filteredDepartments, setFilteredDepartments] = useState([]);

  // Search and pagination state
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Dialog state for Add/Edit operations
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('add'); // 'add' or 'edit'
  const [currentDepartment, setCurrentDepartment] = useState({
    _id: '',
    departmentName: ''
  });

  // Delete confirmation dialog state
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [departmentToDelete, setDepartmentToDelete] = useState(null);

  // UI states for async operations
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [validationError, setValidationError] = useState('');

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
   * Debounced search effect
   */
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDepartments();
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  /**
   * Fetches all departments from API
   * Implements proper error handling and token validation
   */
  const fetchDepartments = async () => {
    const token = getAuthToken();
    if (!token) return;

    setLoading(true);
    setError('');

    try {
      let url = URLS.GetAllDepartments;
      if (searchQuery) {
        url += `?searchQuery=${searchQuery}`;
      }
      const response = await axios.get(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        timeout: 10000
      });

      // Note: API response uses 'succcess' (typo in API)
      if (response.data.succcess || response.data.success) {
        setDepartments(response.data.departments || []);
        setFilteredDepartments(response.data.departments || []);
      } else {
        setError(response.data.message || 'Failed to fetch departments');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        // Token expired or invalid
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else if (err.response) {
        setError(err.response.data.message || 'Failed to load departments');
      } else if (err.request) {
        setError('Network error. Please check your connection.');
      } else {
        setError('An unexpected error occurred');
      }
      console.error('Fetch departments error:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Opens the Add Department dialog
   */
  const handleOpenAddDialog = () => {
    setDialogMode('add');
    setCurrentDepartment({
      _id: '',
      departmentName: ''
    });
    setValidationError('');
    setError('');
    setSuccess('');
    setOpenDialog(true);
  };

  /**
   * Opens the Edit Department dialog
   * @param {Object} department - Department object to edit
   */
  const handleOpenEditDialog = (department) => {
    setDialogMode('edit');
    setCurrentDepartment({
      _id: department._id,
      departmentName: department.departmentName
    });
    setValidationError('');
    setError('');
    setSuccess('');
    setOpenDialog(true);
  };

  /**
   * Closes the Add/Edit dialog
   */
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setCurrentDepartment({
      _id: '',
      departmentName: ''
    });
    setValidationError('');
  };

  /**
   * Handles input change in the dialog form
   * @param {React.ChangeEvent<HTMLInputElement>} event
   */
  const handleInputChange = (event) => {
    setCurrentDepartment({
      ...currentDepartment,
      departmentName: event.target.value
    });

    // Clear validation error when user starts typing
    if (validationError) {
      setValidationError('');
    }
  };

  /**
   * Handles search input change
   * @param {React.ChangeEvent<HTMLInputElement>} event
   */
  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
    setPage(0);
  };

  /**
   * Handles page change in pagination
   * @param {React.MouseEvent<HTMLButtonElement> | null} event
   * @param {number} newPage
   */
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  /**
   * Handles rows per page change
   * @param {React.ChangeEvent<HTMLInputElement>} event
   */
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  /**
   * Validates department name
   * @returns {boolean} - Returns true if valid
   */
  const validateDepartmentName = () => {
    if (!currentDepartment.departmentName.trim()) {
      setValidationError('Department name is required');
      return false;
    }

    if (currentDepartment.departmentName.trim().length < 2) {
      setValidationError('Department name must be at least 2 characters');
      return false;
    }

    if (currentDepartment.departmentName.trim().length > 50) {
      setValidationError('Department name must not exceed 50 characters');
      return false;
    }

    // Check for duplicate department names (case-insensitive)
    const isDuplicate = departments.some(dept =>
      dept.departmentName.toLowerCase() === currentDepartment.departmentName.trim().toLowerCase() &&
      dept._id !== currentDepartment._id
    );

    if (isDuplicate) {
      setValidationError('Department name already exists');
      return false;
    }

    return true;
  };

  /**
   * Handles form submission for Add/Edit
   */
  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    // Validate before submission
    if (!validateDepartmentName()) {
      return;
    }

    const token = getAuthToken();
    if (!token) return;

    setSubmitting(true);

    try {
      let response;

      if (dialogMode === 'add') {
        // Add new department
        response = await axios.post(
          URLS.AddDepartment,
          {
            departmentName: currentDepartment.departmentName.trim()
          },
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            timeout: 10000
          }
        );
      } else {
        // Edit existing department
        response = await axios.put(
          `${URLS.EditDepartment}/${currentDepartment._id}`,
          {
            departmentName: currentDepartment.departmentName.trim()
          },
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            timeout: 10000
          }
        );
      }

      // Check response (API uses both 'success' and 'succcess')
      if (response.data.success || response.data.succcess) {
        setSuccess(response.data.message || `Department ${dialogMode === 'add' ? 'added' : 'updated'} successfully`);

        // Refresh departments list
        await fetchDepartments();

        // Close dialog
        handleCloseDialog();

        // Clear success message after 5 seconds
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(response.data.message || `Failed to ${dialogMode} department`);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else if (err.response) {
        setError(err.response.data.message || `Failed to ${dialogMode} department`);
      } else if (err.request) {
        setError('Network error. Please try again.');
      } else {
        setError('An unexpected error occurred');
      }
      console.error(`${dialogMode} department error:`, err);
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Opens delete confirmation dialog
   * @param {Object} department - Department object to delete
   */
  const handleOpenDeleteDialog = (department) => {
    setDepartmentToDelete(department);
    setError('');
    setSuccess('');
    setOpenDeleteDialog(true);
  };

  /**
   * Closes delete confirmation dialog
   */
  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setDepartmentToDelete(null);
  };

  /**
   * Handles department deletion
   */
  const handleDelete = async () => {
    if (!departmentToDelete) return;

    const token = getAuthToken();
    if (!token) return;

    setDeleting(true);
    setError('');

    try {
      const response = await axios.delete(
        `${URLS.DeleteDepartment}/${departmentToDelete._id}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      // Check response (API uses 'succcess')
      if (response.data.success || response.data.succcess) {
        setSuccess(response.data.message || 'Department deleted successfully');

        // Refresh departments list
        await fetchDepartments();

        // Close delete dialog
        handleCloseDeleteDialog();

        // Clear success message after 5 seconds
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(response.data.message || 'Failed to delete department');
        handleCloseDeleteDialog();
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else if (err.response) {
        setError(err.response.data.message || 'Failed to delete department');
      } else if (err.request) {
        setError('Network error. Please try again.');
      } else {
        setError('An unexpected error occurred');
      }
      console.error('Delete department error:', err);
      handleCloseDeleteDialog();
    } finally {
      setDeleting(false);
    }
  };

  /**
   * Formats date string to relative or absolute format
   * @param {string} dateString - ISO date string
   * @returns {string} - Formatted date
   */
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Calculate pagination
  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredDepartments.length) : 0;
  const paginatedDepartments = rowsPerPage > 0
    ? filteredDepartments.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
    : filteredDepartments;



  return (
    <PageContainer title="Departments" description="Manage departments">
      {/* Page Background */}
      <Box sx={{ minHeight: '100vh', py: 3 }}>
        {/* Modern Breadcrumb */}
        <Box sx={{ mb: 3 }}>
          <Breadcrumbs
            separator={<NavigateNextIcon fontSize="small" />}
            aria-label="breadcrumb"
            sx={{
              '& .MuiBreadcrumbs-separator': {
                color: 'text.secondary'
              }
            }}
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
              Departments
            </Typography>
          </Breadcrumbs>
        </Box>

        {/* Header Card - Separate from Table */}
        <Card
          elevation={0}
          sx={{
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
            mb: 2,
          }}
        >
          <CardContent sx={{ p: 0.1, '&:last-child': { pb: 0.5 } }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
              <Typography variant="h4" fontWeight={600}>
                Department Management
              </Typography>

              <Stack direction="row" spacing={2} flexWrap="wrap">
                <TextField
                  size="small"
                  placeholder="Search departments..."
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
                {hasPermission('Departments', 'add') && (
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleOpenAddDialog}
                    sx={{
                      whiteSpace: 'nowrap',
                      width: { xs: '100%', sm: 'auto' }
                    }}
                  >
                    Add Department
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

        {/* Departments Table - Separate Card */}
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
            <Table
              sx={{ minWidth: 650 }}
              aria-label="departments table"
            >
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
                  <TableCell>Department Name</TableCell>
                  <TableCell width="120">Status</TableCell>
                  <TableCell width="140" align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedDepartments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                      <Typography variant="body1" color="text.secondary">
                        {searchQuery ? `No departments found matching "${searchQuery}"` : 'No departments found. Click "Add Department" to create one.'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedDepartments.map((department, index) => (
                    <TableRow
                      key={department._id}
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
                        <Typography variant="body1" fontWeight={600}>
                          {department.departmentName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={department.status}
                          color={department.status === 'active' ? 'success' : 'error'}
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
                          {hasPermission('Departments', 'edit') && (
                            <Tooltip title="Edit Department" arrow>
                              <StyledIconButton
                                size="small"
                                color="primary"
                                onClick={() => handleOpenEditDialog(department)}
                              >
                                <IconPencil size="20" stroke={1.5} />
                              </StyledIconButton>
                            </Tooltip>
                          )}
                          {hasPermission('Departments', 'delete') && (
                            <Tooltip title="Delete Department" arrow>
                              <StyledIconButton
                                size="small"
                                color="error"
                                onClick={() => handleOpenDeleteDialog(department)}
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
                    <TableCell colSpan={5} />
                  </TableRow>
                )}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TablePagination
                    rowsPerPageOptions={[5, 10, 25, { label: 'All', value: -1 }]}
                    colSpan={5}
                    count={filteredDepartments.length}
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

        {/* Add/Edit Department Dialog */}
        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="sm"
          fullWidth
          aria-labelledby="department-dialog-title"
          PaperProps={{
            sx: { borderRadius: 2 }
          }}
        >
          <DialogTitle id="department-dialog-title">
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h5" fontWeight={600}>
                {dialogMode === 'add' ? 'Add New Department' : 'Edit Department'}
              </Typography>
              <IconButton onClick={handleCloseDialog} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>

          <DialogContent dividers>
            <Box component="form" noValidate sx={{ mt: 1 }}>
              <TextField
                autoFocus
                fullWidth
                label="Department Name"
                variant="outlined"
                value={currentDepartment.departmentName}
                onChange={handleInputChange}
                error={Boolean(validationError)}
                helperText={validationError}
                disabled={submitting}
                placeholder="Enter department name"
                required
                sx={{ mb: 2 }}
              />
            </Box>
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
              {submitting ? 'Submitting...' : dialogMode === 'add' ? 'Submit' : 'Update'}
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
              Are you sure you want to delete the department{' '}
              <strong>"{departmentToDelete?.departmentName}"</strong>?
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
      </Box>
    </PageContainer>
  );
};

export default Department;
