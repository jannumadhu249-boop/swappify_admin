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
  Person as PersonIcon,
  FormatQuote as QuoteIcon,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import axios from 'axios';

// components
import PageContainer from 'src/components/container/PageContainer';
import { URLS } from '../../Url';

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
 * Testimonials Management Component
 * 
 * Manages customer testimonials with CRUD operations
 * Handles image uploads using FormData
 */
const Testimonials = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Server state
  const [testimonials, setTestimonials] = useState([]);
  const [filteredTestimonials, setFilteredTestimonials] = useState([]);

  // Search and pagination state
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Dialog states
  const [openDialog, setOpenDialog] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState({
    name: '',
    designation: '',
    content: '',
    image: null
  });
  const [imagePreview, setImagePreview] = useState(null);

  // Delete confirmation dialog state
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [testimonialToDelete, setTestimonialToDelete] = useState(null);

  // View details dialog state
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [viewTestimonial, setViewTestimonial] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);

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
   * Fetch testimonials on mount
   */
  useEffect(() => {
    fetchTestimonials();
  }, []);

  /**
   * Filter testimonials when search query changes
   */
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredTestimonials(testimonials);
    } else {
      const filtered = testimonials.filter(testimonial =>
        testimonial.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        testimonial.designation.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredTestimonials(filtered);
    }
    setPage(0);
  }, [searchQuery, testimonials]);

  /**
   * Fetches all testimonials from API
   */
  const fetchTestimonials = async () => {
    const token = getAuthToken();
    if (!token) return;

    setLoading(true);
    setError('');

    try {
      const response = await axios.post(
        URLS.GetAllTestimonials,
        {}, // Empty body
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          timeout: 10000
        }
      );

      if (response.data.success) {
        setTestimonials(response.data.testimonials || []);
        setFilteredTestimonials(response.data.testimonials || []);
      } else {
        setError(response.data.message || 'Failed to fetch testimonials');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError('Failed to load testimonials');
      }
      console.error('Fetch testimonials error:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Opens Add Testimonial dialog
   */
  const handleOpenAddDialog = () => {
    setCurrentTestimonial({
      name: '',
      designation: '',
      content: '',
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
   * Opens Edit Testimonial dialog and fetches fresh details by ID
   */
  const handleOpenEditDialog = async (testimonial) => {
    setCurrentTestimonial({
      id: testimonial._id,
      name: testimonial.name || '',
      designation: testimonial.designation || '',
      content: testimonial.description || testimonial.content || '',
      image: null
    });

    // Set image preview if exists
    if (testimonial.image) {
      setImagePreview(`${URLS.BASE_URL}/${testimonial.image}`);
    } else {
      setImagePreview(null);
    }

    setValidationErrors({});
    setError('');
    setSuccess('');
    setIsEditMode(true);
    setOpenDialog(true);

    const token = getAuthToken();
    if (!token) return;

    try {
      const response = await axios.post(
        `${URLS.GetTestimonialById}/${testimonial._id}`,
        {},
        {
          headers: {
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      if (response.data.success && response.data.testimonial) {
        const item = response.data.testimonial;
        setCurrentTestimonial(prev => ({
          ...prev,
          name: item.name || prev.name,
          designation: item.designation || prev.designation,
          content: item.description || item.content || prev.content
        }));
        if (item.image) {
          setImagePreview(`${URLS.BASE_URL}/${item.image}`);
        }
      }
    } catch (err) {
      console.error('Fetch testimonial details for edit error:', err);
    }
  };

  /**
   * Closes Add/Edit dialog
   */
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setCurrentTestimonial({
      name: '',
      designation: '',
      content: '',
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

    setCurrentTestimonial(prev => ({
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

      setCurrentTestimonial(prev => ({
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
   * Validates testimonial form
   */
  const validateTestimonialForm = () => {
    const errors = {};
    let isValid = true;

    // Name validation
    if (!currentTestimonial.name.trim()) {
      errors.name = 'Name is required';
      isValid = false;
    } else if (currentTestimonial.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
      isValid = false;
    }

    // Designation validation
    if (!currentTestimonial.designation.trim()) {
      errors.designation = 'Designation is required';
      isValid = false;
    }

    // Content validation (only required for add mode)
    if (!isEditMode && !currentTestimonial.content.trim()) {
      errors.content = 'Testimonial content is required';
      isValid = false;
    }

    setValidationErrors(errors);
    return isValid;
  };

  /**
   * Handles form submission (Add/Edit Testimonial)
   */
  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    if (!validateTestimonialForm()) {
      return;
    }

    const token = getAuthToken();
    if (!token) return;

    setSubmitting(true);

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('name', currentTestimonial.name.trim());
      formData.append('designation', currentTestimonial.designation.trim());

      // Send description and content for compatibility
      if (currentTestimonial.content && currentTestimonial.content.trim()) {
        formData.append('description', currentTestimonial.content.trim());
        formData.append('content', currentTestimonial.content.trim());
      }

      // Add image if selected
      if (currentTestimonial.image) {
        formData.append('image', currentTestimonial.image);
      }

      let response;
      if (isEditMode) {
        // Edit existing testimonial
        response = await axios.put(
          `${URLS.EditTestimonial}/${currentTestimonial.id}`,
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
        // Add new testimonial
        response = await axios.post(
          URLS.AddTestimonial,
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
        setSuccess(response.data.message || `Testimonial ${isEditMode ? 'updated' : 'added'} successfully`);
        await fetchTestimonials();
        handleCloseDialog();
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(response.data.message || `Failed to ${isEditMode ? 'update' : 'add'} testimonial`);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError(`Failed to ${isEditMode ? 'update' : 'add'} testimonial`);
      }
      console.error('Submit testimonial error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Opens view details dialog and fetches fresh details by ID
   */
  const handleViewTestimonial = async (testimonial) => {
    setViewTestimonial(testimonial);
    setOpenViewDialog(true);
    setViewLoading(true);

    const token = getAuthToken();
    if (!token) {
      setViewLoading(false);
      return;
    }

    try {
      const response = await axios.post(
        `${URLS.GetTestimonialById}/${testimonial._id}`,
        {},
        {
          headers: {
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      if (response.data.success && response.data.testimonial) {
        setViewTestimonial(response.data.testimonial);
      }
    } catch (err) {
      console.error('Fetch testimonial by ID error:', err);
    } finally {
      setViewLoading(false);
    }
  };

  /**
   * Closes view dialog
   */
  const handleCloseViewDialog = () => {
    setOpenViewDialog(false);
    setViewTestimonial(null);
    setViewLoading(false);
  };

  /**
   * Opens delete confirmation dialog
   */
  const handleOpenDeleteDialog = (testimonial) => {
    setTestimonialToDelete(testimonial);
    setError('');
    setSuccess('');
    setOpenDeleteDialog(true);
  };

  /**
   * Closes delete dialog
   */
  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setTestimonialToDelete(null);
  };

  /**
   * Handles testimonial deletion
   */
  const handleDelete = async () => {
    if (!testimonialToDelete) return;

    const token = getAuthToken();
    if (!token) return;

    setDeleting(true);
    setError('');

    try {
      const response = await axios.delete(
        `${URLS.DeleteTestimonial}/${testimonialToDelete._id}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      if (response.data.success) {
        setSuccess(response.data.message || 'Testimonial deleted successfully');
        await fetchTestimonials();
        handleCloseDeleteDialog();
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(response.data.message || 'Failed to delete testimonial');
        handleCloseDeleteDialog();
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError('Failed to delete testimonial');
      }
      console.error('Delete testimonial error:', err);
      handleCloseDeleteDialog();
    } finally {
      setDeleting(false);
    }
  };

  // Calculate pagination
  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredTestimonials.length) : 0;
  const paginatedTestimonials = rowsPerPage > 0
    ? filteredTestimonials.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
    : filteredTestimonials;

  // Loading state
  if (loading) {
    return (
      <PageContainer title="Testimonials" description="Manage testimonials">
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
    <PageContainer title="Testimonials" description="Manage testimonials">
      <Box sx={{ bgcolor: 'grey.50', minHeight: '100vh', py: 3 }}>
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
              Testimonials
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
                Testimonials Management
              </Typography>

              <Stack direction="row" spacing={2} flexWrap="wrap">
                <TextField
                  size="small"
                  placeholder="Search testimonials..."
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
                  Add Testimonial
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

        {/* Testimonials Table */}
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Table sx={{ minWidth: 650 }} aria-label="testimonials table">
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
                <TableCell>Designation</TableCell>
                <TableCell width="120">Status</TableCell>
                <TableCell width="200" align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedTestimonials.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                    <Typography variant="body1" color="text.secondary">
                      {searchQuery ? `No testimonials found matching "${searchQuery}"` : 'No testimonials found. Click "Add Testimonial" to create one.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedTestimonials.map((testimonial, index) => (
                  <TableRow
                    key={testimonial._id}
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
                        src={testimonial.image ? `${URLS.BASE_URL}/${testimonial.image}` : null}
                        alt={testimonial.name}
                        sx={{ width: 40, height: 40 }}
                      >
                        <PersonIcon />
                      </Avatar>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body1" fontWeight={600}>
                        {testimonial.name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {testimonial.designation}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={testimonial.status}
                        color={testimonial.status === 'active' ? 'success' : 'error'}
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
                            onClick={() => handleViewTestimonial(testimonial)}
                            sx={{
                              '&:hover': { bgcolor: 'info.lighter' }
                            }}
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit Testimonial" arrow>
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleOpenEditDialog(testimonial)}
                            sx={{
                              '&:hover': { bgcolor: 'primary.lighter' }
                            }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Testimonial" arrow>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleOpenDeleteDialog(testimonial)}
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
                  <TableCell colSpan={6} />
                </TableRow>
              )}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TablePagination
                  rowsPerPageOptions={[5, 10, 25, { label: 'All', value: -1 }]}
                  colSpan={6}
                  count={filteredTestimonials.length}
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

        {/* Add/Edit Testimonial Dialog */}
        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="md"
          fullWidth
          aria-labelledby="testimonial-dialog-title"
          PaperProps={{
            sx: { borderRadius: 2 }
          }}
        >
          <DialogTitle id="testimonial-dialog-title">
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h5" fontWeight={600}>
                {isEditMode ? 'Edit Testimonial' : 'Add New Testimonial'}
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
                    position: 'relative'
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
                    id="testimonial-image-upload"
                  />
                  <label htmlFor="testimonial-image-upload">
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
                  <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1 }}>
                    Recommended: Square image, max 5MB
                  </Typography>
                </Box>
              </Grid>

              {/* Name */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Full Name"
                  name="name"
                  variant="outlined"
                  value={currentTestimonial.name}
                  onChange={handleInputChange}
                  error={Boolean(validationErrors.name)}
                  helperText={validationErrors.name}
                  disabled={submitting}
                  required
                  placeholder="e.g., John Doe"
                />
              </Grid>

              {/* Designation */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Designation"
                  name="designation"
                  variant="outlined"
                  value={currentTestimonial.designation}
                  onChange={handleInputChange}
                  error={Boolean(validationErrors.designation)}
                  helperText={validationErrors.designation}
                  disabled={submitting}
                  required
                  placeholder="e.g., CEO, Manager, Customer"
                />
              </Grid>

              {/* Content / Description */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Testimonial Content / Description"
                  name="content"
                  variant="outlined"
                  multiline
                  rows={4}
                  value={currentTestimonial.content}
                  onChange={handleInputChange}
                  error={Boolean(validationErrors.content)}
                  helperText={validationErrors.content || 'Share the customer feedback or testimonial statement'}
                  disabled={submitting}
                  required={!isEditMode}
                  placeholder="Write customer feedback or testimonial description here..."
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1 }}>
                        <QuoteIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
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
              {submitting ? (isEditMode ? 'Updating...' : 'Adding...') : (isEditMode ? 'Update Testimonial' : 'Add Testimonial')}
            </Button>
          </DialogActions>
        </Dialog>

        {/* View Testimonial Details Dialog */}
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
                Testimonial Details
              </Typography>
              <IconButton onClick={handleCloseViewDialog} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>

          <DialogContent dividers>
            {viewLoading ? (
              <Box display="flex" flexDirection="column" justifyContent="center" alignItems="center" py={6}>
                <CircularProgress size={44} sx={{ mb: 2 }} />
                <Typography variant="body2" color="text.secondary">
                  Loading testimonial details...
                </Typography>
              </Box>
            ) : viewTestimonial ? (
              <Box>
                <Box sx={{ textAlign: 'center', mb: 3 }}>
                  <Avatar
                    src={viewTestimonial.image ? `${URLS.BASE_URL}/${viewTestimonial.image}` : null}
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
                    {viewTestimonial.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {viewTestimonial.designation}
                  </Typography>
                  <Chip
                    label={viewTestimonial.status}
                    color={viewTestimonial.status === 'active' ? 'success' : 'error'}
                    size="small"
                    sx={{ textTransform: 'capitalize' }}
                  />
                </Box>

                <Stack spacing={2}>
                  {(viewTestimonial.description || viewTestimonial.content) && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Testimonial Content / Description
                      </Typography>
                      <Paper
                        sx={{
                          p: 2,
                          mt: 1,
                          bgcolor: 'grey.50',
                          position: 'relative',
                          borderLeft: '4px solid',
                          borderColor: 'primary.main'
                        }}
                      >
                        <QuoteIcon
                          sx={{
                            position: 'absolute',
                            top: 8,
                            left: 8,
                            opacity: 0.1,
                            fontSize: 40
                          }}
                        />
                        <Typography variant="body1" sx={{ fontStyle: 'italic', position: 'relative', zIndex: 1 }}>
                          "{viewTestimonial.description || viewTestimonial.content}"
                        </Typography>
                      </Paper>
                    </Box>
                  )}

                  {viewTestimonial._id && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Testimonial ID
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 0.5, fontFamily: 'monospace', color: 'text.secondary' }}>
                        {viewTestimonial._id}
                      </Typography>
                    </Box>
                  )}

                  {viewTestimonial.logCreatedDate && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Created Date
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 0.5 }}>
                        {new Date(viewTestimonial.logCreatedDate).toLocaleString()}
                      </Typography>
                    </Box>
                  )}

                  {viewTestimonial.logModifiedDate && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Last Modified
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 0.5 }}>
                        {new Date(viewTestimonial.logModifiedDate).toLocaleString()}
                      </Typography>
                    </Box>
                  )}
                </Stack>
              </Box>
            ) : null}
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
              Are you sure you want to delete the testimonial from{' '}
              <strong>"{testimonialToDelete?.name}"</strong>?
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

export default Testimonials;
