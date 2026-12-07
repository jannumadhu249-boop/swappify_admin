import React, { useState, useEffect, useCallback } from 'react';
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
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
} from '@mui/material';
import {
  Add as AddIcon,
  Close as CloseIcon,
  Search as SearchIcon,
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  FirstPage as FirstPageIcon,
  KeyboardArrowLeft,
  KeyboardArrowRight,
  LastPage as LastPageIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import {
  IconEye,
  IconEdit,
  IconTrash,
  IconExternalLink,
} from '@tabler/icons-react';
import { useTheme } from '@mui/material/styles';
import axios from 'axios';

import PageContainer from 'src/components/container/PageContainer';
import StyledIconButton from 'src/components/shared/StyledIconButton';
import { URLS } from '../../Url';
import { hasPermission } from 'src/utils/permissions';

const STORAGE_KEYS = {
  VALUES: 'bydho_specification_values',
};

function TablePaginationActions(props) {
  const theme = useTheme();
  const { count, page, rowsPerPage, onPageChange } = props;

  return (
    <Box sx={{ flexShrink: 0, ml: 2.5 }}>
      <IconButton onClick={(e) => onPageChange(e, 0)} disabled={page === 0} aria-label="first page">
        {theme.direction === 'rtl' ? <LastPageIcon /> : <FirstPageIcon />}
      </IconButton>
      <IconButton onClick={(e) => onPageChange(e, page - 1)} disabled={page === 0} aria-label="previous page">
        {theme.direction === 'rtl' ? <KeyboardArrowRight /> : <KeyboardArrowLeft />}
      </IconButton>
      <IconButton
        onClick={(e) => onPageChange(e, page + 1)}
        disabled={page >= Math.ceil(count / rowsPerPage) - 1}
        aria-label="next page"
      >
        {theme.direction === 'rtl' ? <KeyboardArrowLeft /> : <KeyboardArrowRight />}
      </IconButton>
      <IconButton
        onClick={(e) => onPageChange(e, Math.max(0, Math.ceil(count / rowsPerPage) - 1))}
        disabled={page >= Math.ceil(count / rowsPerPage) - 1}
        aria-label="last page"
      >
        {theme.direction === 'rtl' ? <FirstPageIcon /> : <LastPageIcon />}
      </IconButton>
    </Box>
  );
}

const emptyFormState = {
  name: '',
  categoryId: '',
  subCategoryId: '',
  status: 'active',
};

/**
 * Specifications Management Component
 *
 * Step 1 of the Specifications flow:
 * Defines product specification attributes (e.g., Color, RAM, Size),
 * links them to Categories/SubCategories, and connects to Specifications Values.
 */
const Specifications = () => {
  const navigate = useNavigate();

  // Data state
  const [specifications, setSpecifications] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [specValues, setSpecValues] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Add/Edit Dialog state
  const [openDialog, setOpenDialog] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyFormState);
  const [validationErrors, setValidationErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // View & Delete Dialog state
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [viewSpec, setViewSpec] = useState(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [specToDelete, setSpecToDelete] = useState(null);

  // Feedback alerts
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const getAuthToken = useCallback(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/auth/login', { replace: true });
      return null;
    }
    return token;
  }, [navigate]);

  const loadStoredValues = useCallback(() => {
    try {
      const savedVals = localStorage.getItem(STORAGE_KEYS.VALUES);
      if (savedVals) {
        setSpecValues(JSON.parse(savedVals));
      }
    } catch (err) {
      console.error('Error loading specification values from storage:', err);
    }
  }, []);

  const fetchCategoriesAndSubCategories = useCallback(async () => {
    const token = getAuthToken();
    if (!token) return;

    try {
      const [catRes, subRes] = await Promise.allSettled([
        axios.post(
          URLS.GetAllCategories,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
            timeout: 8000,
          }
        ),
        axios.post(
          URLS.GetAllSubCategories,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
            timeout: 8000,
          }
        ),
      ]);

      if (catRes.status === 'fulfilled') {
        const fetchedCats = catRes.value?.data?.category || catRes.value?.data?.categories;
        if (Array.isArray(fetchedCats)) {
          setCategories(fetchedCats);
        }
      }
      if (subRes.status === 'fulfilled') {
        const fetchedSubs = subRes.value?.data?.subCategory || subRes.value?.data?.subCategories;
        if (Array.isArray(fetchedSubs)) {
          setSubCategories(fetchedSubs);
        }
      }
    } catch (err) {
      console.error('Failed to fetch categories/subcategories:', err);
    }
  }, [getAuthToken]);

  const fetchSpecifications = useCallback(async () => {
    const token = getAuthToken();
    if (!token) return;

    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) {
        params.append('searchQuery', searchQuery.trim());
      }
      if (categoryFilter !== 'all') {
        params.append('categoryId', categoryFilter);
      }
      if (statusFilter !== 'all') {
        params.append('status', statusFilter);
      }
      params.append('page', String(page + 1));
      params.append('limit', String(rowsPerPage > 0 ? rowsPerPage : 1000));

      const url = `${URLS.GetSpecifications}?${params.toString()}`;
      const response = await axios.post(
        url,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 10000,
        }
      );

      if (response.data?.success) {
        const list = response.data.specification || [];
        setSpecifications(list);
        setTotalCount(response.data.total ?? list.length);
      } else {
        setError(response.data?.message || 'Failed to fetch specifications');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError(err.response?.data?.message || 'Failed to load specifications');
      }
      console.error('Fetch specifications error:', err);
    } finally {
      setLoading(false);
    }
  }, [getAuthToken, searchQuery, categoryFilter, statusFilter, page, rowsPerPage, navigate]);

  useEffect(() => {
    loadStoredValues();
    fetchCategoriesAndSubCategories();
  }, [loadStoredValues, fetchCategoriesAndSubCategories]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSpecifications();
    }, 400);

    return () => clearTimeout(timer);
  }, [fetchSpecifications]);

  const getValuesForSpec = (specId) =>
    specValues.filter((v) => v.specificationId === specId);

  // Available subcategories for selected category in form
  const editingSpec = isEditMode ? specifications.find((s) => s._id === editingId) : null;
  const selectedCategoryObj = categories.find((c) => c._id === formData.categoryId);
  const getSubCategoryParentId = (sub) =>
    (typeof sub.categoryId === 'object' ? sub.categoryId?._id : sub.categoryId) ||
    (typeof sub.category === 'object' ? sub.category?._id : sub.category) ||
    '';

  const availableSubCategories = formData.categoryId
    ? subCategories.filter((sub) => {
        const subCatId = getSubCategoryParentId(sub);
        if (subCatId) return subCatId === formData.categoryId;
        if (sub.categoryName && selectedCategoryObj?.name) {
          return sub.categoryName.toLowerCase() === selectedCategoryObj.name.toLowerCase();
        }
        return false;
      })
    : subCategories;

  // Handlers
  const handleOpenAddDialog = () => {
    setIsEditMode(false);
    setEditingId(null);
    setFormData(emptyFormState);
    setValidationErrors({});
    setOpenDialog(true);
  };

  const handleOpenEditDialog = (spec) => {
    setIsEditMode(true);
    setEditingId(spec._id);

    const rawCatId =
      (typeof spec.categoryId === 'object' ? spec.categoryId?._id : spec.categoryId) || '';
    const rawSubId =
      (typeof spec.subCategoryId === 'object' ? spec.subCategoryId?._id : spec.subCategoryId) || '';

    const matchedCategory =
      categories.find((c) => c._id === rawCatId) ||
      categories.find(
        (c) => spec.categoryName && c.name?.toLowerCase() === spec.categoryName.toLowerCase()
      );
    const resolvedCategoryId = matchedCategory?._id || rawCatId;

    const matchedSubCategory =
      subCategories.find((s) => s._id === rawSubId) ||
      subCategories.find(
        (s) => spec.subCategoryName && s.name?.toLowerCase() === spec.subCategoryName.toLowerCase()
      );
    const resolvedSubCategoryId = matchedSubCategory?._id || rawSubId;

    setFormData({
      name: spec.name || '',
      categoryId: resolvedCategoryId,
      subCategoryId: resolvedSubCategoryId,
      status: spec.status || 'active',
    });
    setValidationErrors({});
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setFormData(emptyFormState);
    setValidationErrors({});
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'categoryId') {
        next.subCategoryId = '';
      } else if (name === 'subCategoryId' && value && !prev.categoryId) {
        const chosenSub = subCategories.find((s) => s._id === value);
        const parentCatId = chosenSub ? getSubCategoryParentId(chosenSub) : '';
        if (parentCatId) {
          next.categoryId = parentCatId;
        } else if (chosenSub?.categoryName) {
          const catByName = categories.find(
            (c) => c.name?.toLowerCase() === chosenSub.categoryName.toLowerCase()
          );
          if (catByName) next.categoryId = catByName._id;
        }
      }
      return next;
    });
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = 'Specification name is required';
    }
    if (!formData.categoryId) {
      errors.categoryId = 'Please select a category';
    }
    const duplicate = specifications.some((s) => {
      const existingCatId = typeof s.categoryId === 'object' ? s.categoryId?._id : s.categoryId;
      return (
        s._id !== editingId &&
        s.name?.trim().toLowerCase() === formData.name.trim().toLowerCase() &&
        existingCatId === formData.categoryId
      );
    });
    if (duplicate) {
      errors.name = 'A specification with this name already exists in the selected category';
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    const token = getAuthToken();
    if (!token) return;

    setSubmitting(true);
    setError('');

    const selectedCat = categories.find((c) => c._id === formData.categoryId);
    const selectedSub = subCategories.find((s) => s._id === formData.subCategoryId);
    const trimmedName = formData.name.trim();

    if (isEditMode) {
      const updated = specifications.map((spec) =>
        spec._id === editingId
          ? {
              ...spec,
              name: trimmedName,
              categoryId: selectedCat ? { _id: selectedCat._id, name: selectedCat.name } : formData.categoryId,
              categoryName: selectedCat?.name || spec.categoryName,
              subCategoryId: selectedSub ? { _id: selectedSub._id, name: selectedSub.name } : formData.subCategoryId || '',
              subCategoryName: selectedSub?.name || '',
              status: formData.status,
            }
          : spec
      );
      setSpecifications(updated);
      setSuccess('Specification updated successfully');
      setSubmitting(false);
      handleCloseDialog();
      setTimeout(() => setSuccess(''), 4000);
      return;
    }

    try {
      const payload = {
        name: trimmedName,
        categoryId: formData.categoryId,
        status: formData.status,
      };
      if (formData.subCategoryId) {
        payload.subCategoryId = formData.subCategoryId;
      }

      const response = await axios.post(URLS.AddSpecifications, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      });

      if (response.data?.success) {
        setSuccess(response.data.message || 'Specification has been added');
        handleCloseDialog();
        await fetchSpecifications();
        setTimeout(() => setSuccess(''), 4000);
      } else {
        setError(response.data?.message || 'Failed to add specification');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError(err.response?.data?.message || 'Failed to add specification');
      }
      console.error('Add specification error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenViewDialog = (spec) => {
    setViewSpec(spec);
    setOpenViewDialog(true);
  };

  const handleOpenDeleteDialog = (spec) => {
    setSpecToDelete(spec);
    setOpenDeleteDialog(true);
  };

  const handleDelete = () => {
    if (!specToDelete) return;
    const updatedSpecs = specifications.filter((s) => s._id !== specToDelete._id);
    const updatedVals = specValues.filter((v) => v.specificationId !== specToDelete._id);

    setSpecifications(updatedSpecs);
    setTotalCount((prev) => Math.max(0, prev - 1));
    setSpecValues(updatedVals);
    localStorage.setItem(STORAGE_KEYS.VALUES, JSON.stringify(updatedVals));

    setSuccess(`Specification "${specToDelete.name}" deleted successfully`);
    setOpenDeleteDialog(false);
    setSpecToDelete(null);
    setTimeout(() => setSuccess(''), 4000);
  };

  const handleManageValues = (specId) => {
    navigate(`/specifications-values?specificationId=${specId}`);
  };

  // Server-side pagination
  const paginatedSpecs = specifications;
  const emptyRows = 0;

  return (
    <PageContainer title="Specifications" description="Manage product specifications">
      <Box sx={{ minHeight: '100vh', py: 3 }}>
        {/* Breadcrumb */}
        <Box sx={{ mb: 3 }}>
          <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
            <Link
              underline="hover"
              sx={{
                display: 'flex',
                alignItems: 'center',
                color: 'text.secondary',
                '&:hover': { color: 'primary.main' },
                cursor: 'pointer',
              }}
              onClick={() => navigate('/')}
            >
              <HomeIcon sx={{ mr: 0.5 }} fontSize="small" />
              Home
            </Link>
            <Typography sx={{ color: 'text.secondary' }}>Products</Typography>
            <Typography sx={{ color: 'text.primary', fontWeight: 600 }}>Specifications</Typography>
          </Breadcrumbs>
        </Box>

        {/* Header Card */}
        <Card
          elevation={0}
          sx={{
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
            mb: 2,
          }}
        >
          <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
              <Box>
                <Typography variant="h4" fontWeight={600}>
                  Specifications Management
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Define product attributes (e.g., Color, RAM, Size) and manage their selectable values.
                </Typography>
              </Box>

              <Stack direction="row" spacing={1.5} flexWrap="wrap" alignItems="center">
                <TextField
                  size="small"
                  placeholder="Search specifications..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(0);
                  }}
                  sx={{ minWidth: { xs: '100%', sm: 220 } }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" color="action" />
                      </InputAdornment>
                    ),
                  }}
                />

                <FormControl size="small" sx={{ minWidth: 160 }}>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={categoryFilter}
                    label="Category"
                    onChange={(e) => {
                      setCategoryFilter(e.target.value);
                      setPage(0);
                    }}
                  >
                    <MenuItem value="all">All Categories</MenuItem>
                    {categories.map((cat) => (
                      <MenuItem key={cat._id} value={cat._id}>
                        {cat.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: 130 }}>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={statusFilter}
                    label="Status"
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setPage(0);
                    }}
                  >
                    <MenuItem value="all">All Status</MenuItem>
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="inactive">Inactive</MenuItem>
                  </Select>
                </FormControl>

                {hasPermission('Specifications', 'add') && (
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleOpenAddDialog}
                    sx={{ whiteSpace: 'nowrap' }}
                  >
                    Add Specification
                  </Button>
                )}
              </Stack>
            </Box>
          </CardContent>
        </Card>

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

        {/* Table */}
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
            <CircularProgress size={48} />
          </Box>
        ) : (
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'grey.50' }}>
                  <TableCell sx={{ fontWeight: 600 }}>S.No</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Specification</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Category</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>SubCategory</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Values</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedSpecs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                      <Typography variant="body1" color="text.secondary">
                        No specifications found. Click &quot;Add Specification&quot; to create one.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedSpecs.map((spec, index) => {
                    const linkedValues = getValuesForSpec(spec._id);
                    return (
                      <TableRow key={spec._id} hover>
                        <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                        <TableCell>
                          <Typography variant="subtitle2" fontWeight={600}>
                            {spec.name}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight={500}>
                            {spec.categoryName || spec.categoryId?.name || '—'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            color={spec.subCategoryName || spec.subCategoryId?.name ? 'text.primary' : 'text.secondary'}
                          >
                            {spec.subCategoryName || spec.subCategoryId?.name || 'All SubCategories'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap">
                            <Chip
                              label={`${linkedValues.length} value${linkedValues.length === 1 ? '' : 's'}`}
                              size="small"
                              color={linkedValues.length > 0 ? 'info' : 'default'}
                              onClick={() => handleManageValues(spec._id)}
                              sx={{ cursor: 'pointer', fontWeight: 600 }}
                            />
                            {linkedValues.slice(0, 2).map((val) => (
                              <Chip
                                key={val._id}
                                label={val.value}
                                size="small"
                                variant="outlined"
                                sx={{ fontSize: '0.72rem' }}
                              />
                            ))}
                            {linkedValues.length > 2 && (
                              <Typography variant="caption" color="text.secondary">
                                +{linkedValues.length - 2} more
                              </Typography>
                            )}
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={spec.status}
                            color={spec.status === 'active' ? 'success' : 'default'}
                            size="small"
                            sx={{ textTransform: 'capitalize', fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={1} justifyContent="flex-end">
                            <Tooltip title="View Details" arrow>
                              <StyledIconButton
                                size="small"
                                color="info"
                                onClick={() => handleOpenViewDialog(spec)}
                              >
                                <IconEye size={18} />
                              </StyledIconButton>
                            </Tooltip>
                            {/* <Tooltip title="Edit Specification" arrow>
                              <StyledIconButton
                                size="small"
                                color="primary"
                                onClick={() => handleOpenEditDialog(spec)}
                              >
                                <IconEdit size={18} />
                              </StyledIconButton>
                            </Tooltip>
                            <Tooltip title="Delete Specification" arrow>
                              <StyledIconButton
                                size="small"
                                color="error"
                                onClick={() => handleOpenDeleteDialog(spec)}
                              >
                                <IconTrash size={18} />
                              </StyledIconButton>
                            </Tooltip> */}
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })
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
                    count={totalCount}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    SelectProps={{ native: true }}
                    onPageChange={(e, newPage) => setPage(newPage)}
                    onRowsPerPageChange={(e) => {
                      setRowsPerPage(parseInt(e.target.value, 10));
                      setPage(0);
                    }}
                    ActionsComponent={TablePaginationActions}
                    sx={{ '& .MuiTablePagination-toolbar': { bgcolor: 'grey.50' } }}
                  />
                </TableRow>
              </TableFooter>
            </Table>
          </TableContainer>
        )}

        {/* Add / Edit Specification Dialog */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 2 } }}>
          <DialogTitle>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h5" fontWeight={600}>
                {isEditMode ? 'Edit Specification' : 'Add New Specification'}
              </Typography>
              <IconButton onClick={handleCloseDialog} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>

          <DialogContent dividers>
            <Grid container spacing={2.5} sx={{ mt: 0.25 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  label="Specification Name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  error={Boolean(validationErrors.name)}
                  helperText={validationErrors.name || 'e.g., Color, RAM, Storage, Size, Material'}
                  disabled={submitting}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required error={Boolean(validationErrors.categoryId)} disabled={submitting}>
                  <InputLabel>Category</InputLabel>
                  <Select
                    name="categoryId"
                    value={formData.categoryId}
                    label="Category"
                    onChange={handleInputChange}
                  >
                    <MenuItem value="">
                      <em>Select Category</em>
                    </MenuItem>
                    {formData.categoryId && !categories.some((c) => c._id === formData.categoryId) && (
                      <MenuItem value={formData.categoryId}>
                        {editingSpec?.categoryName || formData.categoryId}
                      </MenuItem>
                    )}
                    {categories.map((cat) => (
                      <MenuItem key={cat._id} value={cat._id}>
                        {cat.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {validationErrors.categoryId && (
                    <FormHelperText>{validationErrors.categoryId}</FormHelperText>
                  )}
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth disabled={submitting}>
                  <InputLabel>SubCategory (Optional)</InputLabel>
                  <Select
                    name="subCategoryId"
                    value={formData.subCategoryId}
                    label="SubCategory (Optional)"
                    onChange={handleInputChange}
                  >
                    <MenuItem value="">
                      <em>All SubCategories</em>
                    </MenuItem>
                    {formData.subCategoryId &&
                      !availableSubCategories.some((s) => s._id === formData.subCategoryId) && (
                        <MenuItem value={formData.subCategoryId}>
                          {editingSpec?.subCategoryName || formData.subCategoryId}
                        </MenuItem>
                      )}
                    {availableSubCategories.map((sub) => (
                      <MenuItem key={sub._id} value={sub._id}>
                        {sub.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth disabled={submitting}>
                  <InputLabel>Status</InputLabel>
                  <Select
                    name="status"
                    value={formData.status}
                    label="Status"
                    onChange={handleInputChange}
                  >
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="inactive">Inactive</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={handleCloseDialog} variant="outlined" disabled={submitting}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} variant="contained" disabled={submitting}>
              {isEditMode ? 'Update Specification' : 'Create Specification'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* View Specification Dialog */}
        <Dialog open={openViewDialog} onClose={() => setOpenViewDialog(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 2 } }}>
          <DialogTitle>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h5" fontWeight={600}>
                Specification Details
              </Typography>
              <IconButton onClick={() => setOpenViewDialog(false)} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent dividers>
            {viewSpec && (
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Name</Typography>
                  <Typography variant="subtitle1" fontWeight={600}>{viewSpec.name}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Status</Typography>
                  <Box mt={0.5}>
                    <Chip
                      label={viewSpec.status}
                      color={viewSpec.status === 'active' ? 'success' : 'default'}
                      size="small"
                      sx={{ textTransform: 'capitalize' }}
                    />
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Category</Typography>
                  <Typography variant="body1">{viewSpec.categoryName || viewSpec.categoryId?.name || '—'}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">SubCategory</Typography>
                  <Typography variant="body1">{viewSpec.subCategoryName || viewSpec.subCategoryId?.name || 'All SubCategories'}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                    Linked Specification Values ({getValuesForSpec(viewSpec._id).length})
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    {getValuesForSpec(viewSpec._id).length === 0 ? (
                      <Typography variant="body2" color="text.secondary">
                        No values added yet.
                      </Typography>
                    ) : (
                      getValuesForSpec(viewSpec._id).map((val) => (
                        <Chip
                          key={val._id}
                          label={val.value}
                          size="small"
                          variant="outlined"
                          avatar={
                            val.colorCode ? (
                              <Box
                                sx={{
                                  width: 14,
                                  height: 14,
                                  borderRadius: '50%',
                                  bgcolor: val.colorCode,
                                  ml: 0.75,
                                  border: '1px solid rgba(0,0,0,0.2)',
                                }}
                              />
                            ) : undefined
                          }
                        />
                      ))
                    )}
                  </Stack>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setOpenViewDialog(false)} variant="outlined">
              Close
            </Button>
            {viewSpec && (
              <Button
                variant="contained"
                endIcon={<IconExternalLink size={16} />}
                onClick={() => {
                  setOpenViewDialog(false);
                  handleManageValues(viewSpec._id);
                }}
              >
                Manage Values
              </Button>
            )}
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 2 } }}>
          <DialogTitle>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h5" fontWeight={600} color="error">
                Delete Specification
              </Typography>
              <IconButton onClick={() => setOpenDeleteDialog(false)} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent dividers>
            <Typography variant="body1">
              Are you sure you want to delete <strong>{specToDelete?.name}</strong>?
            </Typography>
            {specToDelete && getValuesForSpec(specToDelete._id).length > 0 && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                This will also remove {getValuesForSpec(specToDelete._id).length} linked specification value(s).
              </Alert>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setOpenDeleteDialog(false)} variant="outlined">
              Cancel
            </Button>
            <Button onClick={handleDelete} variant="contained" color="error" startIcon={<DeleteIcon />}>
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </PageContainer>
  );
};

export default Specifications;
