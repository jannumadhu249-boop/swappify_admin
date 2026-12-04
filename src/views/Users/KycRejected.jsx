import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box, Card, CardContent, Typography, TextField, Alert, CircularProgress,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
    IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Chip, Stack,
    Tooltip, InputAdornment, TablePagination, TableFooter, Breadcrumbs, Link,
    Grid, Button, Avatar,
} from '@mui/material';
import {
    Close as CloseIcon, Search as SearchIcon, Home as HomeIcon,
    NavigateNext as NavigateNextIcon, FirstPage as FirstPageIcon,
    KeyboardArrowLeft, KeyboardArrowRight, LastPage as LastPageIcon,
    Visibility as VisibilityIcon, Cancel as RejectedIcon,
    Email as EmailIcon, Phone as PhoneIcon, LocationOn as LocationIcon,
    Refresh as ReReviewIcon,
} from '@mui/icons-material';
import { IconEye, IconRefresh } from '@tabler/icons-react';
import StyledIconButton from 'src/components/shared/StyledIconButton';
import { useTheme } from '@mui/material/styles';
import axios from 'axios';

import PageContainer from 'src/components/container/PageContainer';
import { URLS, imageUrl } from '../../Url';

/**
 * Custom Pagination Actions Component
 */
function TablePaginationActions(props) {
    const theme = useTheme();
    const { count, page, rowsPerPage, onPageChange } = props;

    return (
        <Box sx={{ flexShrink: 0, ml: 2.5 }}>
            <IconButton onClick={(e) => onPageChange(e, 0)} disabled={page === 0}>
                {theme.direction === 'rtl' ? <LastPageIcon /> : <FirstPageIcon />}
            </IconButton>
            <IconButton onClick={(e) => onPageChange(e, page - 1)} disabled={page === 0}>
                {theme.direction === 'rtl' ? <KeyboardArrowRight /> : <KeyboardArrowLeft />}
            </IconButton>
            <IconButton onClick={(e) => onPageChange(e, page + 1)} disabled={page >= Math.ceil(count / rowsPerPage) - 1}>
                {theme.direction === 'rtl' ? <KeyboardArrowLeft /> : <KeyboardArrowRight />}
            </IconButton>
            <IconButton onClick={(e) => onPageChange(e, Math.max(0, Math.ceil(count / rowsPerPage) - 1))} disabled={page >= Math.ceil(count / rowsPerPage) - 1}>
                {theme.direction === 'rtl' ? <FirstPageIcon /> : <LastPageIcon />}
            </IconButton>
        </Box>
    );
}

/**
 * KYC Rejected Component
 * 
 * Displays users with rejected KYC status
 * Allows viewing details and re-reviewing applications
 */
const KycRejected = () => {
    const navigate = useNavigate();

    // Server state
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);

    // Search and pagination
    const [searchQuery, setSearchQuery] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // View dialog
    const [openViewDialog, setOpenViewDialog] = useState(false);
    const [viewUser, setViewUser] = useState(null);
    const [loadingDetails, setLoadingDetails] = useState(false);

    // Re-review dialog
    const [openReReviewDialog, setOpenReReviewDialog] = useState(false);
    const [userToReReview, setUserToReReview] = useState(null);

    // UI states
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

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
     * Debounced search effect
     */
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchRejectedUsers();
        }, 500);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    /**
     * Fetch rejected users from API
     */
    const fetchRejectedUsers = async () => {
        const token = getAuthToken();
        if (!token) return;

        setLoading(true);
        setError('');

        try {
            let url = URLS.GetUsersByKycStatus;
            if (searchQuery) {
                url += `?searchQuery=${searchQuery}`;
            }
            const response = await axios.post(
                url,
                {
                    KycStatus: 'rejected'
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    timeout: 10000
                }
            );

            setUsers(response?.data?.user || []);
            setFilteredUsers(response?.data?.user || []);
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError('Failed to load rejected applications');
            }
            console.error('Fetch rejected users error:', err);
        } finally {
            setLoading(false);
        }
    };

    /**
     * Fetch user details by ID
     */
    const fetchUserDetails = async (userId) => {
        const token = getAuthToken();
        if (!token) return null;

        setLoadingDetails(true);

        try {
            const response = await axios.post(
                URLS.GetUserById,
                { userId },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    timeout: 10000
                }
            );

            return response?.data?.data || null;
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError('Failed to load user details');
            }
            console.error('Fetch user details error:', err);
            return null;
        } finally {
            setLoadingDetails(false);
        }
    };

    /**
     * Handle view user
     */
    const handleViewUser = async (user) => {
        setOpenViewDialog(true);
        setViewUser(user);

        const details = await fetchUserDetails(user._id);
        if (details) {
            setViewUser(details);
        }
    };

    /**
     * Handle re-review KYC (change status back to pending)
     */
    const handleReReviewKyc = async () => {
        if (!userToReReview) return;

        const token = getAuthToken();
        if (!token) return;

        setUpdating(true);
        setError('');

        try {
            await axios.post(
                URLS.UpdateKycStatus,
                {
                    userId: userToReReview._id,
                    KycStatus: 'pending'
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    timeout: 10000
                }
            );

            setSuccess('Application moved to pending for re-review');
            await fetchRejectedUsers();
            handleCloseReReviewDialog();
            setTimeout(() => setSuccess(''), 5000);
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError(err?.response?.data?.message || 'Failed to re-review application');
            }
            console.error('Re-review KYC error:', err);
            handleCloseReReviewDialog();
        } finally {
            setUpdating(false);
        }
    };

    const handleOpenReReviewDialog = (user) => {
        setUserToReReview(user);
        setOpenReReviewDialog(true);
    };

    const handleCloseReReviewDialog = () => {
        setOpenReReviewDialog(false);
        setUserToReReview(null);
    };

    const handleCloseViewDialog = () => {
        setOpenViewDialog(false);
        setViewUser(null);
    };

    // Pagination
    const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredUsers.length) : 0;
    const paginatedUsers = rowsPerPage > 0
        ? filteredUsers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
        : filteredUsers;



    return (
        <PageContainer title="KYC Rejected" description="Manage rejected KYC applications">
            <Box sx={{ minHeight: '100vh', py: 3 }}>
                {/* Breadcrumb */}
                <Box sx={{ mb: 3 }}>
                    <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />}>
                        <Link underline="hover" sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary', cursor: 'pointer' }} onClick={() => navigate('/')}>
                            <HomeIcon sx={{ mr: 0.5 }} fontSize="small" />Home
                        </Link>
                        <Typography sx={{ color: 'text.secondary' }}>KYC Verification</Typography>
                        <Typography sx={{ color: 'text.primary', fontWeight: 600 }}>Rejected</Typography>
                    </Breadcrumbs>
                </Box>

                {/* Header */}
                <Card elevation={0} sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider', mb: 2 }}>
                    <CardContent sx={{ p: 2 }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
                            <Stack direction="row" spacing={2} alignItems="center">
                                <RejectedIcon sx={{ fontSize: 32, color: 'error.main' }} />
                                <Typography variant="h4" fontWeight={600}>Rejected KYC Applications</Typography>
                                <Chip label={`${filteredUsers.length} Rejected`} size="small" color="error" variant="outlined" />
                            </Stack>
                            <TextField
                                size="small"
                                placeholder="Search users..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setPage(0);
                                }}
                                sx={{ minWidth: { xs: '100%', sm: 300 } }}
                                InputProps={{
                                    startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>
                                }}
                            />
                        </Box>
                    </CardContent>
                </Card>

                {/* Alerts */}
                {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
                {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

                {/* Table */}
                {loading ? (
                    <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
                        <CircularProgress size={60} />
                    </Box>
                ) : (
                    <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                        <Table sx={{ minWidth: 1000 }}>
                            <TableHead>
                                <TableRow sx={{ bgcolor: 'grey.100', '& th': { fontWeight: 600, py: 1, fontSize: '0.813rem', letterSpacing: '0.3px' } }}>
                                    <TableCell width="60">S.No</TableCell>
                                    <TableCell width="80">Avatar</TableCell>
                                    <TableCell>User</TableCell>
                                    <TableCell>Contact</TableCell>
                                    <TableCell>Rejection Reason</TableCell>
                                    <TableCell width="140">Rejected Date</TableCell>
                                    <TableCell width="120" align="center">Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {paginatedUsers.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                                            <Typography color="text.secondary">
                                                {searchQuery ? `No users found matching "${searchQuery}"` : 'No rejected applications found.'}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    paginatedUsers.map((user, index) => (
                                        <TableRow key={user._id} sx={{ '&:nth-of-type(odd)': { bgcolor: 'grey.50' }, '&:hover': { bgcolor: 'action.hover' } }}>
                                            <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                                            <TableCell>
                                                <Avatar src={user.image ? `${imageUrl}${user.image}` : null} sx={{ width: 45, height: 45 }}>
                                                    {user.name?.charAt(0) || 'U'}
                                                </Avatar>
                                            </TableCell>
                                            <TableCell>
                                                <Stack direction="row" spacing={1} alignItems="center">
                                                    <Box>
                                                        <Typography fontWeight={600}>{user.name || 'N/A'}</Typography>
                                                        <Typography variant="caption" color="text.secondary">{user.userUniqueId}</Typography>
                                                    </Box>
                                                    <Tooltip title="Rejected" arrow>
                                                        <RejectedIcon sx={{ fontSize: 18, color: 'error.main' }} />
                                                    </Tooltip>
                                                </Stack>
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2">{user.email || 'N/A'}</Typography>
                                                <Typography variant="caption" color="text.secondary">{user.phone}</Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2" color="error.main" sx={{ maxWidth: 250 }}>
                                                    {user.kycRejectedReason || 'No reason provided'}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2">
                                                    {user.logModifiedDate ? new Date(user.logModifiedDate).toLocaleDateString('en-IN') : '-'}
                                                </Typography>
                                            </TableCell>
                                            <TableCell align="center">
                                                <Stack direction="row" spacing={1} justifyContent="center">
                                                    <Tooltip title="View Details" arrow>
                                                        <StyledIconButton size="small" color="info" onClick={() => navigate(`/users/${user._id}`)}>
                                                            <IconEye size="20" stroke={1.5} />
                                                        </StyledIconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Re-review Application" arrow>
                                                        <StyledIconButton size="small" color="warning" onClick={() => handleOpenReReviewDialog(user)}>
                                                            <IconRefresh size="20" stroke={1.5} />
                                                        </StyledIconButton>
                                                    </Tooltip>
                                                </Stack>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                                {emptyRows > 0 && <TableRow style={{ height: 53 * emptyRows }}><TableCell colSpan={7} /></TableRow>}
                            </TableBody>
                            <TableFooter>
                                <TableRow>
                                    <TablePagination
                                        rowsPerPageOptions={[5, 10, 25, { label: 'All', value: -1 }]}
                                        colSpan={7}
                                        count={filteredUsers.length}
                                        rowsPerPage={rowsPerPage}
                                        page={page}
                                        onPageChange={(e, p) => setPage(p)}
                                        onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                                        ActionsComponent={TablePaginationActions}
                                    />
                                </TableRow>
                            </TableFooter>
                        </Table>
                    </TableContainer>
                )}

                {/* View Dialog */}
                <Dialog open={openViewDialog} onClose={handleCloseViewDialog} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 2 } }}>
                    <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid', borderColor: 'divider', pb: 2 }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                            <RejectedIcon color="error" />
                            <Typography variant="h5" fontWeight={600}>Rejected Application Details</Typography>
                        </Stack>
                        <IconButton onClick={handleCloseViewDialog} size="small"><CloseIcon /></IconButton>
                    </DialogTitle>
                    <DialogContent sx={{ pt: 3 }}>
                        {loadingDetails ? (
                            <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>
                        ) : viewUser && (
                            <Grid container spacing={3}>
                                <Grid item xs={12}>
                                    <Card variant="outlined" sx={{ p: 2 }}>
                                        <Stack direction="row" spacing={3} alignItems="center">
                                            <Avatar src={viewUser.image ? `${imageUrl}${viewUser.image}` : null} sx={{ width: 80, height: 80 }}>
                                                {viewUser.name?.charAt(0) || 'U'}
                                            </Avatar>
                                            <Box>
                                                <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
                                                    <Typography variant="h5" fontWeight={600}>{viewUser.name || 'N/A'}</Typography>
                                                    <Chip icon={<RejectedIcon sx={{ fontSize: 16 }} />} label="Rejected" color="error" size="small" />
                                                </Stack>
                                                <Typography variant="body2" color="text.secondary">
                                                    {viewUser.userUniqueId}
                                                </Typography>
                                            </Box>
                                        </Stack>
                                    </Card>
                                </Grid>
                                <Grid item xs={12}>
                                    <Card variant="outlined" sx={{ p: 2, bgcolor: 'error.lighter', borderColor: 'error.main' }}>
                                        <Typography variant="h6" fontWeight={600} color="error.main" sx={{ mb: 1 }}>Rejection Reason</Typography>
                                        <Typography variant="body1">{viewUser.kycRejectedReason || 'No reason provided'}</Typography>
                                    </Card>
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <Card variant="outlined" sx={{ p: 2, height: '100%' }}>
                                        <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>Contact Information</Typography>
                                        <Stack spacing={2}>
                                            <Stack direction="row" spacing={2}><EmailIcon color="action" /><Typography>{viewUser.email || 'N/A'}</Typography></Stack>
                                            <Stack direction="row" spacing={2}><PhoneIcon color="action" /><Typography>{viewUser.phone}</Typography></Stack>
                                            <Stack direction="row" spacing={2}><LocationIcon color="action" /><Typography>{viewUser.address || 'N/A'}</Typography></Stack>
                                        </Stack>
                                    </Card>
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <Card variant="outlined" sx={{ p: 2, height: '100%' }}>
                                        <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>Personal Information</Typography>
                                        <Grid container spacing={2}>
                                            <Grid item xs={12}>
                                                <Typography variant="caption" color="text.secondary">Gender</Typography>
                                                <Typography>{viewUser.gender || 'N/A'}</Typography>
                                            </Grid>
                                            <Grid item xs={12}>
                                                <Typography variant="caption" color="text.secondary">Date of Birth</Typography>
                                                <Typography>{viewUser.dob ? new Date(viewUser.dob).toLocaleDateString() : 'N/A'}</Typography>
                                            </Grid>
                                            <Grid item xs={12}>
                                                <Typography variant="caption" color="text.secondary">Aadhaar Number</Typography>
                                                <Typography>{viewUser.adharNumber || 'N/A'}</Typography>
                                            </Grid>
                                        </Grid>
                                    </Card>
                                </Grid>
                                <Grid item xs={12}>
                                    <Card variant="outlined" sx={{ p: 2 }}>
                                        <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>Submitted Documents</Typography>
                                        <Grid container spacing={2}>
                                            {viewUser.adharFrontImage && (
                                                <Grid item xs={6}>
                                                    <Typography variant="caption" color="text.secondary">Aadhaar Front</Typography>
                                                    <Box sx={{ mt: 0.5 }}>
                                                        <Avatar
                                                            src={`${imageUrl}${viewUser.adharFrontImage}`}
                                                            variant="rounded"
                                                            sx={{ width: '100%', height: 150, cursor: 'pointer' }}
                                                            onClick={() => window.open(`${imageUrl}${viewUser.adharFrontImage}`, '_blank')}
                                                        />
                                                    </Box>
                                                </Grid>
                                            )}
                                            {viewUser.adharBackImage && (
                                                <Grid item xs={6}>
                                                    <Typography variant="caption" color="text.secondary">Aadhaar Back</Typography>
                                                    <Box sx={{ mt: 0.5 }}>
                                                        <Avatar
                                                            src={`${imageUrl}${viewUser.adharBackImage}`}
                                                            variant="rounded"
                                                            sx={{ width: '100%', height: 150, cursor: 'pointer' }}
                                                            onClick={() => window.open(`${imageUrl}${viewUser.adharBackImage}`, '_blank')}
                                                        />
                                                    </Box>
                                                </Grid>
                                            )}
                                        </Grid>
                                    </Card>
                                </Grid>
                            </Grid>
                        )}
                    </DialogContent>
                    <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                        <Button onClick={handleCloseViewDialog} variant="outlined">Close</Button>
                        {viewUser && (
                            <Button
                                variant="contained"
                                color="warning"
                                startIcon={<ReReviewIcon />}
                                onClick={() => {
                                    handleCloseViewDialog();
                                    handleOpenReReviewDialog(viewUser);
                                }}
                            >
                                Re-review Application
                            </Button>
                        )}
                    </DialogActions>
                </Dialog>

                {/* Re-review Dialog */}
                <Dialog open={openReReviewDialog} onClose={handleCloseReReviewDialog} maxWidth="xs" fullWidth>
                    <DialogTitle>Re-review Application</DialogTitle>
                    <DialogContent>
                        <Typography>
                            Are you sure you want to move <strong>{userToReReview?.name}</strong>'s application back to pending for re-review?
                        </Typography>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleCloseReReviewDialog} disabled={updating}>Cancel</Button>
                        <Button onClick={handleReReviewKyc} variant="contained" color="warning" disabled={updating} startIcon={updating ? <CircularProgress size={18} /> : null}>
                            {updating ? 'Processing...' : 'Confirm Re-review'}
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </PageContainer>
    );
};

export default KycRejected;
