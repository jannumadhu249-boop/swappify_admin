import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import { IconEye, IconEdit, IconTrash } from '@tabler/icons-react';
import { useTheme } from '@mui/material/styles';

import PageContainer from 'src/components/container/PageContainer';
import StyledIconButton from 'src/components/shared/StyledIconButton';

const STORAGE_KEYS = {
  SPECIFICATIONS: 'bydho_specifications',
  VALUES: 'bydho_specification_values',
};

const DEFAULT_SPECIFICATIONS = [
  { _id: 'spec-color', name: 'Color', categoryName: 'Fashion', subCategoryName: '', inputType: 'color', status: 'active' },
  { _id: 'spec-ram', name: 'RAM', categoryName: 'Electronics', subCategoryName: 'Smartphones', inputType: 'select', status: 'active' },
  { _id: 'spec-storage', name: 'Storage', categoryName: 'Electronics', subCategoryName: 'Smartphones', inputType: 'select', status: 'active' },
  { _id: 'spec-size', name: 'Size', categoryName: 'Fashion', subCategoryName: "Men's Wear", inputType: 'multiselect', status: 'active' },
  { _id: 'spec-material', name: 'Material', categoryName: 'Home & Living', subCategoryName: 'Furniture', inputType: 'select', status: 'active' },
];

const DEFAULT_VALUES = [
  { _id: 'val-1', specificationId: 'spec-color', specificationName: 'Color', value: 'Midnight Black', colorCode: '#111827', sortOrder: 1, status: 'active' },
  { _id: 'val-2', specificationId: 'spec-color', specificationName: 'Color', value: 'Ocean Blue', colorCode: '#2563EB', sortOrder: 2, status: 'active' },
  { _id: 'val-3', specificationId: 'spec-color', specificationName: 'Color', value: 'Crimson Red', colorCode: '#DC2626', sortOrder: 3, status: 'active' },
  { _id: 'val-4', specificationId: 'spec-ram', specificationName: 'RAM', value: '8 GB', colorCode: '', sortOrder: 1, status: 'active' },
  { _id: 'val-5', specificationId: 'spec-ram', specificationName: 'RAM', value: '16 GB', colorCode: '', sortOrder: 2, status: 'active' },
  { _id: 'val-6', specificationId: 'spec-storage', specificationName: 'Storage', value: '128 GB', colorCode: '', sortOrder: 1, status: 'active' },
  { _id: 'val-7', specificationId: 'spec-storage', specificationName: 'Storage', value: '256 GB', colorCode: '', sortOrder: 2, status: 'active' },
  { _id: 'val-8', specificationId: 'spec-size', specificationName: 'Size', value: 'M', colorCode: '', sortOrder: 1, status: 'active' },
  { _id: 'val-9', specificationId: 'spec-size', specificationName: 'Size', value: 'L', colorCode: '', sortOrder: 2, status: 'active' },
  { _id: 'val-10', specificationId: 'spec-material', specificationName: 'Material', value: 'Solid Oak', colorCode: '', sortOrder: 1, status: 'active' },
];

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
  specificationId: '',
  value: '',
  colorCode: '',
  sortOrder: 1,
  status: 'active',
};

/**
 * Specifications Values Management Component
 *
 * Step 2 of the Specifications flow:
 * Manages selectable option values (e.g., Red, 8 GB, 128 GB, XL)
 * belonging to parent Specifications.
 */
const SpecificationsValues = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSpecId = searchParams.get('specificationId') || 'all';

  // Data state
  const [specifications, setSpecifications] = useState([]);
  const [specValues, setSpecValues] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [specFilter, setSpecFilter] = useState(initialSpecId);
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
  const [viewValue, setViewValue] = useState(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [valueToDelete, setValueToDelete] = useState(null);

  // Feedback alerts
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadStoredData = useCallback(() => {
    try {
      const savedSpecs = localStorage.getItem(STORAGE_KEYS.SPECIFICATIONS);
      const savedVals = localStorage.getItem(STORAGE_KEYS.VALUES);

      if (savedSpecs) {
        setSpecifications(JSON.parse(savedSpecs));
      } else {
        localStorage.setItem(STORAGE_KEYS.SPECIFICATIONS, JSON.stringify(DEFAULT_SPECIFICATIONS));
        setSpecifications(DEFAULT_SPECIFICATIONS);
      }

      if (savedVals) {
        setSpecValues(JSON.parse(savedVals));
      } else {
        localStorage.setItem(STORAGE_KEYS.VALUES, JSON.stringify(DEFAULT_VALUES));
        setSpecValues(DEFAULT_VALUES);
      }
    } catch (err) {
      console.error('Error loading specification values from storage:', err);
      setSpecifications(DEFAULT_SPECIFICATIONS);
      setSpecValues(DEFAULT_VALUES);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStoredData();
  }, [loadStoredData]);

  useEffect(() => {
    const paramSpecId = searchParams.get('specificationId');
    if (paramSpecId) {
      setSpecFilter(paramSpecId);
      setPage(0);
    }
  }, [searchParams]);

  const persistValues = (updated) => {
    setSpecValues(updated);
    localStorage.setItem(STORAGE_KEYS.VALUES, JSON.stringify(updated));
  };

  const getSpecById = (specId) => specifications.find((s) => s._id === specId);

  // Filtered list
  const filteredValues = specValues
    .filter((item) => {
      const spec = getSpecById(item.specificationId);
      const specName = spec?.name || item.specificationName || '';
      const matchesSearch =
        item.value.toLowerCase().includes(searchQuery.toLowerCase()) ||
        specName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSpec = specFilter === 'all' || item.specificationId === specFilter;
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      return matchesSearch && matchesSpec && matchesStatus;
    })
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  const selectedFormSpec = getSpecById(formData.specificationId);
  const showColorField = selectedFormSpec?.inputType === 'color';

  // Handlers
  const handleSpecFilterChange = (value) => {
    setSpecFilter(value);
    setPage(0);
    if (value === 'all') {
      searchParams.delete('specificationId');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ specificationId: value });
    }
  };

  const handleOpenAddDialog = () => {
    setIsEditMode(false);
    setEditingId(null);
    const defaultSpecId = specFilter !== 'all' ? specFilter : '';
    const nextOrder =
      defaultSpecId
        ? specValues.filter((v) => v.specificationId === defaultSpecId).length + 1
        : 1;
    setFormData({
      ...emptyFormState,
      specificationId: defaultSpecId,
      sortOrder: nextOrder,
    });
    setValidationErrors({});
    setOpenDialog(true);
  };

  const handleOpenEditDialog = (item) => {
    setIsEditMode(true);
    setEditingId(item._id);
    setFormData({
      specificationId: item.specificationId || '',
      value: item.value || '',
      colorCode: item.colorCode || '',
      sortOrder: item.sortOrder ?? 1,
      status: item.status || 'active',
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
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'sortOrder' ? Number(value) : value,
    }));
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.specificationId) {
      errors.specificationId = 'Please select a parent specification';
    }
    if (!formData.value.trim()) {
      errors.value = 'Value is required';
    } else if (isEditMode) {
      const duplicate = specValues.some(
        (v) =>
          v._id !== editingId &&
          v.specificationId === formData.specificationId &&
          v.value.trim().toLowerCase() === formData.value.trim().toLowerCase()
      );
      if (duplicate) {
        errors.value = 'This value already exists for the selected specification';
      }
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    setSubmitting(true);
    setError('');

    const parentSpec = getSpecById(formData.specificationId);
    const parentName = parentSpec?.name || '';

    if (isEditMode) {
      const updated = specValues.map((item) =>
        item._id === editingId
          ? {
              ...item,
              specificationId: formData.specificationId,
              specificationName: parentName,
              value: formData.value.trim(),
              colorCode: showColorField ? formData.colorCode.trim() : '',
              sortOrder: Number(formData.sortOrder) || 1,
              status: formData.status,
            }
          : item
      );
      persistValues(updated);
      setSuccess('Specification value updated successfully');
    } else {
      // Support comma-separated quick entry for multiple values when adding
      const entries = formData.value
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);

      const existingLower = new Set(
        specValues
          .filter((v) => v.specificationId === formData.specificationId)
          .map((v) => v.value.toLowerCase())
      );

      const newItems = [];
      let order = Number(formData.sortOrder) || 1;

      entries.forEach((entry, idx) => {
        if (!existingLower.has(entry.toLowerCase())) {
          existingLower.add(entry.toLowerCase());
          newItems.push({
            _id: `val-${Date.now()}-${idx}`,
            specificationId: formData.specificationId,
            specificationName: parentName,
            value: entry,
            colorCode: entries.length === 1 && showColorField ? formData.colorCode.trim() : '',
            sortOrder: order++,
            status: formData.status,
          });
        }
      });

      if (newItems.length === 0) {
        setValidationErrors({ value: 'All entered value(s) already exist for this specification' });
        setSubmitting(false);
        return;
      }

      persistValues([...newItems, ...specValues]);
      setSuccess(
        newItems.length > 1
          ? `${newItems.length} specification values added successfully`
          : 'Specification value added successfully'
      );
    }

    setSubmitting(false);
    handleCloseDialog();
    setTimeout(() => setSuccess(''), 4000);
  };

  const handleOpenViewDialog = (item) => {
    setViewValue(item);
    setOpenViewDialog(true);
  };

  const handleOpenDeleteDialog = (item) => {
    setValueToDelete(item);
    setOpenDeleteDialog(true);
  };

  const handleDelete = () => {
    if (!valueToDelete) return;
    const updated = specValues.filter((v) => v._id !== valueToDelete._id);
    persistValues(updated);
    setSuccess(`Value "${valueToDelete.value}" deleted successfully`);
    setOpenDeleteDialog(false);
    setValueToDelete(null);
    setTimeout(() => setSuccess(''), 4000);
  };

  // Pagination
  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredValues.length) : 0;
  const paginatedValues =
    rowsPerPage > 0
      ? filteredValues.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
      : filteredValues;

  const activeFilterSpec = specFilter !== 'all' ? getSpecById(specFilter) : null;

  return (
    <PageContainer title="Specifications Values" description="Manage product specification values">
      <Box sx={{ minHeight: '100vh', py: 3 }}>
        {/* Breadcrumb */}
        <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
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
            <Link
              underline="hover"
              sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' }, cursor: 'pointer' }}
              onClick={() => navigate('/specifications')}
            >
              Specifications
            </Link>
            <Typography sx={{ color: 'text.primary', fontWeight: 600 }}>
              Specifications Values
            </Typography>
          </Breadcrumbs>

          <Button
            size="small"
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/specifications')}
          >
            Back to Specifications
          </Button>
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
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Typography variant="h4" fontWeight={600}>
                    Specifications Values
                  </Typography>
                  {activeFilterSpec && (
                    <Chip
                      label={`Filtered: ${activeFilterSpec.name}`}
                      color="primary"
                      size="small"
                      onDelete={() => handleSpecFilterChange('all')}
                    />
                  )}
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Manage selectable option values for each product specification (e.g., 8 GB, 16 GB for RAM).
                </Typography>
              </Box>

              <Stack direction="row" spacing={1.5} flexWrap="wrap" alignItems="center">
                <TextField
                  size="small"
                  placeholder="Search values..."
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

                <FormControl size="small" sx={{ minWidth: 180 }}>
                  <InputLabel>Specification</InputLabel>
                  <Select
                    value={specFilter}
                    label="Specification"
                    onChange={(e) => handleSpecFilterChange(e.target.value)}
                  >
                    <MenuItem value="all">All Specifications</MenuItem>
                    {specifications.map((spec) => (
                      <MenuItem key={spec._id} value={spec._id}>
                        {spec.name}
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

                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={handleOpenAddDialog}
                  sx={{ whiteSpace: 'nowrap' }}
                >
                  Add Value
                </Button>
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
                  <TableCell sx={{ fontWeight: 600 }}>Value</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Specification</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Category</TableCell>
                  {/* <TableCell sx={{ fontWeight: 600 }}>Sort Order</TableCell> */}
                  <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedValues.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                      <Typography variant="body1" color="text.secondary">
                        No specification values found. Click &quot;Add Value&quot; to create one.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedValues.map((item, index) => {
                    const parentSpec = getSpecById(item.specificationId);
                    return (
                      <TableRow key={item._id} hover>
                        <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1.25} alignItems="center">
                            {/* {item.colorCode && (
                              <Box
                                sx={{
                                  width: 20,
                                  height: 20,
                                  borderRadius: '50%',
                                  bgcolor: item.colorCode,
                                  border: '1px solid rgba(0,0,0,0.2)',
                                  flexShrink: 0,
                                }}
                              />
                            )} */}
                            <Box>
                              <Typography variant="subtitle2" fontWeight={600}>
                                {item.value}
                              </Typography>
                              {/* {item.colorCode && (
                                <Typography variant="caption" color="text.secondary">
                                  {item.colorCode}
                                </Typography>
                              )} */}
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={parentSpec?.name || item.specificationName || '—'}
                            size="small"
                            color="primary"
                            variant="outlined"
                            onClick={() => handleSpecFilterChange(item.specificationId)}
                            sx={{ cursor: 'pointer', fontWeight: 500 }}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{parentSpec?.categoryName || '—'}</Typography>
                          {parentSpec?.subCategoryName && (
                            <Typography variant="caption" color="text.secondary">
                              {parentSpec.subCategoryName}
                            </Typography>
                          )}
                        </TableCell>
                        {/* <TableCell>
                          <Typography variant="body2">{item.sortOrder ?? 1}</Typography>
                        </TableCell> */}
                        <TableCell>
                          <Chip
                            label={item.status}
                            color={item.status === 'active' ? 'success' : 'default'}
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
                                onClick={() => handleOpenViewDialog(item)}
                              >
                                <IconEye size={18} />
                              </StyledIconButton>
                            </Tooltip>
                            <Tooltip title="Edit Value" arrow>
                              <StyledIconButton
                                size="small"
                                color="primary"
                                onClick={() => handleOpenEditDialog(item)}
                              >
                                <IconEdit size={18} />
                              </StyledIconButton>
                            </Tooltip>
                            <Tooltip title="Delete Value" arrow>
                              <StyledIconButton
                                size="small"
                                color="error"
                                onClick={() => handleOpenDeleteDialog(item)}
                              >
                                <IconTrash size={18} />
                              </StyledIconButton>
                            </Tooltip>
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
                    count={filteredValues.length}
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

        {/* Add / Edit Value Dialog */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 2 } }}>
          <DialogTitle>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h5" fontWeight={600}>
                {isEditMode ? 'Edit Specification Value' : 'Add Specification Value'}
              </Typography>
              <IconButton onClick={handleCloseDialog} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>

          <DialogContent dividers>
            <Grid container spacing={2.5} sx={{ mt: 0.25 }}>
              <Grid item xs={12}>
                <FormControl fullWidth required error={Boolean(validationErrors.specificationId)} disabled={submitting}>
                  <InputLabel>Specification</InputLabel>
                  <Select
                    name="specificationId"
                    value={formData.specificationId}
                    label="Specification"
                    onChange={handleInputChange}
                  >
                    <MenuItem value="">
                      <em>Select Specification</em>
                    </MenuItem>
                    {specifications.map((spec) => (
                      <MenuItem key={spec._id} value={spec._id}>
                        {spec.name} {spec.categoryName ? `(${spec.categoryName})` : ''}
                      </MenuItem>
                    ))}
                  </Select>
                  {validationErrors.specificationId && (
                    <FormHelperText>{validationErrors.specificationId}</FormHelperText>
                  )}
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  label={isEditMode ? 'Value' : 'Value(s)'}
                  name="value"
                  value={formData.value}
                  onChange={handleInputChange}
                  error={Boolean(validationErrors.value)}
                  helperText={
                    validationErrors.value ||
                    (isEditMode
                      ? 'e.g., 8 GB, Midnight Black, XL'
                      : 'Tip: Enter a single value or comma-separated values (e.g., 64 GB, 128 GB, 256 GB)')
                  }
                  disabled={submitting}
                />
              </Grid>

              {/* {showColorField && (
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Color Hex Code (Optional)"
                    name="colorCode"
                    value={formData.colorCode}
                    onChange={handleInputChange}
                    placeholder="#2563EB"
                    disabled={submitting}
                    InputProps={{
                      startAdornment: formData.colorCode ? (
                        <InputAdornment position="start">
                          <Box
                            sx={{
                              width: 18,
                              height: 18,
                              borderRadius: '50%',
                              bgcolor: formData.colorCode,
                              border: '1px solid rgba(0,0,0,0.2)',
                            }}
                          />
                        </InputAdornment>
                      ) : null,
                    }}
                  />
                </Grid>
              )} */}

              {/* <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Sort Order"
                  name="sortOrder"
                  value={formData.sortOrder}
                  onChange={handleInputChange}
                  inputProps={{ min: 1 }}
                  disabled={submitting}
                />
              </Grid> */}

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
              {isEditMode ? 'Update Value' : 'Save Value'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* View Value Dialog */}
        <Dialog open={openViewDialog} onClose={() => setOpenViewDialog(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 2 } }}>
          <DialogTitle>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h5" fontWeight={600}>
                Value Details
              </Typography>
              <IconButton onClick={() => setOpenViewDialog(false)} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent dividers>
            {viewValue && (
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary">Value</Typography>
                  <Stack direction="row" spacing={1} alignItems="center" mt={0.5}>
                    {/* {viewValue.colorCode && (
                      <Box
                        sx={{
                          width: 20,
                          height: 20,
                          borderRadius: '50%',
                          bgcolor: viewValue.colorCode,
                          border: '1px solid rgba(0,0,0,0.2)',
                        }}
                      />
                    )} */}
                    <Typography variant="h6" fontWeight={600}>
                      {viewValue.value}
                    </Typography>
                  </Stack>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Specification</Typography>
                  <Typography variant="body1">
                    {getSpecById(viewValue.specificationId)?.name || viewValue.specificationName || '—'}
                  </Typography>
                </Grid>
                {/* <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Sort Order</Typography>
                  <Typography variant="body1">{viewValue.sortOrder ?? 1}</Typography>
                </Grid> */}
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Status</Typography>
                  <Box mt={0.5}>
                    <Chip
                      label={viewValue.status}
                      color={viewValue.status === 'active' ? 'success' : 'default'}
                      size="small"
                      sx={{ textTransform: 'capitalize' }}
                    />
                  </Box>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setOpenViewDialog(false)} variant="outlined">
              Close
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 2 } }}>
          <DialogTitle>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h5" fontWeight={600} color="error">
                Delete Specification Value
              </Typography>
              <IconButton onClick={() => setOpenDeleteDialog(false)} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent dividers>
            <Typography variant="body1">
              Are you sure you want to delete <strong>{valueToDelete?.value}</strong>?
            </Typography>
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

export default SpecificationsValues;
