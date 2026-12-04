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
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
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
  HelpOutline as HelpIcon,
  ExpandMore as ExpandMoreIcon,
  QuestionAnswer as QuestionAnswerIcon,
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
 * FAQs Management Component
 * 
 * Manages Frequently Asked Questions with CRUD operations
 * Handles JSON payload for all operations
 */
const Faqs = () => {
  const navigate = useNavigate();

  // Server state
  const [faqs, setFaqs] = useState([]);
  const [filteredFaqs, setFilteredFaqs] = useState([]);

  // Search and pagination state
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Dialog states
  const [openDialog, setOpenDialog] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentFaq, setCurrentFaq] = useState({
    question: '',
    answer: '',
  });

  // Delete confirmation dialog state
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [faqToDelete, setFaqToDelete] = useState(null);

  // View details dialog state
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [viewFaq, setViewFaq] = useState(null);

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
   * Fetch FAQs on mount
   */
  useEffect(() => {
    fetchFaqs();
  }, []);

  /**
   * Filter FAQs when search query changes
   */
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredFaqs(faqs);
    } else {
      const filtered = faqs.filter(faq =>
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredFaqs(filtered);
    }
    setPage(0);
  }, [searchQuery, faqs]);

  /**
   * Fetches all FAQs from API
   */
  const fetchFaqs = async () => {
    const token = getAuthToken();
    if (!token) return;

    setLoading(true);
    setError('');

    try {
      const response = await axios.get(
        URLS.GetAllFaqs,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          timeout: 10000
        }
      );

      if (response.data.success) {
        setFaqs(response.data.faqs || []);
        setFilteredFaqs(response.data.faqs || []);
      } else {
        setError(response.data.message || 'Failed to fetch FAQs');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError('Failed to load FAQs');
      }
      console.error('Fetch FAQs error:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Opens Add FAQ dialog
   */
  const handleOpenAddDialog = () => {
    setCurrentFaq({
      question: '',
      answer: '',
    });
    setValidationErrors({});
    setError('');
    setSuccess('');
    setIsEditMode(false);
    setOpenDialog(true);
  };

  /**
   * Opens Edit FAQ dialog
   */
  const handleOpenEditDialog = (faq) => {
    setCurrentFaq({
      id: faq._id,
      question: faq.question,
      answer: faq.answer,
    });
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
    setCurrentFaq({
      question: '',
      answer: '',
    });
    setValidationErrors({});
  };

  /**
   * Handles input changes
   */
  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setCurrentFaq(prev => ({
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
   * Validates FAQ form
   */
  const validateFaqForm = () => {
    const errors = {};
    let isValid = true;

    // Question validation
    if (!currentFaq.question.trim()) {
      errors.question = 'Question is required';
      isValid = false;
    } else if (currentFaq.question.trim().length < 5) {
      errors.question = 'Question must be at least 5 characters';
      isValid = false;
    }

    // Answer validation
    if (!currentFaq.answer.trim()) {
      errors.answer = 'Answer is required';
      isValid = false;
    } else if (currentFaq.answer.trim().length < 10) {
      errors.answer = 'Answer must be at least 10 characters';
      isValid = false;
    }

    setValidationErrors(errors);
    return isValid;
  };

  /**
   * Handles form submission (Add/Edit FAQ)
   */
  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    if (!validateFaqForm()) {
      return;
    }

    const token = getAuthToken();
    if (!token) return;

    setSubmitting(true);

    try {
      let response;
      const payload = {
        question: currentFaq.question.trim(),
        answer: currentFaq.answer.trim(),
      };

      if (isEditMode) {
        // Edit existing FAQ
        response = await axios.put(
          `${URLS.EditFaqs}/${currentFaq.id}`,
          payload,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            timeout: 10000
          }
        );
      } else {
        // Add new FAQ
        response = await axios.post(
          URLS.AddFaqs,
          payload,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            timeout: 10000
          }
        );
      }

      if (response.data.success) {
        setSuccess(response.data.message || `FAQ ${isEditMode ? 'updated' : 'added'} successfully`);
        await fetchFaqs();
        handleCloseDialog();
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(response.data.message || `Failed to ${isEditMode ? 'update' : 'add'} FAQ`);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError(`Failed to ${isEditMode ? 'update' : 'add'} FAQ`);
      }
      console.error('Submit FAQ error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Opens view details dialog
   */
  const handleViewFaq = (faq) => {
    setViewFaq(faq);
    setOpenViewDialog(true);
  };

  /**
   * Closes view dialog
   */
  const handleCloseViewDialog = () => {
    setOpenViewDialog(false);
    setViewFaq(null);
  };

  /**
   * Opens delete confirmation dialog
   */
  const handleOpenDeleteDialog = (faq) => {
    setFaqToDelete(faq);
    setError('');
    setSuccess('');
    setOpenDeleteDialog(true);
  };

  /**
   * Closes delete dialog
   */
  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setFaqToDelete(null);
  };

  /**
   * Handles FAQ deletion
   */
  const handleDelete = async () => {
    if (!faqToDelete) return;

    const token = getAuthToken();
    if (!token) return;

    setDeleting(true);
    setError('');

    try {
      const response = await axios.delete(
        `${URLS.DeleteFaqs}/${faqToDelete._id}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      if (response.data.success) {
        setSuccess(response.data.message || 'FAQ deleted successfully');
        await fetchFaqs();
        handleCloseDeleteDialog();
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(response.data.message || 'Failed to delete FAQ');
        handleCloseDeleteDialog();
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError('Failed to delete FAQ');
      }
      console.error('Delete FAQ error:', err);
      handleCloseDeleteDialog();
    } finally {
      setDeleting(false);
    }
  };

  // Calculate pagination
  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredFaqs.length) : 0;
  const paginatedFaqs = rowsPerPage > 0
    ? filteredFaqs.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
    : filteredFaqs;

  // Loading state
  if (loading) {
    return (
      <PageContainer title="FAQs" description="Manage Frequently Asked Questions">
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
    <PageContainer title="FAQs" description="Manage Frequently Asked Questions">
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
              FAQs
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
                FAQs Management
              </Typography>

              <Stack direction="row" spacing={2} flexWrap="wrap">
                <TextField
                  size="small"
                  placeholder="Search FAQs..."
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
                  Add FAQ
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

        {/* FAQs Table */}
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Table sx={{ minWidth: 650 }} aria-label="faqs table">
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
                <TableCell>Question</TableCell>
                <TableCell>Answer</TableCell>
                <TableCell width="120">Status</TableCell>
                <TableCell width="200" align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedFaqs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                    <Typography variant="body1" color="text.secondary">
                      {searchQuery ? `No FAQs found matching "${searchQuery}"` : 'No FAQs found. Click "Add FAQ" to create one.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedFaqs.map((faq, index) => (
                  <TableRow
                    key={faq._id}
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
                      <Stack direction="row" spacing={1} alignItems="flex-start">
                        <HelpIcon color="primary" sx={{ mt: 0.5, fontSize: 20 }} />
                        <Typography
                          variant="body1"
                          fontWeight={600}
                          sx={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                          }}
                        >
                          {faq.question}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                        }}
                      >
                        {faq.answer}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={faq.status}
                        color={faq.status === 'active' ? 'success' : 'error'}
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
                            onClick={() => handleViewFaq(faq)}
                            sx={{
                              '&:hover': { bgcolor: 'info.lighter' }
                            }}
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit FAQ" arrow>
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleOpenEditDialog(faq)}
                            sx={{
                              '&:hover': { bgcolor: 'primary.lighter' }
                            }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete FAQ" arrow>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleOpenDeleteDialog(faq)}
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
                  count={filteredFaqs.length}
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

        {/* Add/Edit FAQ Dialog */}
        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="md"
          fullWidth
          aria-labelledby="faq-dialog-title"
          PaperProps={{
            sx: { borderRadius: 2 }
          }}
        >
          <DialogTitle id="faq-dialog-title">
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Stack direction="row" spacing={1} alignItems="center">
                <QuestionAnswerIcon color="primary" />
                <Typography variant="h5" fontWeight={600}>
                  {isEditMode ? 'Edit FAQ' : 'Add New FAQ'}
                </Typography>
              </Stack>
              <IconButton onClick={handleCloseDialog} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>

          <DialogContent dividers>
            <Stack spacing={3} sx={{ mt: 1 }}>
              {/* Question */}
              <TextField
                fullWidth
                label="Question"
                name="question"
                variant="outlined"
                value={currentFaq.question}
                onChange={handleInputChange}
                error={Boolean(validationErrors.question)}
                helperText={validationErrors.question}
                disabled={submitting}
                required
                multiline
                rows={2}
                placeholder="e.g., What are your business hours?"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1 }}>
                      <HelpIcon color="action" />
                    </InputAdornment>
                  ),
                }}
              />

              {/* Answer */}
              <TextField
                fullWidth
                label="Answer"
                name="answer"
                variant="outlined"
                value={currentFaq.answer}
                onChange={handleInputChange}
                error={Boolean(validationErrors.answer)}
                helperText={validationErrors.answer}
                disabled={submitting}
                required
                multiline
                rows={4}
                placeholder="Provide a clear and concise answer..."
              />
            </Stack>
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
              {submitting ? (isEditMode ? 'Updating...' : 'Adding...') : (isEditMode ? 'Update FAQ' : 'Add FAQ')}
            </Button>
          </DialogActions>
        </Dialog>

        {/* View FAQ Details Dialog */}
        <Dialog
          open={openViewDialog}
          onClose={handleCloseViewDialog}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: { borderRadius: 2 }
          }}
        >
          <DialogTitle>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h5" fontWeight={600}>
                FAQ Details
              </Typography>
              <IconButton onClick={handleCloseViewDialog} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>

          <DialogContent dividers>
            {viewFaq && (
              <Box>
                <Accordion
                  defaultExpanded
                  sx={{
                    boxShadow: 'none',
                    border: '1px solid',
                    borderColor: 'divider',
                    '&:before': { display: 'none' },
                    borderRadius: 2,
                    overflow: 'hidden'
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    sx={{
                      bgcolor: 'primary.lighter',
                      '& .MuiAccordionSummary-content': {
                        my: 1.5
                      }
                    }}
                  >
                    <Stack direction="row" spacing={1} alignItems="flex-start" sx={{ width: '100%' }}>
                      <HelpIcon color="primary" sx={{ mt: 0.5 }} />
                      <Typography variant="h6" fontWeight={600} color="primary.main">
                        {viewFaq.question}
                      </Typography>
                    </Stack>
                  </AccordionSummary>
                  <AccordionDetails sx={{ p: 3, bgcolor: 'background.paper' }}>
                    <Typography variant="body1" sx={{ lineHeight: 1.8 }}>
                      {viewFaq.answer}
                    </Typography>
                  </AccordionDetails>
                </Accordion>

                <Divider sx={{ my: 3 }} />

                <Stack spacing={2}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Status
                    </Typography>
                    <Box sx={{ mt: 0.5 }}>
                      <Chip
                        label={viewFaq.status}
                        color={viewFaq.status === 'active' ? 'success' : 'error'}
                        size="small"
                        sx={{ textTransform: 'capitalize' }}
                      />
                    </Box>
                  </Box>

                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Created Date
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.5 }}>
                      {new Date(viewFaq.logCreatedDate).toLocaleString()}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Last Modified
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.5 }}>
                      {new Date(viewFaq.logModifiedDate).toLocaleString()}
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
            <Typography variant="body1" gutterBottom>
              Are you sure you want to delete this FAQ?
            </Typography>
            {faqToDelete && (
              <Paper sx={{ p: 2, mt: 2, bgcolor: 'grey.50' }}>
                <Typography variant="body2" fontWeight={600} gutterBottom>
                  Q: {faqToDelete.question}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  A: {faqToDelete.answer.substring(0, 100)}
                  {faqToDelete.answer.length > 100 ? '...' : ''}
                </Typography>
              </Paper>
            )}
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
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

export default Faqs;
