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
  Grid,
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
  Category as CategoryIcon,
  Image as ImageIcon,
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
 * Generate URL-friendly slug from text
 */
const generateSlug = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')           // Replace spaces with -
    .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
    .replace(/\-\-+/g, '-')         // Replace multiple - with single -
    .replace(/^-+/, '')             // Trim - from start of text
    .replace(/-+$/, '');            // Trim - from end of text
};

/**
 * SubCategories Management Component
 * 
 * Manages product/service subCategories with CRUD operations
 * Handles image uploads and emoji icons
 */
const SubCategories = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);


  // Server state
  const [subCategories, setSubCategories] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filteredSubCategories, setFilteredSubCategories] = useState([]);

  // Search and pagination state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Dialog states
  const [openDialog, setOpenDialog] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const [currentSubCategory, setCurrentSubCategory] = useState({
    name: '',
    categoryId: '',
    status: 'active',
    image: null
  });

  const [imagePreview, setImagePreview] = useState(null);

  // Delete confirmation dialog state
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [subCategoryToDelete, setSubCategoryToDelete] = useState(null);

  // View details dialog state
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [viewSubCategory, setViewSubCategory] = useState(null);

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
   * Fetch subCategories on mount
   */

  const fetchCategories = async () => {
    const token = getAuthToken();
    if (!token) return;
    try {
      const response = await axios.post(URLS.GetAllCategories, {}, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.data.success) {
        setCategories(response.data.category || []);
      }
    } catch (err) {
      console.error('Fetch categories error:', err);
    }
  };

  useEffect(() => {
    fetchSubCategories();
    fetchCategories();
  }, []);


  /**
   * Debounced search effect
   */
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSubCategories();
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (statusFilter === 'all') {
      setFilteredSubCategories(subCategories);
    } else {
      setFilteredSubCategories(
        subCategories.filter((cat) => (cat.status || '').toLowerCase() === statusFilter)
      );
    }
    setPage(0);
  }, [subCategories, statusFilter]);

  /**
   * Fetches all subCategories from API
   */
  const fetchSubCategories = async () => {
    const token = getAuthToken();
    if (!token) return;

    setLoading(true);
    setError('');

    try {
      let url = URLS.GetAllSubCategories;
      // Note: Previous components appended query params even for POST in some cases, or handled it.
      // KycVerified: axios.post(url += ?searchQuery=..., { KycStatus: 'verified' })
      // Staff: axios.post(url += ?searchQuery=..., {}, ...)
      // Here it is axios.post(URLS.GetAllSubCategories, {}, ...)
      // So I will append query param to URL.
      if (searchQuery) {
        url += `?searchQuery=${searchQuery}`;
      }

      const response = await axios.post(
        url,
        {}, // Empty body
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          timeout: 10000
        }
      );

      if (response.data.success) {
        setSubCategories(response.data.subCategory || []);
        setFilteredSubCategories(response.data.subCategory || []);
      } else {
        setError(response.data.message || 'Failed to fetch subCategories');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError('Failed to load subCategories');
      }
      console.error('Fetch subCategories error:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Opens Add SubCategory dialog
   */

  const handleOpenAddDialog = () => {
    setCurrentSubCategory({
      name: '',
      categoryId: '',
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
   * Opens Edit SubCategory dialog
   */
  const handleOpenEditDialog = (subCategory) => {
    setCurrentSubCategory({
      id: subCategory._id,
      name: subCategory.name,
      icon: subCategory.icon,
      pictureUrl: subCategory.pictureUrl || '',
      status: subCategory.status,
      image: null
    });

    // Set image preview if exists
    if (subCategory.image) {
      setImagePreview(getMediaUrl(subCategory.image) || null);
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
    setCurrentSubCategory({
      name: '',
      categoryId: '',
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

    setCurrentSubCategory(prev => ({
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

      setCurrentSubCategory(prev => ({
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
   * Validates subCategory form
   */

  const validateSubCategoryForm = () => {
    const errors = {};
    let isValid = true;

    if (!currentSubCategory.name.trim()) {
      errors.name = 'Sub Category name is required';
      isValid = false;
    } else if (currentSubCategory.name.trim().length < 2) {
      errors.name = 'Sub Category name must be at least 2 characters';
      isValid = false;
    }

    if (!currentSubCategory.categoryId) {
      errors.categoryId = 'Category is required';
      isValid = false;
    }

    if (!currentSubCategory.status) {
      errors.status = 'Status is required';
      isValid = false;
    }

    setValidationErrors(errors);
    return isValid;
  };
  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    if (!validateSubCategoryForm()) {
      return;
    }

    const token = getAuthToken();
    if (!token) return;

    setSubmitting(true);

    try {
      // Create FormData for file upload

      const formData = new FormData();
      formData.append('name', currentSubCategory.name.trim());
      formData.append('categoryId', currentSubCategory.categoryId);
      formData.append('status', currentSubCategory.status);


      // Add image if selected
      if (currentSubCategory.image) {
        formData.append('image', currentSubCategory.image);
      }

      let response;
      if (isEditMode) {
        // Edit existing subCategory
        response = await axios.put(
          `${URLS.EditSubCategory}/${currentSubCategory.id}`,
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
        // Add new subCategory
        response = await axios.post(
          URLS.AddSubCategory,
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
        setSuccess(response.data.message || `SubCategory ${isEditMode ? 'updated' : 'added'} successfully`);
        await fetchSubCategories();
        handleCloseDialog();
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(response.data.message || `Failed to ${isEditMode ? 'update' : 'add'} subCategory`);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError(`Failed to ${isEditMode ? 'update' : 'add'} subCategory`);
      }
      console.error('Submit subCategory error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Opens view details dialog
   */
  const handleViewSubCategory = (subCategory) => {
    setViewSubCategory(subCategory);
    setOpenViewDialog(true);
  };

  /**
   * Closes view dialog
   */
  const handleCloseViewDialog = () => {
    setOpenViewDialog(false);
    setViewSubCategory(null);
  };

  /**
   * Opens delete confirmation dialog
   */
  const handleOpenDeleteDialog = (subCategory) => {
    setSubCategoryToDelete(subCategory);
    setError('');
    setSuccess('');
    setOpenDeleteDialog(true);
  };

  /**
   * Closes delete dialog
   */
  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setSubCategoryToDelete(null);
  };

  /**
   * Handles subCategory deletion
   */
  const handleDelete = async () => {
    if (!subCategoryToDelete) return;

    const token = getAuthToken();
    if (!token) return;

    setDeleting(true);
    setError('');

    try {
      const response = await axios.delete(
        `${URLS.DeleteSubCategory}/${subCategoryToDelete._id}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      if (response.data.success) {
        setSuccess(response.data.message || 'SubCategory deleted successfully');
        await fetchSubCategories();
        handleCloseDeleteDialog();
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(response.data.message || 'Failed to delete subCategory');
        handleCloseDeleteDialog();
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError('Failed to delete subCategory');
      }
      console.error('Delete subCategory error:', err);
      handleCloseDeleteDialog();
    } finally {
      setDeleting(false);
    }
  };

  // Calculate pagination
  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredSubCategories.length) : 0;
  const paginatedSubCategories = rowsPerPage > 0
    ? filteredSubCategories.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
    : filteredSubCategories;



  return (
    <PageContainer title="SubCategories" description="Manage subCategories">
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
              SubCategories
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
                SubCategory Management
              </Typography>

              <Stack direction="row" spacing={2} flexWrap="wrap">
                <TextField
                  size="small"
                  placeholder="Search subCategories..."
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

                {hasPermission('Sub-Categories', 'add') && (
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleOpenAddDialog}
                    sx={{ whiteSpace: 'nowrap' }}
                  >
                    Add SubCategory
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

        {/* SubCategories Table */}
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
            <Table sx={{ minWidth: 650 }} aria-label="subCategories table">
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
                  <TableCell>Category</TableCell>
                  <TableCell width="120">Status</TableCell>
                  <TableCell width="200" align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedSubCategories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                      <Typography variant="body1" color="text.secondary">
                        {searchQuery ? `No subCategories found matching "${searchQuery}"` : 'No subCategories found. Click "Add SubCategory" to create one.'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedSubCategories.map((subCategory, index) => (
                    <TableRow
                      key={subCategory._id}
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
                          src={subCategory.image ? getMediaUrl(subCategory.image) : null}
                          alt={subCategory.name}
                          variant="rounded"
                          sx={{ width: 50, height: 50 }}
                        >
                          <CategoryIcon />
                        </Avatar>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body1" fontWeight={600}>
                          {subCategory.name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body1" fontWeight={600} >
                          {subCategory.categoryName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={subCategory.status}
                          color={subCategory.status === 'active' ? 'success' : 'error'}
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
                            <IconButton
                              size="small"
                              color="info"
                              onClick={() => handleViewSubCategory(subCategory)}
                              sx={{
                                '&:hover': { bgcolor: 'info.lighter' }
                              }}
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          {hasPermission('Sub-Categories', 'edit') && (
                            <Tooltip title="Edit SubCategory" arrow>
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleOpenEditDialog(subCategory)}
                                sx={{
                                  '&:hover': { bgcolor: 'primary.lighter' }
                                }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {hasPermission('Sub-Categories', 'delete') && (
                            <Tooltip title="Delete SubCategory" arrow>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleOpenDeleteDialog(subCategory)}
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
                    count={filteredSubCategories.length}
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

        {/* Add/Edit SubCategory Dialog */}
        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="md"
          fullWidth
          aria-labelledby="subCategory-dialog-title"
          PaperProps={{
            sx: { borderRadius: 2 }
          }}
        >
          <DialogTitle id="subCategory-dialog-title">
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h5" fontWeight={600}>
                {isEditMode ? 'Edit SubCategory' : 'Add New SubCategory'}
              </Typography>
              <IconButton onClick={handleCloseDialog} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>

          <DialogContent dividers>
            <Grid container spacing={3} sx={{ mt: 0.5 }}>
              {/* SubCategory Image Upload */}
              <Grid item xs={12} sx={{ textAlign: 'center' }}>
                <Box
                  sx={{
                    display: 'inline-block',
                    position: 'relative'
                  }}
                >
                  <Avatar
                    src={imagePreview}
                    variant="rounded"
                    sx={{
                      width: 150,
                      height: 150,
                      mx: 'auto',
                      mb: 2,
                      border: '4px solid',
                      borderColor: 'divider'
                    }}
                  >
                    <CategoryIcon sx={{ fontSize: 70 }} />
                  </Avatar>
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    id="subCategory-image-upload"
                  />
                  <label htmlFor="subCategory-image-upload">
                    <Button
                      variant="outlined"
                      component="span"
                      startIcon={<CloudUploadIcon />}
                      size="small"
                    >
                      Upload Image
                    </Button>
                  </label>
                  {validationErrors.image && (
                    <FormHelperText error sx={{ textAlign: 'center', mt: 1 }}>
                      {validationErrors.image}
                    </FormHelperText>
                  )}
                  <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1 }}>
                    Recommended: Square image, max 5MB
                  </Typography>
                </Box>
              </Grid>

              {/* Category */}
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth error={!!validationErrors.categoryId} disabled={submitting}>
                  <InputLabel>Category *</InputLabel>
                  <Select
                    name="categoryId"
                    value={currentSubCategory.categoryId}
                    onChange={handleInputChange}
                    label="Category *"
                    MenuProps={{ PaperProps: { style: { maxHeight: 250 } } }}
                  >
                    <MenuItem value=""><em>Select Category</em></MenuItem>
                    {categories.map((cat) => (
                      <MenuItem key={cat._id} value={cat._id}>{cat.name}</MenuItem>
                    ))}
                  </Select>
                  {validationErrors.categoryId && (
                    <FormHelperText>{validationErrors.categoryId}</FormHelperText>
                  )}
                </FormControl>
              </Grid>

              {/* SubCategory Name */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="SubCategory Name"
                  name="name"
                  variant="outlined"
                  value={currentSubCategory.name}
                  onChange={handleInputChange}
                  error={Boolean(validationErrors.name)}
                  helperText={validationErrors.name || 'Enter the subCategory name'}
                  disabled={submitting}
                  required
                  placeholder="e.g., Electronics, Fashion"
                />
              </Grid>

              {/* Status */}
              <Grid item xs={12} sm={6}>
                <FormControl
                  fullWidth
                  error={Boolean(validationErrors.status)}
                  disabled={submitting}
                >
                  <InputLabel>Status *</InputLabel>
                  <Select
                    name="status"
                    value={currentSubCategory.status}
                    onChange={handleInputChange}
                    label="Status *"
                  >
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="inactive">Inactive</MenuItem>
                  </Select>
                  {validationErrors.status && (
                    <FormHelperText>{validationErrors.status}</FormHelperText>
                  )}
                </FormControl>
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
              {submitting ? (isEditMode ? 'Updating...' : 'Submitting...') : (isEditMode ? 'Update' : 'Submit')}
            </Button>
          </DialogActions>
        </Dialog>

        {/* View SubCategory Details Dialog */}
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
                SubCategory Details
              </Typography>
              <IconButton onClick={handleCloseViewDialog} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>

          <DialogContent dividers>
            {viewSubCategory && (
              <Box>
                <Box sx={{ textAlign: 'center', mb: 3 }}>
                  <Avatar
                    src={viewSubCategory.image ? getMediaUrl(viewSubCategory.image) : null}
                    variant="rounded"
                    sx={{
                      width: 120,
                      height: 120,
                      mx: 'auto',
                      mb: 2,
                      border: '4px solid',
                      borderColor: 'divider'
                    }}
                  >
                    <CategoryIcon sx={{ fontSize: 60, color: 'primary.main' }} />
                  </Avatar>
                  <Typography variant="h5" fontWeight={600}>
                    {viewSubCategory.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {viewSubCategory.categoryName}
                  </Typography>
                  <Chip
                    label={viewSubCategory.status}
                    color={viewSubCategory.status === 'active' ? 'success' : 'error'}
                    size="small"
                    sx={{ mt: 1.5, textTransform: 'capitalize' }}
                  />
                </Box>

                <Stack spacing={2}>

                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Created Date
                    </Typography>
                    <Typography variant="body2">
                      {new Date(viewSubCategory.logCreatedDate).toLocaleString()}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Last Modified
                    </Typography>
                    <Typography variant="body2">
                      {new Date(viewSubCategory.logModifiedDate).toLocaleString()}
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
              Are you sure you want to delete the subCategory{' '}
              <strong>"{subCategoryToDelete?.name}"</strong>?
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              This action cannot be undone and may affect related items.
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

export default SubCategories;
