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
  Badge,
  Avatar,
  Grid,
  Autocomplete,
} from '@mui/material';
import {
  Add as AddIcon,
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
  Notifications as NotificationsIcon,
  NotificationsActive as NotificationsActiveIcon,
  People as PeopleIcon,
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
  Send as SendIcon,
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
 * Notifications Management Component
 * 
 * Manages push notifications with CRUD operations
 * Handles JSON payload for all operations
 */
const Notifications = () => {
  const navigate = useNavigate();

  // Server state
  const [notifications, setNotifications] = useState([]);
  const [filteredNotifications, setFilteredNotifications] = useState([]);
  const [users, setUsers] = useState([]); // For user selection

  // Search and pagination state
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Dialog states
  const [openDialog, setOpenDialog] = useState(false);
  const [currentNotification, setCurrentNotification] = useState({
    title: '',
    description: '',
    sendTo: 'Customer',
    users: [],
  });

  // Delete confirmation dialog state
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [notificationToDelete, setNotificationToDelete] = useState(null);

  // View details dialog state
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [viewNotification, setViewNotification] = useState(null);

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
    fetchNotifications();
    fetchUsers();
  }, []);

  /**
   * Filter notifications when search query changes
   */
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredNotifications(notifications);
    } else {
      const filtered = notifications.filter(notification =>
        notification.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        notification.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        notification.sendTo.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredNotifications(filtered);
    }
    setPage(0);
  }, [searchQuery, notifications]);

  /**
   * Fetches all notifications from API
   */
  const fetchNotifications = async () => {
    const token = getAuthToken();
    if (!token) return;

    setLoading(true);
    setError('');

    try {
      const response = await axios.post(
        URLS.GetAllNotifications,
        {}, // Empty body
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          timeout: 10000
        }
      );

      if (response.data.notifications) {
        setNotifications(response.data.notifications || []);
        setFilteredNotifications(response.data.notifications || []);
      } else {
        setError(response.data.message || 'Failed to fetch notifications');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError('Failed to load notifications');
      }
      console.error('Fetch notifications error:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fetches users for dropdown (mock implementation - adjust based on your API)
   */
  const fetchUsers = async () => {
    const token = getAuthToken();
    if (!token) return;

    try {
      // Mock users - Replace with actual API call if available
      // const response = await axios.get(URLS.GetAllUsers, {
      //   headers: { 'Authorization': `Bearer ${token}` }
      // });
      // setUsers(response.data.users || []);

      // For now, using empty array - users will be added by ID
      setUsers([]);
    } catch (err) {
      console.error('Fetch users error:', err);
    }
  };

  /**
   * Opens Add Notification dialog
   */
  const handleOpenAddDialog = () => {
    setCurrentNotification({
      title: '',
      description: '',
      sendTo: 'Customer',
      users: [],
    });
    setValidationErrors({});
    setError('');
    setSuccess('');
    setOpenDialog(true);
  };

  /**
   * Closes Add dialog
   */
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setCurrentNotification({
      title: '',
      description: '',
      sendTo: 'Customer',
      users: [],
    });
    setValidationErrors({});
  };

  /**
   * Handles input changes
   */
  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setCurrentNotification(prev => ({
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
   * Handles user IDs input (comma-separated)
   */
  const handleUserIdsChange = (event) => {
    const value = event.target.value;
    // Split by comma and trim whitespace
    const userIds = value.split(',').map(id => id.trim()).filter(id => id !== '');

    setCurrentNotification(prev => ({
      ...prev,
      users: userIds
    }));

    if (validationErrors.users) {
      setValidationErrors(prev => ({
        ...prev,
        users: ''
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
   * Validates notification form
   */
  const validateNotificationForm = () => {
    const errors = {};
    let isValid = true;

    // Title validation
    if (!currentNotification.title.trim()) {
      errors.title = 'Title is required';
      isValid = false;
    } else if (currentNotification.title.trim().length < 3) {
      errors.title = 'Title must be at least 3 characters';
      isValid = false;
    }

    // Description validation
    if (!currentNotification.description.trim()) {
      errors.description = 'Description is required';
      isValid = false;
    } else if (currentNotification.description.trim().length < 10) {
      errors.description = 'Description must be at least 10 characters';
      isValid = false;
    }

    // SendTo validation
    if (!currentNotification.sendTo) {
      errors.sendTo = 'Recipient type is required';
      isValid = false;
    }

    setValidationErrors(errors);
    return isValid;
  };

  /**
   * Handles form submission (Add Notification)
   */
  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    if (!validateNotificationForm()) {
      return;
    }

    const token = getAuthToken();
    if (!token) return;

    setSubmitting(true);

    try {
      const payload = {
        title: currentNotification.title.trim(),
        description: currentNotification.description.trim(),
        sendTo: currentNotification.sendTo,
        users: currentNotification.users,
      };

      const response = await axios.post(
        URLS.AddNotification,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      if (response.data.success) {
        setSuccess(response.data.message || 'Notification sent successfully');
        await fetchNotifications();
        handleCloseDialog();
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(response.data.message || 'Failed to send notification');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError('Failed to send notification');
      }
      console.error('Submit notification error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Opens view details dialog
   */
  const handleViewNotification = (notification) => {
    setViewNotification(notification);
    setOpenViewDialog(true);
  };

  /**
   * Closes view dialog
   */
  const handleCloseViewDialog = () => {
    setOpenViewDialog(false);
    setViewNotification(null);
  };

  /**
   * Opens delete confirmation dialog
   */
  const handleOpenDeleteDialog = (notification) => {
    setNotificationToDelete(notification);
    setError('');
    setSuccess('');
    setOpenDeleteDialog(true);
  };

  /**
   * Closes delete dialog
   */
  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setNotificationToDelete(null);
  };

  /**
   * Handles notification deletion
   */
  const handleDelete = async () => {
    if (!notificationToDelete) return;

    const token = getAuthToken();
    if (!token) return;

    setDeleting(true);
    setError('');

    try {
      const response = await axios.delete(
        `${URLS.DeleteNotification}/${notificationToDelete._id}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      if (response.data.success) {
        setSuccess(response.data.message || 'Notification deleted successfully');
        await fetchNotifications();
        handleCloseDeleteDialog();
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(response.data.message || 'Failed to delete notification');
        handleCloseDeleteDialog();
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/auth/login', { replace: true });
      } else {
        setError('Failed to delete notification');
      }
      console.error('Delete notification error:', err);
      handleCloseDeleteDialog();
    } finally {
      setDeleting(false);
    }
  };

  // Calculate pagination
  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredNotifications.length) : 0;
  const paginatedNotifications = rowsPerPage > 0
    ? filteredNotifications.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
    : filteredNotifications;

  // Loading state
  if (loading) {
    return (
      <PageContainer title="Notifications" description="Manage notifications">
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
    <PageContainer title="Notifications" description="Manage notifications">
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
              Notifications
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
                Notifications Management
              </Typography>

              <Stack direction="row" spacing={2} flexWrap="wrap">
                <TextField
                  size="small"
                  placeholder="Search notifications..."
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
                  startIcon={<SendIcon />}
                  onClick={handleOpenAddDialog}
                  sx={{
                    whiteSpace: 'nowrap',
                    width: { xs: '100%', sm: 'auto' }
                  }}
                >
                  Send Notification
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

        {/* Notifications Table */}
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Table sx={{ minWidth: 650 }} aria-label="notifications table">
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
                <TableCell>Title</TableCell>
                <TableCell>Description</TableCell>
                <TableCell width="120">Send To</TableCell>
                <TableCell width="150">Date & Time</TableCell>
                {/* <TableCell width="100">Status</TableCell> */}
                <TableCell width="180" align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedNotifications.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                    <Typography variant="body1" color="text.secondary">
                      {searchQuery ? `No notifications found matching "${searchQuery}"` : 'No notifications found. Click "Send Notification" to create one.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedNotifications.map((notification, index) => (
                  <TableRow
                    key={notification._id}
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
                        <Badge
                          variant="dot"
                          color={notification.seen ? "default" : "primary"}
                          invisible={notification.seen}
                        >
                          {notification.seen ? (
                            <NotificationsIcon color="action" />
                          ) : (
                            <NotificationsActiveIcon color="primary" />
                          )}
                        </Badge>
                        <Typography variant="body1" fontWeight={600}>
                          {notification.title}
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
                        {notification.description}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={notification.sendTo}
                        size="small"
                        color="info"
                        icon={<PeopleIcon />}
                        sx={{ fontSize: '0.75rem' }}
                      />
                    </TableCell>
                    <TableCell>
                      <Stack spacing={0.5}>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <CalendarIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                          <Typography variant="caption" color="text.secondary">
                            {notification.date}
                          </Typography>
                        </Stack>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <TimeIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                          <Typography variant="caption" color="text.secondary">
                            {notification.time}
                          </Typography>
                        </Stack>
                      </Stack>
                    </TableCell>
                    {/* <TableCell>
                      <Chip
                        label={notification.seen ? 'Seen' : 'Unseen'}
                        color={notification.seen ? 'success' : 'warning'}
                        size="small"
                        sx={{ 
                          fontWeight: 600,
                          fontSize: '0.75rem'
                        }}
                      />
                    </TableCell> */}
                    <TableCell align="center">
                      <Stack direction="row" spacing={1} justifyContent="center">
                        <Tooltip title="View Details" arrow>
                          <IconButton
                            size="small"
                            color="info"
                            onClick={() => handleViewNotification(notification)}
                            sx={{
                              '&:hover': { bgcolor: 'info.lighter' }
                            }}
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Notification" arrow>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleOpenDeleteDialog(notification)}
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
                  <TableCell colSpan={7} />
                </TableRow>
              )}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TablePagination
                  rowsPerPageOptions={[5, 10, 25, { label: 'All', value: -1 }]}
                  colSpan={7}
                  count={filteredNotifications.length}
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

        {/* Add Notification Dialog */}
        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="md"
          fullWidth
          aria-labelledby="notification-dialog-title"
          PaperProps={{
            sx: { borderRadius: 2 }
          }}
        >
          <DialogTitle id="notification-dialog-title">
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Stack direction="row" spacing={1} alignItems="center">
                <SendIcon color="primary" />
                <Typography variant="h5" fontWeight={600}>
                  Send New Notification
                </Typography>
              </Stack>
              <IconButton onClick={handleCloseDialog} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>

          <DialogContent dividers>
            <Grid container spacing={3} sx={{ mt: 0.5 }}>
              {/* Title */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notification Title"
                  name="title"
                  variant="outlined"
                  value={currentNotification.title}
                  onChange={handleInputChange}
                  error={Boolean(validationErrors.title)}
                  helperText={validationErrors.title}
                  disabled={submitting}
                  required
                  placeholder="e.g., New Feature Available"
                />
              </Grid>

              {/* Send To */}
              <Grid item xs={12} sm={6}>
                <FormControl
                  fullWidth
                  error={Boolean(validationErrors.sendTo)}
                  disabled={submitting}
                >
                  <InputLabel>Send To *</InputLabel>
                  <Select
                    name="sendTo"
                    value={currentNotification.sendTo}
                    onChange={handleInputChange}
                    label="Send To *"
                  >
                    <MenuItem value="Customer">Customer</MenuItem>
                    <MenuItem value="Supplier">Supplier</MenuItem>
                    <MenuItem value="All">All Users</MenuItem>
                  </Select>
                  {validationErrors.sendTo && (
                    <FormHelperText>{validationErrors.sendTo}</FormHelperText>
                  )}
                </FormControl>
              </Grid>

              {/* User IDs */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="User IDs (Optional)"
                  name="userIds"
                  variant="outlined"
                  value={currentNotification.users.join(', ')}
                  onChange={handleUserIdsChange}
                  error={Boolean(validationErrors.users)}
                  helperText={validationErrors.users || 'Comma-separated user IDs for specific users'}
                  disabled={submitting}
                  placeholder="e.g., user1, user2, user3"
                />
              </Grid>

              {/* Description */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notification Description"
                  name="description"
                  variant="outlined"
                  multiline
                  rows={4}
                  value={currentNotification.description}
                  onChange={handleInputChange}
                  error={Boolean(validationErrors.description)}
                  helperText={validationErrors.description}
                  disabled={submitting}
                  required
                  placeholder="Write your notification message here..."
                />
              </Grid>

              <Grid item xs={12}>
                <Alert severity="info">
                  <Typography variant="body2">
                    <strong>Note:</strong> This notification will be sent immediately to the selected recipients.
                  </Typography>
                </Alert>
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
              startIcon={submitting ? <CircularProgress size={20} /> : <SendIcon />}
            >
              {submitting ? 'Sending...' : 'Send Notification'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* View Notification Details Dialog */}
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
                Notification Details
              </Typography>
              <IconButton onClick={handleCloseViewDialog} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>

          <DialogContent dividers>
            {viewNotification && (
              <Box>
                <Box sx={{ textAlign: 'center', mb: 3 }}>
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      mx: 'auto',
                      mb: 2,
                      bgcolor: viewNotification.seen ? 'grey.300' : 'primary.main'
                    }}
                  >
                    {viewNotification.seen ? (
                      <NotificationsIcon sx={{ fontSize: 40 }} />
                    ) : (
                      <NotificationsActiveIcon sx={{ fontSize: 40 }} />
                    )}
                  </Avatar>
                  <Typography variant="h6" fontWeight={600} gutterBottom>
                    {viewNotification.title}
                  </Typography>
                  <Stack direction="row" spacing={1} justifyContent="center" sx={{ mb: 1 }}>
                    <Chip
                      label={viewNotification.sendTo}
                      size="small"
                      color="info"
                      icon={<PeopleIcon />}
                    />
                    <Chip
                      label={viewNotification.seen ? 'Seen' : 'Unseen'}
                      color={viewNotification.seen ? 'success' : 'warning'}
                      size="small"
                    />
                  </Stack>
                </Box>

                <Stack spacing={2}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Description
                    </Typography>
                    <Paper sx={{ p: 2, mt: 1, bgcolor: 'grey.50' }}>
                      <Typography variant="body1">
                        {viewNotification.description}
                      </Typography>
                    </Paper>
                  </Box>

                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Date & Time
                    </Typography>
                    <Stack direction="row" spacing={2} sx={{ mt: 0.5 }}>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <CalendarIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                        <Typography variant="body2">
                          {viewNotification.date}
                        </Typography>
                      </Stack>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <TimeIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                        <Typography variant="body2">
                          {viewNotification.time}
                        </Typography>
                      </Stack>
                    </Stack>
                  </Box>

                  {viewNotification.users && viewNotification.users.length > 0 && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Sent to Users ({viewNotification.users.length})
                      </Typography>
                      <Paper sx={{ p: 2, mt: 1, bgcolor: 'grey.50' }}>
                        <Typography variant="body2" sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>
                          {viewNotification.users.join(', ')}
                        </Typography>
                      </Paper>
                    </Box>
                  )}

                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Created Date
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.5 }}>
                      {new Date(viewNotification.logCreatedDate).toLocaleString()}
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
              Are you sure you want to delete the notification{' '}
              <strong>"{notificationToDelete?.title}"</strong>?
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

export default Notifications;
