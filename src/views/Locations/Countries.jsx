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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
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
  Public as CountryIcon,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import axios from 'axios';

// components
import PageContainer from 'src/components/container/PageContainer';
import { URLS } from '../../Url';

/**
 * Custom Pagination Actions Component
 * Provides first, previous, next, and last page navigation buttons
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
 * Countries Management Component
 * 
 * Manages countries with CRUD operations
 * Handles country name and status (active/inactive)
 * 
 * State Management:
 * - Server cache: countries, filteredCountries (data from API)
 * - UI state: loading, submitting, deleting, error, success
 * - Form state: currentCountry, validationErrors
 * - Pagination: page, rowsPerPage
 * - Search: searchQuery
 */
const Countries = () => {
  const navigate = useNavigate();

  // Server state - data fetched from API
  const [countries, setCountries] = useState([]);
  const [filteredCountries, setFilteredCountries] = useState([]);

  // Search and pagination state
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Dialog states - separate concerns for different modals
  const [openDialog, setOpenDialog] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentCountry, setCurrentCountry] = useState({
    name: '',
    status: 'active',
  });

  // Delete confirmation dialog state
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [countryToDelete, setCountryToDelete] = useState(null);

  // View details dialog state
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [viewCountry, setViewCountry] = useState(null);

  // UI states - loading, submitting, error handling
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  /**
   * Get authentication token from localStorage
   * Redirects to login if token is missing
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
   * Fetch countries on component mount
   */
  useEffect(() => {
    fetchCountries();
  }, []);

  /**
   * Filter countries when search query changes
   * Resets pagination to first page on search
   */
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredCountries(countries);
    } else {
      const filtered = countries.filter(country =>
        country.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredCountries(filtered);
    }
    setPage(0);
  }, [searchQuery, countries]);

  /**
   * Fetches all countries from API
   * Uses POST request with empty body as per API contract
   */
  const fetchCountries = async () => {
    const token = getAuthToken();
    if (!token) return;

    setLoading(true);
    setError('');

    try {
      const response = await axios.post(
        URLS.GetAllCountry,
        {},
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          timeout: 10000
        }
      );

      setCountries(response?.data?.country || []);
      setFilteredCountries(response?.data?.country || []);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError('Failed to load countries');
      }
      console.error('Fetch countries error:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Opens Add Country dialog
   * Resets form state and validation errors
   */
  const handleOpenAddDialog = () => {
    setCurrentCountry({
      name: '',
      status: 'active',
    });
    setValidationErrors({});
    setError('');
    setSuccess('');
    setIsEditMode(false);
    setOpenDialog(true);
  };

  /**
   * Opens Edit Country dialog
   * Pre-fills form with existing country data
   */
  const handleOpenEditDialog = (country) => {
    setCurrentCountry({
      id: country._id,
      name: country.name,
      status: country.status || 'active',
    });

    setValidationErrors({});
    setError('');
    setSuccess('');
    setIsEditMode(true);
    setOpenDialog(true);
  };

  /**
   * Closes Add/Edit dialog
   * Cleans up form state
   */
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setCurrentCountry({
      name: '',
      status: 'active',
    });
    setValidationErrors({});
  };

  /**
   * Handles input changes in the form
   * Clears validation errors for the changed field
   */
  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setCurrentCountry(prev => ({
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
  };

  /**
   * Handles search input changes
   * Triggers filtering via useEffect
   */
  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  /**
   * Handles pagination page change
   */
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  /**
   * Handles rows per page change
   * Resets to first page
   */
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  /**
   * Validates country form
   * Returns true if valid, false otherwise
   * Updates validationErrors state
   */
  const validateCountryForm = () => {
    const errors = {};
    let isValid = true;

    // Name validation
    if (!currentCountry.name.trim()) {
      errors.name = 'Country name is required';
      isValid = false;
    } else if (currentCountry.name.trim().length < 2) {
      errors.name = 'Country name must be at least 2 characters';
      isValid = false;
    } else if (currentCountry.name.trim().length > 100) {
      errors.name = 'Country name must not exceed 100 characters';
      isValid = false;
    }

    // Status validation
    if (!currentCountry.status) {
      errors.status = 'Status is required';
      isValid = false;
    }

    setValidationErrors(errors);
    return isValid;
  };

  /**
   * Handles form submission (Add/Edit Country)
   * Uses JSON content type as per API contract
   */
  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    if (!validateCountryForm()) {
      return;
    }

    const token = getAuthToken();
    if (!token) return;

    setSubmitting(true);

    try {
      // Prepare JSON payload
      const payload = {
        name: currentCountry.name.trim(),
        status: currentCountry.status,
      };

      let response;
      if (isEditMode) {
        // Edit existing country
        response = await axios.put(
          `${URLS.EditCountry}/${currentCountry.id}`,
          payload,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            timeout: 15000
          }
        );
      } else {
        // Add new country
        response = await axios.post(
          URLS.AddCountry,
          payload,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            timeout: 15000
          }
        );
      }

      setSuccess(`Country ${isEditMode ? 'updated' : 'added'} successfully`);
      await fetchCountries();
      handleCloseDialog();

      // Auto-dismiss success message after 5 seconds
      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError(err?.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'add'} country`);
      }
      console.error('Submit country error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Opens view details dialog
   */
  const handleViewCountry = (country) => {
    setViewCountry(country);
    setOpenViewDialog(true);
  };

  /**
   * Closes view dialog
   */
  const handleCloseViewDialog = () => {
    setOpenViewDialog(false);
    setViewCountry(null);
  };

  /**
   * Opens delete confirmation dialog
   */
  const handleOpenDeleteDialog = (country) => {
    setCountryToDelete(country);
    setError('');
    setSuccess('');
    setOpenDeleteDialog(true);
  };

  /**
   * Closes delete dialog
   */
  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setCountryToDelete(null);
  };

  /**
   * Handles country deletion
   * Shows optimistic UI feedback
   */
  const handleDelete = async () => {
    if (!countryToDelete) return;

    const token = getAuthToken();
    if (!token) return;

    setDeleting(true);
    setError('');

    try {
      await axios.delete(
        `${URLS.DeleteCountry}/${countryToDelete._id}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      setSuccess('Country deleted successfully');
      await fetchCountries();
      handleCloseDeleteDialog();

      // Auto-dismiss success message after 5 seconds
      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError(err?.response?.data?.message || 'Failed to delete country');
      }
      console.error('Delete country error:', err);
      handleCloseDeleteDialog();
    } finally {
      setDeleting(false);
    }
  };

  // Calculate pagination values
  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredCountries.length) : 0;
  const paginatedCountries = rowsPerPage > 0
    ? filteredCountries.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
    : filteredCountries;

  // Loading state
  if (loading) {
    return (
      <PageContainer title="Countries" description="Manage countries">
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
    <PageContainer title="Countries" description="Manage countries">
      <Box sx={{ minHeight: '100vh', py: 3 }}>
        {/* Breadcrumb Navigation */}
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
              Countries
            </Typography>
          </Breadcrumbs>
        </Box>

        {/* Header Card with Search and Add Button */}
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
                Country Management
              </Typography>

              <Stack direction="row" spacing={2} flexWrap="wrap">
                <TextField
                  size="small"
                  placeholder="Search countries..."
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
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={handleOpenAddDialog}
                  sx={{
                    whiteSpace: 'nowrap',
                    width: { xs: '100%', sm: 'auto' }
                  }}
                >
                  Add Country
                </Button>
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

        {/* Countries Table */}
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Table sx={{ minWidth: 650 }} aria-label="countries table">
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
                <TableCell>Country Name</TableCell>
                <TableCell width="120">Status</TableCell>
                <TableCell width="180">Created At</TableCell>
                <TableCell width="200" align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedCountries.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                    <Typography variant="body1" color="text.secondary">
                      {searchQuery ? `No countries found matching "${searchQuery}"` : 'No countries found. Click "Add Country" to create one.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedCountries.map((country, index) => (
                  <TableRow
                    key={country._id}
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
                      <Stack direction="row" spacing={1} alignItems="center">
                        <CountryIcon color="action" />
                        <Typography variant="body1" fontWeight={600}>
                          {country.name}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={country.status}
                        color={country.status === 'active' ? 'success' : 'error'}
                        size="small"
                        sx={{
                          textTransform: 'capitalize',
                          fontWeight: 600,
                          fontSize: '0.75rem'
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {country.logCreatedDate
                          ? new Date(country.logCreatedDate).toLocaleDateString()
                          : '-'}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={1} justifyContent="center">
                        <Tooltip title="View Details" arrow>
                          <IconButton
                            size="small"
                            color="info"
                            onClick={() => handleViewCountry(country)}
                            sx={{
                              '&:hover': { bgcolor: 'info.lighter' }
                            }}
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit Country" arrow>
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleOpenEditDialog(country)}
                            sx={{
                              '&:hover': { bgcolor: 'primary.lighter' }
                            }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Country" arrow>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleOpenDeleteDialog(country)}
                            sx={{
                              '&:hover': { bgcolor: 'error.lighter' }
                            }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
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
                  count={filteredCountries.length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  SelectProps={{
                    inputProps: {
                      'aria-label': 'rows per page',
                    },
                    native: true,
                  }}
                  onPageChange={handleChangePage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                  ActionsComponent={TablePaginationActions}
                />
              </TableRow>
            </TableFooter>
          </Table>
        </TableContainer>

        {/* Add/Edit Country Dialog */}
        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: { borderRadius: 2 }
          }}
        >
          <DialogTitle sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid',
            borderColor: 'divider',
            pb: 2
          }}>
            <Typography variant="h5" fontWeight={600}>
              {isEditMode ? 'Edit Country' : 'Add New Country'}
            </Typography>
            <IconButton
              onClick={handleCloseDialog}
              size="small"
              sx={{ color: 'grey.500' }}
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ pt: 3 }}>
            <Stack spacing={3}>
              {/* Country Name */}
              <TextField
                fullWidth
                label="Country Name"
                name="name"
                value={currentCountry.name}
                onChange={handleInputChange}
                error={Boolean(validationErrors.name)}
                helperText={validationErrors.name}
                placeholder="Enter country name"
                required
                autoFocus
              />

              {/* Status */}
              <FormControl
                fullWidth
                error={Boolean(validationErrors.status)}
                required
              >
                <InputLabel>Status</InputLabel>
                <Select
                  name="status"
                  value={currentCountry.status}
                  onChange={handleInputChange}
                  label="Status"
                >
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                </Select>
                {validationErrors.status && (
                  <FormHelperText>{validationErrors.status}</FormHelperText>
                )}
              </FormControl>
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Button
              onClick={handleCloseDialog}
              variant="outlined"
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              variant="contained"
              disabled={submitting}
              startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : null}
            >
              {submitting ? 'Saving...' : (isEditMode ? 'Update Country' : 'Add Country')}
            </Button>
          </DialogActions>
        </Dialog>

        {/* View Country Dialog */}
        <Dialog
          open={openViewDialog}
          onClose={handleCloseViewDialog}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: { borderRadius: 2 }
          }}
        >
          <DialogTitle sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid',
            borderColor: 'divider',
            pb: 2
          }}>
            <Typography variant="h5" fontWeight={600}>
              Country Details
            </Typography>
            <IconButton
              onClick={handleCloseViewDialog}
              size="small"
              sx={{ color: 'grey.500' }}
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ pt: 3 }}>
            {viewCountry && (
              <Stack spacing={3}>
                {/* Country Icon */}
                <Box sx={{ textAlign: 'center' }}>
                  <CountryIcon sx={{ fontSize: 80, color: 'primary.main', mb: 2 }} />
                </Box>

                {/* Country Name */}
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Country Name
                  </Typography>
                  <Typography variant="h6" fontWeight={600}>
                    {viewCountry.name}
                  </Typography>
                </Box>

                {/* Status */}
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Status
                  </Typography>
                  <Chip
                    label={viewCountry.status}
                    color={viewCountry.status === 'active' ? 'success' : 'error'}
                    size="small"
                    sx={{ textTransform: 'capitalize', fontWeight: 600 }}
                  />
                </Box>

                {/* Created At */}
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Created At
                  </Typography>
                  <Typography variant="body1">
                    {viewCountry.logCreatedDate
                      ? new Date(viewCountry.logCreatedDate).toLocaleString()
                      : '-'}
                  </Typography>
                </Box>

                {/* Modified At */}
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Last Modified
                  </Typography>
                  <Typography variant="body1">
                    {viewCountry.logModifiedDate
                      ? new Date(viewCountry.logModifiedDate).toLocaleString()
                      : '-'}
                  </Typography>
                </Box>
              </Stack>
            )}
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Button onClick={handleCloseViewDialog} variant="outlined">
              Close
            </Button>
            <Button
              onClick={() => {
                handleCloseViewDialog();
                handleOpenEditDialog(viewCountry);
              }}
              variant="contained"
              startIcon={<EditIcon />}
            >
              Edit Country
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog
          open={openDeleteDialog}
          onClose={handleCloseDeleteDialog}
          maxWidth="xs"
          fullWidth
          PaperProps={{
            sx: { borderRadius: 2 }
          }}
        >
          <DialogTitle sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid',
            borderColor: 'divider',
            pb: 2
          }}>
            <Typography variant="h5" fontWeight={600} color="error">
              Delete Country
            </Typography>
            <IconButton
              onClick={handleCloseDeleteDialog}
              size="small"
              sx={{ color: 'grey.500' }}
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ pt: 3 }}>
            <Typography variant="body1">
              Are you sure you want to delete <strong>{countryToDelete?.name}</strong>? This action cannot be undone.
            </Typography>
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Button
              onClick={handleCloseDeleteDialog}
              variant="outlined"
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDelete}
              variant="contained"
              color="error"
              disabled={deleting}
              startIcon={deleting ? <CircularProgress size={18} color="inherit" /> : <DeleteIcon />}
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </PageContainer>
  );
};

export default Countries;
