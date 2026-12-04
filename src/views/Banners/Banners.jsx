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
    Tabs,
    Tab,
    Badge,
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
    Image as BannerIcon,
} from '@mui/icons-material';
import { IconDeviceMobile, IconWorld } from '@tabler/icons-react';
import { useTheme } from '@mui/material/styles';
import axios from 'axios';

// components
import PageContainer from 'src/components/container/PageContainer';
import { URLS, imageUrl } from '../../Url';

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
 * Banners Management Component with App Banners & Web Banners tabs
 */
const Banners = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    // Active Tab state: 'app' or 'web'
    const [activeTab, setActiveTab] = useState('app');

    // Server state
    const [appBanners, setAppBanners] = useState([]);
    const [webBanners, setWebBanners] = useState([]);
    const [filteredBanners, setFilteredBanners] = useState([]);
    const [categories, setCategories] = useState([]);

    // Search and pagination state
    const [searchQuery, setSearchQuery] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // Dialog states
    const [openDialog, setOpenDialog] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [currentBanner, setCurrentBanner] = useState({
        name: '',
        categoryId: '',
        image: null,
    });
    const [imagePreview, setImagePreview] = useState(null);

    // Delete confirmation dialog state
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [bannerToDelete, setBannerToDelete] = useState(null);

    // View details dialog state
    const [openViewDialog, setOpenViewDialog] = useState(false);
    const [viewBanner, setViewBanner] = useState(null);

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
        const loadAll = async () => {
            setLoading(true);
            await Promise.all([fetchAppBanners(), fetchWebBanners(), fetchCategories()]);
            setLoading(false);
        };
        loadAll();
    }, []);

    /**
     * Filter banners when search query, active tab, or banners list changes
     */
    useEffect(() => {
        const currentList = activeTab === 'app' ? appBanners : webBanners;
        if (searchQuery.trim() === '') {
            setFilteredBanners(currentList);
        } else {
            const filtered = currentList.filter((banner) =>
                banner.name?.toLowerCase().includes(searchQuery.toLowerCase())
            );
            setFilteredBanners(filtered);
        }
        setPage(0);
    }, [searchQuery, activeTab, appBanners, webBanners]);

    /**
     * Fetches all App Banners from API
     */
    const fetchAppBanners = async () => {
        const token = getAuthToken();
        if (!token) return;

        try {
            const response = await axios.post(
                URLS.GetAllBanners,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    timeout: 10000,
                }
            );

            if (response.data.success) {
                setAppBanners(response.data.banners || []);
            } else {
                setError(response.data.message || 'Failed to fetch app banners');
            }
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                console.error('Fetch app banners error:', err);
            }
        }
    };

    /**
     * Fetches all Web Banners from API
     */
    const fetchWebBanners = async () => {
        const token = getAuthToken();
        if (!token) return;

        try {
            const response = await axios.post(
                URLS.GetAllWebBanners,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    timeout: 10000,
                }
            );

            if (response.data.success) {
                setWebBanners(response.data.banners || []);
            } else {
                setError(response.data.message || 'Failed to fetch web banners');
            }
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                console.error('Fetch web banners error:', err);
            }
        }
    };

    /**
     * Fetches all categories for dropdown
     */
    const fetchCategories = async () => {
        const token = getAuthToken();
        if (!token) return;

        try {
            const response = await axios.post(
                URLS.GetAllCategories,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    timeout: 10000,
                }
            );

            if (response.data.success) {
                setCategories(response.data.category || []);
            }
        } catch (err) {
            console.error('Fetch categories error:', err);
        }
    };

    /**
     * Handle Tab change
     */
    const handleTabChange = (event, newTab) => {
        setActiveTab(newTab);
        setSearchQuery('');
        setError('');
        setSuccess('');
    };

    /**
     * Get category name by ID
     */
    const getCategoryNameById = (categoryId) => {
        const category = categories.find((cat) => cat._id === categoryId);
        return category ? category.name : 'Unknown Category';
    };

    /**
     * Get category icon by ID
     */
    const getCategoryIconById = (categoryId) => {
        const category = categories.find((cat) => cat._id === categoryId);
        return category ? category.icon : '📁';
    };

    /**
     * Opens Add Banner dialog
     */
    const handleOpenAddDialog = () => {
        setCurrentBanner({
            name: '',
            categoryId: '',
            image: null,
        });
        setImagePreview(null);
        setValidationErrors({});
        setError('');
        setSuccess('');
        setIsEditMode(false);
        setOpenDialog(true);
    };

    /**
     * Opens Edit Banner dialog
     */
    const handleOpenEditDialog = (banner) => {
        setCurrentBanner({
            id: banner._id,
            name: banner.name,
            categoryId: banner.categoryId || '',
            image: null,
        });

        // Set image preview if exists
        if (banner.image) {
            setImagePreview(
                banner.image.startsWith('http')
                    ? banner.image
                    : `${imageUrl}${banner.image}`
            );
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
        setCurrentBanner({
            name: '',
            categoryId: '',
            image: null,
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

        setCurrentBanner((prev) => ({
            ...prev,
            [name]: value,
        }));

        if (validationErrors[name]) {
            setValidationErrors((prev) => ({
                ...prev,
                [name]: '',
            }));
        }
    };

    /**
     * Handles file input change
     */
    const handleFileChange = (event) => {
        const file = event.target.files[0];

        if (file) {
            const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
            if (!validTypes.includes(file.type)) {
                setValidationErrors((prev) => ({
                    ...prev,
                    image: 'Please select a valid image file (JPEG, PNG, GIF, WebP)',
                }));
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                setValidationErrors((prev) => ({
                    ...prev,
                    image: 'Image size should not exceed 5MB',
                }));
                return;
            }

            setCurrentBanner((prev) => ({
                ...prev,
                image: file,
            }));

            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);

            if (validationErrors.image) {
                setValidationErrors((prev) => ({
                    ...prev,
                    image: '',
                }));
            }
        }
    };

    const handleSearchChange = (event) => {
        setSearchQuery(event.target.value);
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    /**
     * Validates banner form
     */
    const validateBannerForm = () => {
        const errors = {};
        let isValid = true;

        if (!currentBanner.name.trim()) {
            errors.name = 'Banner name is required';
            isValid = false;
        } else if (currentBanner.name.trim().length < 2) {
            errors.name = 'Banner name must be at least 2 characters';
            isValid = false;
        }

        if (!currentBanner.categoryId) {
            errors.categoryId = 'Category is required';
            isValid = false;
        }

        if (!isEditMode && !currentBanner.image) {
            errors.image = 'Banner image is required';
            isValid = false;
        }

        setValidationErrors(errors);
        return isValid;
    };

    /**
     * Handles form submission (Add/Edit Banner for App or Web)
     */
    const handleSubmit = async () => {
        setError('');
        setSuccess('');

        if (!validateBannerForm()) {
            return;
        }

        const token = getAuthToken();
        if (!token) return;

        setSubmitting(true);

        try {
            const formData = new FormData();
            formData.append('name', currentBanner.name.trim());
            formData.append('categoryId', currentBanner.categoryId);

            if (currentBanner.image) {
                formData.append('image', currentBanner.image);
            }

            let response;
            const isWeb = activeTab === 'web';
            const bannerTypeLabel = isWeb ? 'Web Banner' : 'App Banner';

            if (isEditMode) {
                // Edit existing banner
                const editUrl = isWeb
                    ? `${URLS.EditWebBanner}/${currentBanner.id}`
                    : `${URLS.EditBanner}/${currentBanner.id}`;

                response = await axios.put(editUrl, formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        Authorization: `Bearer ${token}`,
                    },
                    timeout: 15000,
                });
            } else {
                // Add new banner
                const addUrl = isWeb ? URLS.AddWebBanner : URLS.AddBanner;

                response = await axios.post(addUrl, formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        Authorization: `Bearer ${token}`,
                    },
                    timeout: 15000,
                });
            }

            if (response.data.success) {
                setSuccess(response.data.message || `${bannerTypeLabel} ${isEditMode ? 'updated' : 'added'} successfully`);
                if (isWeb) {
                    await fetchWebBanners();
                } else {
                    await fetchAppBanners();
                }
                handleCloseDialog();
                setTimeout(() => setSuccess(''), 5000);
            } else {
                setError(response.data.message || `Failed to ${isEditMode ? 'update' : 'add'} ${bannerTypeLabel.toLowerCase()}`);
            }
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError(err?.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'add'} banner`);
            }
            console.error('Submit banner error:', err);
        } finally {
            setSubmitting(false);
        }
    };

    /**
     * Opens view details dialog
     */
    const handleViewBanner = (banner) => {
        setViewBanner(banner);
        setOpenViewDialog(true);
    };

    /**
     * Closes view dialog
     */
    const handleCloseViewDialog = () => {
        setOpenViewDialog(false);
        setViewBanner(null);
    };

    /**
     * Opens delete confirmation dialog
     */
    const handleOpenDeleteDialog = (banner) => {
        setBannerToDelete(banner);
        setError('');
        setSuccess('');
        setOpenDeleteDialog(true);
    };

    /**
     * Closes delete dialog
     */
    const handleCloseDeleteDialog = () => {
        setOpenDeleteDialog(false);
        setBannerToDelete(null);
    };

    /**
     * Handles banner deletion (App or Web)
     */
    const handleDelete = async () => {
        if (!bannerToDelete) return;

        const token = getAuthToken();
        if (!token) return;

        setDeleting(true);
        setError('');

        try {
            const isWeb = activeTab === 'web';
            const deleteUrl = isWeb
                ? `${URLS.DeleteWebBanner}/${bannerToDelete._id}`
                : `${URLS.DeleteBanner}/${bannerToDelete._id}`;

            const response = await axios.delete(deleteUrl, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                timeout: 10000,
            });

            if (response.data.success) {
                setSuccess(response.data.message || `${isWeb ? 'Web' : 'App'} banner deleted successfully`);
                if (isWeb) {
                    await fetchWebBanners();
                } else {
                    await fetchAppBanners();
                }
                handleCloseDeleteDialog();
                setTimeout(() => setSuccess(''), 5000);
            } else {
                setError(response.data.message || 'Failed to delete banner');
                handleCloseDeleteDialog();
            }
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError(err?.response?.data?.message || 'Failed to delete banner');
            }
            console.error('Delete banner error:', err);
            handleCloseDeleteDialog();
        } finally {
            setDeleting(false);
        }
    };

    // Calculate pagination
    const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredBanners.length) : 0;
    const paginatedBanners =
        rowsPerPage > 0
            ? filteredBanners.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
            : filteredBanners;

    const bannerTypeLabel = activeTab === 'web' ? 'Web Banner' : 'App Banner';

    // Loading state
    if (loading) {
        return (
            <PageContainer title="Banners" description="Manage app and web banners">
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
        <PageContainer title="Banners" description="Manage app and web banners">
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
                                transition: 'color 0.2s',
                            }}
                            onClick={() => navigate('/')}
                        >
                            <HomeIcon sx={{ mr: 0.5 }} fontSize="small" />
                            Home
                        </Link>
                        <Link
                            underline="hover"
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                color: 'text.secondary',
                                cursor: 'pointer',
                            }}
                            onClick={() => navigate('/banners')}
                        >
                            Banners
                        </Link>
                        <Typography
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                color: 'text.primary',
                                fontWeight: 600,
                            }}
                        >
                            {activeTab === 'web' ? 'Web Banners' : 'App Banners'}
                        </Typography>
                    </Breadcrumbs>
                </Box>

                {/* Tabs Bar: App Banners & Web Banners */}
                <Card
                    elevation={0}
                    sx={{
                        borderRadius: 3,
                        border: '1px solid',
                        borderColor: 'divider',
                        mb: 2.5,
                        px: 2,
                        pt: 1,
                        bgcolor: 'background.paper',
                    }}
                >
                    <Tabs
                        value={activeTab}
                        onChange={handleTabChange}
                        textColor="primary"
                        indicatorColor="primary"
                        sx={{
                            '& .MuiTab-root': {
                                minHeight: 48,
                                textTransform: 'none',
                                fontWeight: 700,
                                fontSize: '14px',
                                px: 3,
                                mr: 1,
                                borderRadius: '8px 8px 0 0',
                                transition: 'all 0.2s',
                            },
                        }}
                    >
                        <Tab
                            value="app"
                            label={
                                <Stack direction="row" alignItems="center" spacing={1}>
                                    <span>App Banners</span>
                                    <Chip
                                        label={appBanners.length}
                                        size="small"
                                        color={activeTab === 'app' ? 'primary' : 'default'}
                                        sx={{ height: 20, fontSize: '11px', fontWeight: 700 }}
                                    />
                                </Stack>
                            }
                            icon={<IconDeviceMobile size={19} />}
                            iconPosition="start"
                        />
                        <Tab
                            value="web"
                            label={
                                <Stack direction="row" alignItems="center" spacing={1}>
                                    <span>Web Banners</span>
                                    <Chip
                                        label={webBanners.length}
                                        size="small"
                                        color={activeTab === 'web' ? 'primary' : 'default'}
                                        sx={{ height: 20, fontSize: '11px', fontWeight: 700 }}
                                    />
                                </Stack>
                            }
                            icon={<IconWorld size={19} />}
                            iconPosition="start"
                        />
                    </Tabs>
                </Card>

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
                    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
                            <Box>
                                <Typography variant="h4" fontWeight={700}>
                                    {activeTab === 'web' ? 'Web Banners' : 'App Banners'}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {activeTab === 'web'
                                        ? 'Manage promotional banners and advertisements displayed on the website'
                                        : 'Manage promotional banners displayed on the mobile application'}
                                </Typography>
                            </Box>

                            <Stack direction="row" spacing={2} flexWrap="wrap">
                                <TextField
                                    size="small"
                                    placeholder={`Search ${activeTab === 'web' ? 'web' : 'app'} banners...`}
                                    variant="outlined"
                                    value={searchQuery}
                                    onChange={handleSearchChange}
                                    sx={{
                                        minWidth: { xs: '100%', sm: 260 },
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
                                <Button
                                    variant="contained"
                                    startIcon={<AddIcon />}
                                    onClick={handleOpenAddDialog}
                                    sx={{ whiteSpace: 'nowrap', borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                                >
                                    Add {bannerTypeLabel}
                                </Button>
                            </Stack>
                        </Box>
                    </CardContent>
                </Card>

                {/* Alert Messages */}
                {error && (
                    <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError('')}>
                        {error}
                    </Alert>
                )}

                {success && (
                    <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setSuccess('')}>
                        {success}
                    </Alert>
                )}

                {/* Banners Table */}
                <TableContainer
                    component={Paper}
                    elevation={0}
                    sx={{
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: 'divider',
                    }}
                >
                    <Table sx={{ minWidth: 650 }} aria-label="banners table">
                        <TableHead>
                            <TableRow
                                sx={{
                                    bgcolor: 'grey.100',
                                    '& th': {
                                        fontWeight: 600,
                                        fontSize: '0.813rem',
                                        letterSpacing: '0.3px',
                                        py: 1.2,
                                        color: 'text.primary',
                                    },
                                }}
                            >
                                <TableCell width="80">S.No</TableCell>
                                <TableCell width="140">Banner Preview</TableCell>
                                <TableCell>Banner Name</TableCell>
                                <TableCell>Category</TableCell>
                                <TableCell width="120">Status</TableCell>
                                <TableCell width="180">Created At</TableCell>
                                <TableCell width="180" align="center">
                                    Actions
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {paginatedBanners.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                                        <Typography variant="body1" color="text.secondary">
                                            {searchQuery
                                                ? `No ${activeTab === 'web' ? 'web' : 'app'} banners found matching "${searchQuery}"`
                                                : `No ${activeTab === 'web' ? 'web' : 'app'} banners found. Click "Add ${bannerTypeLabel}" to create one.`}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                paginatedBanners.map((banner, index) => (
                                    <TableRow
                                        key={banner._id}
                                        sx={{
                                            '&:nth-of-type(odd)': { bgcolor: 'grey.50' },
                                            '&:hover': {
                                                bgcolor: 'action.hover',
                                            },
                                            '&:last-child td': { borderBottom: 0 },
                                        }}
                                    >
                                        <TableCell>
                                            <Typography variant="body2" fontWeight={500}>
                                                {page * rowsPerPage + index + 1}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Avatar
                                                src={
                                                    banner.image
                                                        ? banner.image.startsWith('http')
                                                            ? banner.image
                                                            : `${imageUrl}${banner.image}`
                                                        : null
                                                }
                                                alt={banner.name}
                                                variant="rounded"
                                                sx={{
                                                    width: 90,
                                                    height: 52,
                                                    borderRadius: 1.5,
                                                    boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
                                                    border: '1px solid #e2e8f0',
                                                }}
                                            >
                                                <BannerIcon />
                                            </Avatar>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="subtitle2" fontWeight={700}>
                                                {banner.name}
                                            </Typography>
                                            {/* <Typography variant="caption" color="text.disabled" sx={{ fontFamily: 'monospace' }}>
                                                ID: {banner._id?.slice(0, 8)}...
                                            </Typography> */}
                                        </TableCell>
                                        <TableCell>
                                            <Stack direction="row" spacing={1} alignItems="center">
                                                <Typography variant="body1">
                                                    {getCategoryIconById(banner.categoryId)}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary" fontWeight={500}>
                                                    {getCategoryNameById(banner.categoryId)}
                                                </Typography>
                                            </Stack>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={banner.status || 'active'}
                                                color={banner.status === 'active' ? 'success' : 'error'}
                                                size="small"
                                                sx={{
                                                    textTransform: 'capitalize',
                                                    fontWeight: 600,
                                                    fontSize: '0.75rem',
                                                    borderRadius: '6px',
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" color="text.secondary">
                                                {banner.logCreatedDate
                                                    ? new Date(banner.logCreatedDate).toLocaleDateString('en-IN', {
                                                          day: '2-digit',
                                                          month: 'short',
                                                          year: 'numeric',
                                                      })
                                                    : '-'}
                                            </Typography>
                                        </TableCell>
                                        <TableCell align="center">
                                            <Stack direction="row" spacing={1} justifyContent="center">
                                                <Tooltip title="View Details" arrow>
                                                    <IconButton
                                                        size="small"
                                                        color="info"
                                                        onClick={() => handleViewBanner(banner)}
                                                        sx={{
                                                            '&:hover': { bgcolor: 'info.lighter' },
                                                        }}
                                                    >
                                                        <VisibilityIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Edit Banner" arrow>
                                                    <IconButton
                                                        size="small"
                                                        color="primary"
                                                        onClick={() => handleOpenEditDialog(banner)}
                                                        sx={{
                                                            '&:hover': { bgcolor: 'primary.lighter' },
                                                        }}
                                                    >
                                                        <EditIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Delete Banner" arrow>
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => handleOpenDeleteDialog(banner)}
                                                        sx={{
                                                            '&:hover': { bgcolor: 'error.lighter' },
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
                                    count={filteredBanners.length}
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

                {/* Add/Edit Banner Dialog */}
                <Dialog
                    open={openDialog}
                    onClose={handleCloseDialog}
                    maxWidth="sm"
                    fullWidth
                    PaperProps={{
                        sx: { borderRadius: 3 },
                    }}
                >
                    <DialogTitle
                        sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            borderBottom: '1px solid',
                            borderColor: 'divider',
                            pb: 2,
                        }}
                    >
                        <Typography variant="h5" fontWeight={600}>
                            {isEditMode ? `Edit ${bannerTypeLabel}` : `Add New ${bannerTypeLabel}`}
                        </Typography>
                        <IconButton onClick={handleCloseDialog} size="small" sx={{ color: 'grey.500' }}>
                            <CloseIcon />
                        </IconButton>
                    </DialogTitle>

                    <DialogContent sx={{ pt: 3 }}>
                        <Stack spacing={3} sx={{ mt: 2 }}>
                            {/* Banner Name */}
                            <TextField
                                fullWidth
                                label="Banner Name"
                                name="name"
                                value={currentBanner.name}
                                onChange={handleInputChange}
                                error={Boolean(validationErrors.name)}
                                helperText={validationErrors.name}
                                placeholder="Enter banner name"
                                required
                            />

                            {/* Category Selection */}
                            <FormControl fullWidth error={Boolean(validationErrors.categoryId)} required>
                                <InputLabel>Category</InputLabel>
                                <Select
                                    name="categoryId"
                                    value={currentBanner.categoryId}
                                    onChange={handleInputChange}
                                    label="Category"
                                >
                                    {categories.map((category) => (
                                        <MenuItem key={category._id} value={category._id}>
                                            <Stack direction="row" spacing={1} alignItems="center">
                                                <Typography>{category.icon}</Typography>
                                                <Typography>{category.name}</Typography>
                                            </Stack>
                                        </MenuItem>
                                    ))}
                                </Select>
                                {validationErrors.categoryId && (
                                    <FormHelperText>{validationErrors.categoryId}</FormHelperText>
                                )}
                            </FormControl>

                            {/* Image Upload */}
                            <Box>
                                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                                    Banner Image {!isEditMode && <span style={{ color: 'red' }}>*</span>}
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
                                            bgcolor: 'primary.lighter',
                                        },
                                    }}
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    {imagePreview ? (
                                        <Box>
                                            <Box
                                                component="img"
                                                src={imagePreview}
                                                alt="Preview"
                                                sx={{
                                                    maxWidth: '100%',
                                                    maxHeight: 160,
                                                    objectFit: 'contain',
                                                    borderRadius: 1,
                                                    mb: 1,
                                                }}
                                            />
                                            <Typography variant="body2" color="text.secondary">
                                                Click to change image
                                            </Typography>
                                        </Box>
                                    ) : (
                                        <Box>
                                            <CloudUploadIcon sx={{ fontSize: 48, color: 'grey.400', mb: 1 }} />
                                            <Typography variant="body1" color="text.secondary">
                                                Click to upload {bannerTypeLabel.toLowerCase()} image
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
                        <Button onClick={handleCloseDialog} variant="outlined" disabled={submitting}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSubmit}
                            variant="contained"
                            disabled={submitting}
                            startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : null}
                            sx={{ textTransform: 'none', fontWeight: 600 }}
                        >
                            {submitting
                                ? 'Saving...'
                                : isEditMode
                                ? `Update ${bannerTypeLabel}`
                                : `Add ${bannerTypeLabel}`}
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* View Banner Dialog */}
                <Dialog
                    open={openViewDialog}
                    onClose={handleCloseViewDialog}
                    maxWidth="sm"
                    fullWidth
                    PaperProps={{
                        sx: { borderRadius: 3 },
                    }}
                >
                    <DialogTitle
                        sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            borderBottom: '1px solid',
                            borderColor: 'divider',
                            pb: 2,
                        }}
                    >
                        <Typography variant="h5" fontWeight={600}>
                            {bannerTypeLabel} Details
                        </Typography>
                        <IconButton onClick={handleCloseViewDialog} size="small" sx={{ color: 'grey.500' }}>
                            <CloseIcon />
                        </IconButton>
                    </DialogTitle>

                    <DialogContent sx={{ pt: 3 }}>
                        {viewBanner && (
                            <Stack spacing={3}>
                                {/* Banner Image */}
                                <Box sx={{ textAlign: 'center' }}>
                                    {viewBanner.image ? (
                                        <Box
                                            component="img"
                                            src={
                                                viewBanner.image.startsWith('http')
                                                    ? viewBanner.image
                                                    : `${imageUrl}${viewBanner.image}`
                                            }
                                            alt={viewBanner.name}
                                            sx={{
                                                maxWidth: '100%',
                                                maxHeight: 220,
                                                objectFit: 'contain',
                                                borderRadius: 2,
                                                border: '1px solid',
                                                borderColor: 'divider',
                                            }}
                                        />
                                    ) : (
                                        <Avatar variant="rounded" sx={{ width: 120, height: 80, mx: 'auto', mb: 2 }}>
                                            <BannerIcon sx={{ fontSize: 40 }} />
                                        </Avatar>
                                    )}
                                </Box>

                                {/* Banner Name */}
                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                        Banner Name
                                    </Typography>
                                    <Typography variant="h6" fontWeight={600}>
                                        {viewBanner.name}
                                    </Typography>
                                </Box>

                                {/* Category */}
                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                        Category
                                    </Typography>
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <Typography variant="h6">{getCategoryIconById(viewBanner.categoryId)}</Typography>
                                        <Typography variant="body1">{getCategoryNameById(viewBanner.categoryId)}</Typography>
                                    </Stack>
                                </Box>

                                {/* Status */}
                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                        Status
                                    </Typography>
                                    <Chip
                                        label={viewBanner.status || 'active'}
                                        color={viewBanner.status === 'active' ? 'success' : 'error'}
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
                                        {viewBanner.logCreatedDate
                                            ? new Date(viewBanner.logCreatedDate).toLocaleString('en-IN')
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
                                handleOpenEditDialog(viewBanner);
                            }}
                            variant="contained"
                            startIcon={<EditIcon />}
                            sx={{ textTransform: 'none', fontWeight: 600 }}
                        >
                            Edit {bannerTypeLabel}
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
                        sx: { borderRadius: 3 },
                    }}
                >
                    <DialogTitle
                        sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            borderBottom: '1px solid',
                            borderColor: 'divider',
                            pb: 2,
                        }}
                    >
                        <Typography variant="h5" fontWeight={600} color="error">
                            Delete {bannerTypeLabel}
                        </Typography>
                        <IconButton onClick={handleCloseDeleteDialog} size="small" sx={{ color: 'grey.500' }}>
                            <CloseIcon />
                        </IconButton>
                    </DialogTitle>

                    <DialogContent sx={{ pt: 3 }}>
                        <Typography variant="body1">
                            Are you sure you want to delete <strong>{bannerToDelete?.name}</strong>? This action cannot be
                            undone.
                        </Typography>
                    </DialogContent>

                    <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                        <Button onClick={handleCloseDeleteDialog} variant="outlined" disabled={deleting}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleDelete}
                            variant="contained"
                            color="error"
                            disabled={deleting}
                            startIcon={deleting ? <CircularProgress size={18} color="inherit" /> : <DeleteIcon />}
                            sx={{ textTransform: 'none', fontWeight: 600 }}
                        >
                            {deleting ? 'Deleting...' : 'Delete'}
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </PageContainer>
    );
};

export default Banners;
