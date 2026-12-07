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
 * Categories Management Component
 * 
 * Manages product/service categories with CRUD operations
 * Handles image uploads and emoji icons
 */
const Categories = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Server state
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);

  // Search, status filter, and pagination state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Dialog states
  const [openDialog, setOpenDialog] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentCategory, setCurrentCategory] = useState({
    name: '',
    icon: '',
    pictureUrl: '',
    status: 'active',
    image: null
  });
  const [imagePreview, setImagePreview] = useState(null);

  // Delete confirmation dialog state
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  // View details dialog state
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [viewCategory, setViewCategory] = useState(null);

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
   * Fetch categories on mount
   */
  useEffect(() => {
    fetchCategories();
  }, []);

  /**
   * Debounced search effect
   */
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCategories();
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (statusFilter === 'all') {
      setFilteredCategories(categories);
    } else {
      setFilteredCategories(
        categories.filter((cat) => (cat.status || '').toLowerCase() === statusFilter)
      );
    }
    setPage(0);
  }, [categories, statusFilter]);

  /**
   * Fetches all categories from API
   */
  const fetchCategories = async () => {
    const token = getAuthToken();
    if (!token) return;

    setLoading(true);
    setError('');

    try {
      let url = URLS.GetAllCategories;
      // Note: Previous components appended query params even for POST in some cases, or handled it.
      // KycVerified: axios.post(url += ?searchQuery=..., { KycStatus: 'verified' })
      // Staff: axios.post(url += ?searchQuery=..., {}, ...)
      // Here it is axios.post(URLS.GetAllCategories, {}, ...)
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
        setCategories(response.data.category || []);
        setFilteredCategories(response.data.category || []);
      } else {
        setError(response.data.message || 'Failed to fetch categories');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError('Failed to load categories');
      }
      console.error('Fetch categories error:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Opens Add Category dialog
   */
  const handleOpenAddDialog = () => {
    setCurrentCategory({
      name: '',
      icon: '',
      pictureUrl: '',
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
   * Opens Edit Category dialog
   */
  const handleOpenEditDialog = (category) => {
    setCurrentCategory({
      id: category._id,
      name: category.name || '',
      icon: category.icon || '',
      pictureUrl: category.pictureUrl || '',
      status: category.status || 'active',
      image: null
    });

    // Set image preview if exists
    if (category.image) {
      setImagePreview(getMediaUrl(category.image) || null);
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
    setCurrentCategory({
      name: '',
      icon: '',
      pictureUrl: '',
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

    setCurrentCategory(prev => ({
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

      setCurrentCategory(prev => ({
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
   * Validates category form
   */
  const validateCategoryForm = () => {
    const errors = {};
    let isValid = true;

    // Name validation
    if (!(currentCategory.name || '').trim()) {
      errors.name = 'Category name is required';
      isValid = false;
    } else if ((currentCategory.name || '').trim().length < 2) {
      errors.name = 'Category name must be at least 2 characters';
      isValid = false;
    }

    // Icon validation
    // if (!currentCategory.icon.trim()) {
    //   errors.icon = 'Icon is required';
    //   isValid = false;
    // }

    // Picture URL validation (optional but validate format if provided)
    if ((currentCategory.pictureUrl || '').trim().length > 500) {
      errors.pictureUrl = 'Picture URL is too long';
      isValid = false;
    }

    // Status validation
    if (!currentCategory.status) {
      errors.status = 'Status is required';
      isValid = false;
    }

    setValidationErrors(errors);
    return isValid;
  };

  /**
   * Handles form submission (Add/Edit Category)
   */
  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    if (!validateCategoryForm()) {
      return;
    }

    const token = getAuthToken();
    if (!token) return;

    setSubmitting(true);

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('name', (currentCategory.name || '').trim());
      formData.append('icon', (currentCategory.icon || '').trim());
      formData.append('pictureUrl', (currentCategory.pictureUrl || '').trim());
      formData.append('status', currentCategory.status || 'active');

      // Add image file if selected (File object, not string)
      if (currentCategory.image && currentCategory.image instanceof File) {
        formData.append('image', currentCategory.image);
      }

      let response;
      if (isEditMode) {
        // Edit existing category
        response = await axios.put(
          `${URLS.EditCategory}/${currentCategory.id}`,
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
        // Add new category
        response = await axios.post(
          URLS.AddCategory,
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
        setSuccess(response.data.message || `Category ${isEditMode ? 'updated' : 'added'} successfully`);
        await fetchCategories();
        handleCloseDialog();
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(response.data.message || `Failed to ${isEditMode ? 'update' : 'add'} category`);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError(`Failed to ${isEditMode ? 'update' : 'add'} category`);
      }
      console.error('Submit category error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Opens view details dialog
   */
  const handleViewCategory = (category) => {
    setViewCategory(category);
    setOpenViewDialog(true);
  };

  /**
   * Closes view dialog
   */
  const handleCloseViewDialog = () => {
    setOpenViewDialog(false);
    setViewCategory(null);
  };

  /**
   * Opens delete confirmation dialog
   */
  const handleOpenDeleteDialog = (category) => {
    setCategoryToDelete(category);
    setError('');
    setSuccess('');
    setOpenDeleteDialog(true);
  };

  /**
   * Closes delete dialog
   */
  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setCategoryToDelete(null);
  };

  /**
   * Handles category deletion
   */
  const handleDelete = async () => {
    if (!categoryToDelete) return;

    const token = getAuthToken();
    if (!token) return;

    setDeleting(true);
    setError('');

    try {
      const response = await axios.delete(
        `${URLS.DeleteCategory}/${categoryToDelete._id}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      if (response.data.success) {
        setSuccess(response.data.message || 'Category deleted successfully');
        await fetchCategories();
        handleCloseDeleteDialog();
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(response.data.message || 'Failed to delete category');
        handleCloseDeleteDialog();
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError('Failed to delete category');
      }
      console.error('Delete category error:', err);
      handleCloseDeleteDialog();
    } finally {
      setDeleting(false);
    }
  };

  // Calculate pagination
  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredCategories.length) : 0;
  const paginatedCategories = rowsPerPage > 0
    ? filteredCategories.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
    : filteredCategories;



  return (
    <PageContainer title="Categories" description="Manage categories">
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
              Categories
            </Typography>
          </Breadcrumbs>
        </Box>

        {/* Header Card */}
        <Card
          elevation={0}
          sx={{
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
            mb: 2.5,
            boxShadow: '0 4px 20px rgba(15, 23, 42, 0.04)',
          }}
        >
          <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
              <Box>
                <Typography variant="h4" fontWeight={700}>
                  Category Management
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Organize product categories, icons, and active visibility.
                </Typography>
              </Box>

              <Stack direction="row" spacing={1.5} flexWrap="wrap" alignItems="center">
                <TextField
                  size="small"
                  placeholder="Search categories..."
                  variant="outlined"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  sx={{
                    minWidth: { xs: '100%', sm: 230 },
                    '& .MuiOutlinedInput-root': {
                      bgcolor: 'background.paper',
                      borderRadius: 2,
                    },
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

                {hasPermission('Categories', 'add') && (
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleOpenAddDialog}
                    sx={{ whiteSpace: 'nowrap', borderRadius: 2, px: 2.25, py: 0.9, fontWeight: 600 }}
                  >
                    Add Category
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

        {/* Categories Table */}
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
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: '0 4px 20px rgba(15, 23, 42, 0.04)',
              overflow: 'hidden',
            }}
          >
            <Table sx={{ minWidth: 650 }} aria-label="categories table">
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
                  <TableCell width="200" align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedCategories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                      <Typography variant="body1" color="text.secondary">
                        {searchQuery ? `No categories found matching "${searchQuery}"` : 'No categories found. Click "Add Category" to create one.'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedCategories.map((category, index) => (
                    <TableRow
                      key={category._id}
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
                          src={category.image ? getMediaUrl(category.image) : null}
                          alt={category.name}
                          variant="rounded"
                          sx={{ width: 50, height: 50 }}
                        >
                          <ImageIcon />
                        </Avatar>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body1" fontWeight={600}>
                          {category.name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={category.status}
                          color={category.status === 'active' ? 'success' : 'error'}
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
                              onClick={() => handleViewCategory(category)}
                              sx={{
                                '&:hover': { bgcolor: 'info.lighter' }
                              }}
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          {hasPermission('Categories', 'edit') && (
                            <Tooltip title="Edit Category" arrow>
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleOpenEditDialog(category)}
                                sx={{
                                  '&:hover': { bgcolor: 'primary.lighter' }
                                }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {hasPermission('Categories', 'delete') && (
                            <Tooltip title="Delete Category" arrow>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleOpenDeleteDialog(category)}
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
                    <TableCell colSpan={5} />
                  </TableRow>
                )}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TablePagination
                    rowsPerPageOptions={[5, 10, 25, { label: 'All', value: -1 }]}
                    colSpan={5}
                    count={filteredCategories.length}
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

        {/* Add/Edit Category Dialog */}
        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="md"
          fullWidth
          aria-labelledby="category-dialog-title"
          PaperProps={{
            sx: { borderRadius: 2 }
          }}
        >
          <DialogTitle id="category-dialog-title">
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h5" fontWeight={600}>
                {isEditMode ? 'Edit Category' : 'Add New Category'}
              </Typography>
              <IconButton onClick={handleCloseDialog} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>

          <DialogContent dividers>
            <Grid container spacing={3} sx={{ mt: 0.5 }}>
              {/* Category Image Upload */}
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
                    id="category-image-upload"
                  />
                  <label htmlFor="category-image-upload">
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

              {/* Category Name */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Category Name"
                  name="name"
                  variant="outlined"
                  value={currentCategory.name}
                  onChange={handleInputChange}
                  error={Boolean(validationErrors.name)}
                  helperText={validationErrors.name || 'Enter the category name'}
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
                    value={currentCategory.status}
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

              {/* Picture URL */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Picture URL (Optional)"
                  name="pictureUrl"
                  variant="outlined"
                  value={currentCategory.pictureUrl}
                  onChange={handleInputChange}
                  error={Boolean(validationErrors.pictureUrl)}
                  helperText={validationErrors.pictureUrl || 'External image URL or description'}
                  disabled={submitting}
                  placeholder="e.g., https://example.com/image.jpg or description"
                  multiline
                  rows={2}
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
              {submitting ? (isEditMode ? 'Updating...' : 'Submitting...') : (isEditMode ? 'Update' : 'Submit')}
            </Button>
          </DialogActions>
        </Dialog>

        {/* View Category Details Dialog */}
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
                Category Details
              </Typography>
              <IconButton onClick={handleCloseViewDialog} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>

          <DialogContent dividers>
            {viewCategory && (
              <Box>
                <Box sx={{ textAlign: 'center', mb: 3 }}>
                  <Avatar
                    src={viewCategory.image ? getMediaUrl(viewCategory.image) : null}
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
                    <Typography variant="h1">{viewCategory.icon}</Typography>
                  </Avatar>
                  <Typography variant="h5" fontWeight={600}>
                    {viewCategory.name}
                  </Typography>
                  <Chip
                    label={viewCategory.status}
                    color={viewCategory.status === 'active' ? 'success' : 'error'}
                    size="small"
                    sx={{ mt: 1, textTransform: 'capitalize' }}
                  />
                </Box>

                <Stack spacing={2}>

                  {viewCategory.pictureUrl && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Picture URL
                      </Typography>
                      <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                        {viewCategory.pictureUrl}
                      </Typography>
                    </Box>
                  )}

                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Created Date
                    </Typography>
                    <Typography variant="body2">
                      {new Date(viewCategory.logCreatedDate).toLocaleString()}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Last Modified
                    </Typography>
                    <Typography variant="body2">
                      {new Date(viewCategory.logModifiedDate).toLocaleString()}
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
              Are you sure you want to delete the category{' '}
              <strong>"{categoryToDelete?.name}"</strong>?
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

export default Categories;
