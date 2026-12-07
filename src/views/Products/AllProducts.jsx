import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Button,
    TextField,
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
    AvatarGroup,
    Grid,
    CircularProgress,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
} from '@mui/material';
import {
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
    Inventory as ProductIcon,
    PlayCircleOutline as VideoIcon,
    CheckCircle as ApproveIcon,
    Cancel as RejectIcon,
} from '@mui/icons-material';
import { IconEye, IconCheck, IconBan, IconTrash } from '@tabler/icons-react';
import { useTheme } from '@mui/material/styles';
import axios from 'axios';
import { URLS, getMediaUrl } from '../../Url';
import { hasPermission } from 'src/utils/permissions';
import StyledIconButton from 'src/components/shared/StyledIconButton';

// components
import PageContainer from 'src/components/container/PageContainer';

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

const AllProducts = () => {
    const title = "All Products";
    const breadcrumbTitle = "All Products";
    const showStatusColumn = true;

    const navigate = useNavigate();

    // Data state
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    // Search and pagination state
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // View details dialog state
    const [openViewDialog, setOpenViewDialog] = useState(false);
    const [viewProduct, setViewProduct] = useState(null);

    // Video player dialog state
    const [openVideoDialog, setOpenVideoDialog] = useState(false);
    const [videoProduct, setVideoProduct] = useState(null);

    // Delete confirmation dialog state
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [productToDelete, setProductToDelete] = useState(null);

    // Reject confirmation dialog state
    const [rejectedReason, setRejectedReason] = useState('');
    const [openRejectDialog, setOpenRejectDialog] = useState(false);
    const [productToReject, setProductToReject] = useState(null);

    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            let url = URLS.GetAllProducts;
            if (searchQuery) {
                url += `?searchQuery=${searchQuery}`;
            }
            const response = await axios.post(url, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data && response.data.products) {
                setProducts(response.data.products);
            }
        } catch (error) {
            console.error("Error fetching products:", error);
        } finally {
            setLoading(false);
        }
    }, [searchQuery]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchProducts();
        }, 500);
        return () => clearTimeout(timer);
    }, [fetchProducts]);

    // Filter products based on search
    // Filter products based on search (Now handled on server)
    // Apply client-side status filtering
    const filteredProducts = statusFilter === 'all' 
        ? products 
        : products.filter(product => product.status === statusFilter);

    // Pagination
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleSearchChange = (event) => {
        setSearchQuery(event.target.value);
        setPage(0);
    };

    const handleStatusFilterChange = (event) => {
        setStatusFilter(event.target.value);
        setPage(0);
    };

    // View product
    const handleViewProduct = (product) => {
        setViewProduct(product);
        setOpenViewDialog(true);
    };

    const handleCloseViewDialog = () => {
        setOpenViewDialog(false);
        setViewProduct(null);
    };

    // Delete product
    const handleOpenDeleteDialog = (product) => {
        setProductToDelete(product);
        setOpenDeleteDialog(true);
    };

    const handleCloseDeleteDialog = () => {
        setOpenDeleteDialog(false);
        setProductToDelete(null);
    };

    const handleDeleteProduct = () => {
        // Static - just close the dialog
        handleCloseDeleteDialog();
    };

    // Reject product
    const handleOpenRejectDialog = (product) => {
        setProductToReject(product);
        setRejectedReason('');
        setOpenRejectDialog(true);
    };

    const handleCloseRejectDialog = () => {
        setOpenRejectDialog(false);
        setProductToReject(null);
        setRejectedReason('');
    };

    // API Actions
    const updateStatus = async (productId, status, reason = null) => {
        try {
            const token = localStorage.getItem('token');
            const payload = { productId, status };
            if (reason) payload.rejectedReason = reason;

            await axios.post(URLS.UpdateProductStatus, payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            fetchProducts();

            if (status === 'rejected') handleCloseRejectDialog();
            if (openViewDialog) handleCloseViewDialog();

        } catch (error) {
            console.error("Error updating product status:", error);
            // Optionally add error handling UI here
        }
    };

    // Format price
    const formatPrice = (price) => {
        // If price is a string and already contains commas, return as-is
        if (typeof price === 'string' && price.includes(',')) {
            return `₹${price}`;
        }

        // Otherwise, format the number
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(price);
    };

    // Get status color
    const getStatusColor = (status) => {
        switch (status) {
            case 'verified': return 'success';
            case 'pending': return 'warning';
            case 'unverified': return 'info';
            case 'rejected': return 'error';
            default: return 'default';
        }
    };

    // Calculate pagination
    const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredProducts.length) : 0;
    const paginatedProducts = rowsPerPage > 0
        ? filteredProducts.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
        : filteredProducts;

    return (
        <PageContainer title={title} description={`Manage ${title.toLowerCase()}`} >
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
                            {breadcrumbTitle}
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
                    <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
                            <Stack direction="row" spacing={2} alignItems="center">
                                <ProductIcon sx={{ fontSize: 32, color: 'primary.main' }} />
                                <Box>
                                    <Typography variant="h4" fontWeight={600}>
                                        {title}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                        Manage and monitor all product listings
                                    </Typography>
                                </Box>
                            </Stack>

                            <Stack direction="row" spacing={1.5} flexWrap="wrap" alignItems="center">
                                <TextField
                                    size="small"
                                    placeholder="Search products..."
                                    variant="outlined"
                                    value={searchQuery}
                                    onChange={handleSearchChange}
                                    sx={{
                                        minWidth: { xs: '100%', sm: 230 },
                                        '& .MuiOutlinedInput-root': {
                                            bgcolor: 'background.paper',
                                            borderRadius: 2,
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
                                        onChange={handleStatusFilterChange}
                                        sx={{ borderRadius: 2, bgcolor: 'background.paper' }}
                                    >
                                        <MenuItem value="all">All Status</MenuItem>
                                        <MenuItem value="verified">Verified</MenuItem>
                                        <MenuItem value="pending">Pending</MenuItem>
                                        {/* <MenuItem value="unverified">Unverified</MenuItem> */}
                                        <MenuItem value="rejected">Rejected</MenuItem>
                                    </Select>
                                </FormControl>

                                <Chip
                                    label={`${filteredProducts.length} Products`}
                                    size="small"
                                    color="primary"
                                    variant="outlined"
                                    sx={{ fontWeight: 600 }}
                                />
                            </Stack>
                        </Box>
                    </CardContent>
                </Card>

                {/* Products Table */}
                <TableContainer
                    component={Paper}
                    elevation={0}
                    sx={{
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: 'divider'
                    }}
                >
                    <Table sx={{ minWidth: 1000 }} aria-label="products table">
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
                                <TableCell width="60">S.No</TableCell>
                                <TableCell width="100">Images</TableCell>
                                <TableCell>Name</TableCell>
                                <TableCell>Category</TableCell>
                                <TableCell width="120">Price</TableCell>
                                {/* <TableCell width="120">AI Price</TableCell> */}
                                {showStatusColumn && <TableCell width="100">Status</TableCell>}
                                <TableCell>Seller</TableCell>
                                <TableCell width="60">Video</TableCell>
                                <TableCell width="150" align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={showStatusColumn ? 11 : 10} align="center" sx={{ py: 8 }}>
                                        <Box display="flex" justifyContent="center">
                                            <CircularProgress />
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ) : paginatedProducts.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={showStatusColumn ? 11 : 10} align="center" sx={{ py: 8 }}>
                                        <Typography variant="body1" color="text.secondary">
                                            {searchQuery ? `No products found matching "${searchQuery}"` : 'No products found.'}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                paginatedProducts.map((product, index) => (
                                    <TableRow
                                        key={product._id}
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
                                            <AvatarGroup max={3} sx={{ justifyContent: 'flex-start' }}>
                                                {product.image && product.image.slice(0, 3).map((img, idx) => (
                                                    <Avatar
                                                        key={idx}
                                                        src={getMediaUrl(img)}
                                                        alt={`${product.name} ${idx + 1}`}
                                                        variant="rounded"
                                                        sx={{ width: 40, height: 40 }}
                                                    />
                                                ))}
                                            </AvatarGroup>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body1" fontWeight={600} noWrap sx={{ maxWidth: 200 }}>
                                                {product.name}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Stack direction="row" spacing={0.5} alignItems="center">
                                                <Typography variant="body2">{product.categoryName}</Typography>
                                            </Stack>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" fontWeight={600} color="primary.main">
                                                {formatPrice(product.price)}
                                            </Typography>
                                        </TableCell>
                                        {/* <TableCell>
                                            <Typography variant="body2" fontWeight={500} color="success.main">
                                                {formatPrice(product.aiPrice)}
                                            </Typography>
                                        </TableCell> */}
                                        {showStatusColumn && (
                                            <TableCell>
                                                <Chip
                                                    label={product.status}
                                                    color={getStatusColor(product.status)}
                                                    size="small"
                                                    sx={{
                                                        textTransform: 'capitalize',
                                                        fontWeight: 600,
                                                        fontSize: '0.75rem'
                                                    }}
                                                />
                                            </TableCell>
                                        )}
                                        <TableCell>
                                            <Typography variant="body2" noWrap sx={{ maxWidth: 120 }}>
                                                {product.userName}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            {product.video && (
                                                <Tooltip title="Play Video" arrow>
                                                    <StyledIconButton
                                                        size="small"
                                                        color="primary"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setVideoProduct(product);
                                                            setOpenVideoDialog(true);
                                                        }}
                                                    >
                                                        <VideoIcon />
                                                    </StyledIconButton>
                                                </Tooltip>
                                            )}
                                        </TableCell>
                                        <TableCell align="center">
                                            <Stack direction="row" spacing={1} justifyContent="center">
                                                <Tooltip title="View Details" arrow>
                                                    <StyledIconButton
                                                        size="small"
                                                        color="info"
                                                        onClick={() => handleViewProduct(product)}
                                                    >
                                                        <IconEye size="20" stroke={1.5} />
                                                    </StyledIconButton>
                                                </Tooltip>
                                                {hasPermission('Products', 'edit') && product.status !== 'verified' && (
                                                    <Tooltip title="Approve Product" arrow>
                                                        <StyledIconButton
                                                            size="small"
                                                            color="success"
                                                            onClick={() => updateStatus(product._id, 'verified')}
                                                        >
                                                            <IconCheck size="20" stroke={1.5} />
                                                        </StyledIconButton>
                                                    </Tooltip>
                                                )}
                                                {hasPermission('Products', 'edit') && product.status !== 'unverified' && product.status !== 'rejected' && (
                                                    <Tooltip title="Reject Product" arrow>
                                                        <StyledIconButton
                                                            size="small"
                                                            color="warning"
                                                            onClick={() => handleOpenRejectDialog(product)}
                                                        >
                                                            <IconBan size="20" stroke={1.5} />
                                                        </StyledIconButton>
                                                    </Tooltip>
                                                )}
                                                {hasPermission('Products', 'delete') && (
                                                    <Tooltip title="Delete Product" arrow>
                                                        <StyledIconButton
                                                            size="small"
                                                            color="error"
                                                            onClick={() => handleOpenDeleteDialog(product)}
                                                        >
                                                            <IconTrash size="20" stroke={1.5} />
                                                        </StyledIconButton>
                                                    </Tooltip>
                                                )}
                                            </Stack>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                            {emptyRows > 0 && (
                                <TableRow style={{ height: 53 * emptyRows }}>
                                    <TableCell colSpan={showStatusColumn ? 11 : 10} />
                                </TableRow>
                            )}
                        </TableBody>
                        <TableFooter>
                            <TableRow>
                                <TablePagination
                                    rowsPerPageOptions={[5, 10, 25, { label: 'All', value: -1 }]}
                                    colSpan={showStatusColumn ? 11 : 10}
                                    count={filteredProducts.length}
                                    rowsPerPage={rowsPerPage}
                                    page={page}
                                    onPageChange={handleChangePage}
                                    onRowsPerPageChange={handleChangeRowsPerPage}
                                    ActionsComponent={TablePaginationActions}
                                />
                            </TableRow>
                        </TableFooter>
                    </Table>
                </TableContainer>

                {/* View Product Dialog */}
                <Dialog
                    open={openViewDialog}
                    onClose={handleCloseViewDialog}
                    maxWidth="md"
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
                            Product Details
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
                        {viewProduct && (
                            <Grid container spacing={3}>
                                {/* Images */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                        Product Images
                                    </Typography>
                                    <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', pb: 1 }}>
                                        {viewProduct.image && viewProduct.image.map((img, idx) => (
                                            <Avatar
                                                key={idx}
                                                src={getMediaUrl(img)}
                                                alt={`${viewProduct.name} ${idx + 1}`}
                                                variant="rounded"
                                                sx={{ width: 100, height: 100, flexShrink: 0 }}
                                            />
                                        ))}
                                    </Stack>
                                </Grid>

                                {/* Product Name */}
                                <Grid item xs={12} md={6}>
                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                        Product Name
                                    </Typography>
                                    <Typography variant="h6" fontWeight={600}>
                                        {viewProduct.name}
                                    </Typography>
                                </Grid>

                                {/* Status */}
                                <Grid item xs={12} md={6}>
                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                        Status
                                    </Typography>
                                    <Chip
                                        label={viewProduct.status}
                                        color={getStatusColor(viewProduct.status)}
                                        size="small"
                                        sx={{ textTransform: 'capitalize', fontWeight: 600 }}
                                    />
                                </Grid>

                                {/* Category */}
                                <Grid item xs={12} md={6}>
                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                        Category
                                    </Typography>
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <Typography variant="body1">{viewProduct.categoryName}</Typography>
                                    </Stack>
                                </Grid>

                                {/* Sub Category */}
                                <Grid item xs={12} md={6}>
                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                        Sub Category
                                    </Typography>
                                    <Typography variant="body1">{viewProduct.subcategoryName}</Typography>
                                </Grid>

                                {/* Price */}
                                <Grid item xs={12} md={6}>
                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                        Price
                                    </Typography>
                                    <Typography variant="h6" fontWeight={600} color="primary.main">
                                        {formatPrice(viewProduct.price)}
                                    </Typography>
                                </Grid>

                                {/* AI Price */}
                                {/* <Grid item xs={12} md={6}>
                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                        AI Suggested Price
                                    </Typography>
                                    <Typography variant="h6" fontWeight={600} color="success.main">
                                        {formatPrice(viewProduct.aiPrice)}
                                    </Typography>
                                </Grid> */}

                                {/* Seller */}
                                <Grid item xs={12} md={6}>
                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                        Seller
                                    </Typography>
                                    <Typography variant="body1">{viewProduct.userName}</Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {viewProduct.userEmail}
                                    </Typography>
                                </Grid>

                                {/* Created Date */}
                                <Grid item xs={12} md={6}>
                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                        Listed On
                                    </Typography>
                                    <Typography variant="body1">
                                        {new Date(viewProduct.logCreatedDate).toLocaleDateString()}
                                    </Typography>
                                </Grid>

                                {/* Video */}
                                {viewProduct.video && (
                                    <Grid item xs={12}>
                                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                            Video
                                        </Typography>
                                        <Box
                                            component="video"
                                            controls
                                            preload="metadata"
                                            src={getMediaUrl(viewProduct.video)}
                                            sx={{
                                                width: '100%',
                                                maxHeight: 320,
                                                borderRadius: 1.5,
                                                bgcolor: 'black',
                                            }}
                                        />
                                    </Grid>
                                )}
                            </Grid>
                        )}
                    </DialogContent>

                    <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                        <Button onClick={handleCloseViewDialog} variant="outlined">
                            Close
                        </Button>
                        {hasPermission('Products', 'edit') && viewProduct?.status !== 'verified' && (
                            <Button
                                variant="contained"
                                color="success"
                                startIcon={<ApproveIcon />}
                                onClick={() => updateStatus(viewProduct._id, 'verified')}
                            >
                                Approve
                            </Button>
                        )}
                        {hasPermission('Products', 'edit') && viewProduct?.status !== 'unverified' && viewProduct?.status !== 'rejected' && (
                            <Button
                                variant="contained"
                                color="warning"
                                startIcon={<RejectIcon />}
                                onClick={() => handleOpenRejectDialog(viewProduct)}
                            >
                                Reject
                            </Button>
                        )}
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
                            Delete Product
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
                            Are you sure you want to delete <strong>{productToDelete?.name}</strong>? This action cannot be undone.
                        </Typography>
                    </DialogContent>

                    <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                        <Button onClick={handleCloseDeleteDialog} variant="outlined">
                            Cancel
                        </Button>
                        <Button
                            onClick={handleDeleteProduct}
                            variant="contained"
                            color="error"
                            startIcon={<DeleteIcon />}
                        >
                            Delete
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Reject Confirmation Dialog */}
                <Dialog
                    open={openRejectDialog}
                    onClose={handleCloseRejectDialog}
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
                        <Typography variant="h5" fontWeight={600} color="warning.main">
                            Reject Product
                        </Typography>
                        <IconButton
                            onClick={handleCloseRejectDialog}
                            size="small"
                            sx={{ color: 'grey.500' }}
                        >
                            <CloseIcon />
                        </IconButton>
                    </DialogTitle>

                    <DialogContent sx={{ pt: 3 }}>
                        <Typography variant="body1" gutterBottom>
                            Are you sure you want to reject <strong>{productToReject?.name}</strong>?
                        </Typography>
                        <TextField
                            autoFocus
                            margin="dense"
                            id="reason"
                            label="Reason for Rejection"
                            type="text"
                            fullWidth
                            variant="outlined"
                            multiline
                            rows={3}
                            value={rejectedReason}
                            onChange={(e) => setRejectedReason(e.target.value)}
                        />
                    </DialogContent>

                    <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                        <Button onClick={handleCloseRejectDialog} variant="outlined">
                            Cancel
                        </Button>
                        <Button
                            onClick={() => updateStatus(productToReject?._id, 'rejected', rejectedReason)}
                            variant="contained"
                            color="warning"
                            disabled={!rejectedReason.trim()}
                        >
                            Confirm Reject
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Video Player Dialog */}
                <Dialog
                    open={openVideoDialog}
                    onClose={() => {
                        setOpenVideoDialog(false);
                        setVideoProduct(null);
                    }}
                    maxWidth="md"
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
                            {videoProduct?.name ? `${videoProduct.name} - Video` : 'Product Video'}
                        </Typography>
                        <IconButton
                            onClick={() => {
                                setOpenVideoDialog(false);
                                setVideoProduct(null);
                            }}
                            size="small"
                            sx={{ color: 'grey.500' }}
                        >
                            <CloseIcon />
                        </IconButton>
                    </DialogTitle>
                    <DialogContent sx={{ pt: 3 }}>
                        {videoProduct?.video && (
                            <Box
                                component="video"
                                controls
                                autoPlay
                                src={getMediaUrl(videoProduct.video)}
                                sx={{
                                    width: '100%',
                                    maxHeight: '70vh',
                                    borderRadius: 1.5,
                                    bgcolor: 'black',
                                }}
                            />
                        )}
                    </DialogContent>
                </Dialog>
            </Box>
        </PageContainer >
    );
};

export default AllProducts;
