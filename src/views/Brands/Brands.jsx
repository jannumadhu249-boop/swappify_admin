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
  Avatar,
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
  CloudUpload as CloudUploadIcon,
  Storefront as BrandIcon,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import axios from 'axios';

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
 * Brands Management Component
 * 
 * Manages product/service brands with CRUD operations
 * Handles image uploads
 */
const Brands = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Server state
  const [brands, setBrands] = useState([]);
  const [filteredBrands, setFilteredBrands] = useState([]);

  // Search and pagination state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Dialog states
  const [openDialog, setOpenDialog] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentBrand, setCurrentBrand] = useState({
    name: '',
    status: 'active',
    image: null
  });
  const [imagePreview, setImagePreview] = useState(null);

  // Delete confirmation dialog state
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [brandToDelete, setBrandToDelete] = useState(null);

  // View details dialog state
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [viewBrand, setViewBrand] = useState(null);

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
   * Fetch brands on mount
   */
  useEffect(() => {
    fetchBrands();
  }, []);

  /**
   * Debounced search effect
   */
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBrands();
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (statusFilter === 'all') {
      setFilteredBrands(brands);
    } else {
      setFilteredBrands(
        brands.filter((cat) => (cat.status || '').toLowerCase() === statusFilter)
      );
    }
    setPage(0);
  }, [brands, statusFilter]);

  /**
   * Fetches all brands from API
   */
  const fetchBrands = async () => {
    const token = getAuthToken();
    if (!token) return;

    setLoading(true);
    setError('');

    try {
      let url = URLS.GetAllBrands;
      if (searchQuery) {
        url += `?searchQuery=${searchQuery}`;
      }

      const response = await axios.post(
        url,
        {},
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          timeout: 10000
        }
      );

      setBrands(response?.data?.brands || []);
      setFilteredBrands(response?.data?.brands || []);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError('Failed to load brands');
      }
      console.error('Fetch brands error:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Opens Add Brand dialog
   */
  const handleOpenAddDialog = () => {
    setCurrentBrand({
      name: '',
      status: 'active',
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
   * Opens Edit Brand dialog
   */
  const handleOpenEditDialog = (brand) => {
    setCurrentBrand({
      id: brand._id,
      name: brand.name,
      status: brand.status || 'active',
      image: null
    });

    // Set image preview if exists
    if (brand.image) {
      setImagePreview(getMediaUrl(brand.image) || null);
    } else {
      setImagePreview(null);
    }

    setValidationErrors({});
    setError('');
    setSuccess('');
    setIsEditMode(true);
    setOpenDialog(true);
  };

  /**
   * Closes Add/Edit dialog
   */
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setCurrentBrand({
      name: '',
      status: 'active',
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

    setCurrentBrand(prev => ({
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
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        setValidationErrors(prev => ({
          ...prev,
          image: 'Please select a valid image file (JPEG, PNG, GIF, WebP)'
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

      setCurrentBrand(prev => ({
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
   * Validates brand form
   */
  const validateBrandForm = () => {
    const errors = {};
    let isValid = true;

    // Name validation
    if (!currentBrand.name.trim()) {
      errors.name = 'Brand name is required';
      isValid = false;
    } else if (currentBrand.name.trim().length < 2) {
      errors.name = 'Brand name must be at least 2 characters';
      isValid = false;
    }

    // Status validation
    if (!currentBrand.status) {
      errors.status = 'Status is required';
      isValid = false;
    }

    setValidationErrors(errors);
    return isValid;
  };

  /**
   * Handles form submission (Add/Edit Brand)
   */
  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    if (!validateBrandForm()) {
      return;
    }

    const token = getAuthToken();
    if (!token) return;

    setSubmitting(true);

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('name', currentBrand.name.trim());
      formData.append('status', currentBrand.status);

      // Add image if selected
      if (currentBrand.image) {
        formData.append('image', currentBrand.image);
      }

      let response;
      if (isEditMode) {
        // Edit existing brand
        response = await axios.put(
          `${URLS.EditBrand}/${currentBrand.id}`,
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
        // Add new brand
        response = await axios.post(
          URLS.AddBrand,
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

      setSuccess(`Brand ${isEditMode ? 'updated' : 'added'} successfully`);
      await fetchBrands();
      handleCloseDialog();
      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError(err?.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'add'} brand`);
      }
      console.error('Submit brand error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Opens view details dialog
   */
  const handleViewBrand = (brand) => {
    setViewBrand(brand);
    setOpenViewDialog(true);
  };

  /**
   * Closes view dialog
   */
  const handleCloseViewDialog = () => {
    setOpenViewDialog(false);
    setViewBrand(null);
  };

  /**
   * Opens delete confirmation dialog
   */
  const handleOpenDeleteDialog = (brand) => {
    setBrandToDelete(brand);
    setError('');
    setSuccess('');
    setOpenDeleteDialog(true);
  };

  /**
   * Closes delete dialog
   */
  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setBrandToDelete(null);
  };

  /**
   * Handles brand deletion
   */
  const handleDelete = async () => {
    if (!brandToDelete) return;

    const token = getAuthToken();
    if (!token) return;

    setDeleting(true);
    setError('');

    try {
      await axios.delete(
        `${URLS.DeleteBrand}/${brandToDelete._id}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      setSuccess('Brand deleted successfully');
      await fetchBrands();
      handleCloseDeleteDialog();
      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError(err?.response?.data?.message || 'Failed to delete brand');
      }
      console.error('Delete brand error:', err);
      handleCloseDeleteDialog();
    } finally {
      setDeleting(false);
    }
  };

  // Calculate pagination
  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredBrands.length) : 0;
  const paginatedBrands = rowsPerPage > 0
    ? filteredBrands.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
    : filteredBrands;



  return (
    <PageContainer title="Brands" description="Manage brands">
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
              Brands
            </Typography>
          </Breadcrumbs>
        </Box>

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
                Brand Management
              </Typography>

              <Stack direction="row" spacing={2} flexWrap="wrap">
                <TextField
                  size="small"
                  placeholder="Search brands..."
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

                <FormControl size="small" sx={{ minWidth: 145 }}>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={statusFilter}
                    label="Status"
                    onChange={(e) => setStatusFilter(e.target.value)}
                    sx={{ borderRadius: 2, bgcolor: 'background.paper' }}
                  >
                    <MenuItem value="all">All Status</MenuItem>
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="inactive">Inactive</MenuItem>
                  </Select>
                </FormControl>

                {hasPermission('Brands', 'add') && (
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleOpenAddDialog}
                    sx={{ whiteSpace: 'nowrap' }}
                  >
                    Add Brand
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

        {/* Brands Table */}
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
            <Table sx={{ minWidth: 650 }} aria-label="brands table">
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
                  <TableCell width="100">Image</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell width="120">Status</TableCell>
                  <TableCell width="180">Created At</TableCell>
                  <TableCell width="200" align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedBrands.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                      <Typography variant="body1" color="text.secondary">
                        {searchQuery ? `No brands found matching "${searchQuery}"` : 'No brands found. Click "Add Brand" to create one.'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedBrands.map((brand, index) => (
                    <TableRow
                      key={brand._id}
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
                          src={brand.image ? getMediaUrl(brand.image) : null}
                          alt={brand.name}
                          variant="rounded"
                          sx={{ width: 50, height: 50 }}
                        >
                          <BrandIcon />
                        </Avatar>
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Typography variant="body1" fontWeight={600}>
                            {brand.name}
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={brand.status}
                          color={brand.status === 'active' ? 'success' : 'error'}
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
                          {brand.logCreatedDate
                            ? new Date(brand.logCreatedDate).toLocaleDateString()
                            : '-'}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Stack direction="row" spacing={1} justifyContent="center">
                          <Tooltip title="View Details" arrow>
                            <IconButton
                              size="small"
                              color="info"
                              onClick={() => handleViewBrand(brand)}
                              sx={{
                                '&:hover': { bgcolor: 'info.lighter' }
                              }}
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          {hasPermission('Brands', 'edit') && (
                            <Tooltip title="Edit Brand" arrow>
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleOpenEditDialog(brand)}
                                sx={{
                                  '&:hover': { bgcolor: 'primary.lighter' }
                                }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {hasPermission('Brands', 'delete') && (
                            <Tooltip title="Delete Brand" arrow>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleOpenDeleteDialog(brand)}
                                sx={{
                                  '&:hover': { bgcolor: 'error.lighter' }
                                }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                )}
                {emptyRows > 0 && (
                  <TableRow style={{ height: 53 * emptyRows }}>
                    <TableCell colSpan={6} />
                  </TableRow>
                )}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TablePagination
                    rowsPerPageOptions={[5, 10, 25, { label: 'All', value: -1 }]}
                    colSpan={6}
                    count={filteredBrands.length}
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
        )}

        {/* Add/Edit Brand Dialog */}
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
            pb: 2,
            mb: 2
          }}>
            <Typography variant="h5" fontWeight={600}>
              {isEditMode ? 'Edit Brand' : 'Add New Brand'}
            </Typography>
            <IconButton
              onClick={handleCloseDialog}
              size="small"
              sx={{ color: 'grey.500' }}
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ pt: 2, px: 3 }}>
            <Stack spacing={3} sx={{ mt: 1 }}>
              {/* Brand Name */}
              <TextField
                fullWidth
                label="Brand Name"
                name="name"
                value={currentBrand.name}
                onChange={handleInputChange}
                error={Boolean(validationErrors.name)}
                helperText={validationErrors.name}
                placeholder="Enter brand name"
                required
                sx={{ mt: 1.5 }}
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
                  value={currentBrand.status}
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

              {/* Image Upload */}
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                  Brand Image (Optional)
                </Typography>
                <Box
                  sx={{
                    border: '2px dashed',
                    borderColor: validationErrors.image ? 'error.main' : 'divider',
                    borderRadius: 2,
                    p: 3,
                    textAlign: 'center',
                    bgcolor: 'grey.50',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    '&:hover': {
                      borderColor: 'primary.main',
                      bgcolor: 'primary.lighter'
                    }
                  }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {imagePreview ? (
                    <Box>
                      <Avatar
                        src={imagePreview}
                        alt="Preview"
                        variant="rounded"
                        sx={{ width: 100, height: 100, mx: 'auto', mb: 1 }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        Click to change image
                      </Typography>
                    </Box>
                  ) : (
                    <Box>
                      <CloudUploadIcon sx={{ fontSize: 48, color: 'grey.400', mb: 1 }} />
                      <Typography variant="body1" color="text.secondary">
                        Click to upload image
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        JPEG, PNG, GIF, WebP (Max 5MB)
                      </Typography>
                    </Box>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleFileChange}
                  />
                </Box>
                {validationErrors.image && (
                  <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
                    {validationErrors.image}
                  </Typography>
                )}
              </Box>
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
              {submitting ? 'Submitting...' : (isEditMode ? 'Update' : 'Submit')}
            </Button>
          </DialogActions>
        </Dialog>

        {/* View Brand Dialog */}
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
              Brand Details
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
            {viewBrand && (
              <Stack spacing={3}>
                {/* Brand Image */}
                <Box sx={{ textAlign: 'center' }}>
                  <Avatar
                    src={viewBrand.image ? getMediaUrl(viewBrand.image) : null}
                    alt={viewBrand.name}
                    variant="rounded"
                    sx={{ width: 120, height: 120, mx: 'auto', mb: 2 }}
                  >
                    <BrandIcon sx={{ fontSize: 60 }} />
                  </Avatar>
                </Box>

                {/* Brand Name */}
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Brand Name
                  </Typography>
                  <Typography variant="h6" fontWeight={600}>
                    {viewBrand.name}
                  </Typography>
                </Box>

                {/* Status */}
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Status
                  </Typography>
                  <Chip
                    label={viewBrand.status}
                    color={viewBrand.status === 'active' ? 'success' : 'error'}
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
                    {viewBrand.logCreatedDate
                      ? new Date(viewBrand.logCreatedDate).toLocaleString()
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
                handleOpenEditDialog(viewBrand);
              }}
              variant="contained"
              startIcon={<EditIcon />}
            >
              Edit Brand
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
              Delete Brand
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
              Are you sure you want to delete <strong>{brandToDelete?.name}</strong>? This action cannot be undone.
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

export default Brands;
