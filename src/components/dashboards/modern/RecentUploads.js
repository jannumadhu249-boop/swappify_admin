import React from 'react';
import {
    Avatar,
    Box,
    Stack,
    Typography,
    Divider,
    Chip,
    Skeleton,
    Button,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { IconPackage } from '@tabler/icons-react';
import DashboardCard from '../../shared/DashboardCard';
import { imageUrl } from 'src/Url';

const statusColorMap = {
    verified: { color: 'success', label: 'Verified' },
    pending: { color: 'warning', label: 'Pending' },
    rejected: { color: 'error', label: 'Rejected' },
};

const RecentUploads = ({ products = [], loading }) => {
    const formatDateTime = (dateStr) => {
        if (!dateStr) return '';
        try {
            const date = new Date(dateStr);
            return date.toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
            });
        } catch {
            return dateStr;
        }
    };

    return (
        <DashboardCard
            title="Recent Uploads"
            subtitle="Latest product listings"
            action={
                <Button
                    size="small"
                    component={RouterLink}
                    to="/all-products"
                    sx={{ fontSize: '11px', textTransform: 'none', fontWeight: 600 }}
                >
                    View All
                </Button>
            }
        >
            <Stack divider={<Divider flexItem />} spacing={0}>
                {loading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                        <Box key={i} sx={{ display: 'flex', alignItems: 'center', py: 1.8, gap: 1.5 }}>
                            <Skeleton variant="rounded" width={48} height={48} />
                            <Box sx={{ flex: 1 }}>
                                <Skeleton variant="text" width="70%" />
                                <Skeleton variant="text" width="40%" />
                            </Box>
                            <Skeleton variant="rounded" width={50} height={24} />
                        </Box>
                    ))
                ) : products.length === 0 ? (
                    <Box sx={{ py: 4, textAlign: 'center' }}>
                        <Typography variant="body2" color="text.secondary">
                            No recent product uploads found
                        </Typography>
                    </Box>
                ) : (
                    products.slice(0, 5).map((product, i) => {
                        const img = product.mainImage || (product.image && product.image[0]);
                        const fullImgUrl = img ? `${imageUrl}${img}` : null;
                        const statusObj = statusColorMap[product.status] || { color: 'default', label: product.status || 'Active' };

                        return (
                            <Box
                                key={product._id || i}
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    py: 1.5,
                                    transition: 'background 0.15s',
                                    borderRadius: 1.5,
                                    px: 0.5,
                                    '&:hover': { bgcolor: 'action.hover' },
                                }}
                            >
                                {/* Left: Image + Info */}
                                <Stack direction="row" alignItems="center" spacing={1.5} sx={{ overflow: 'hidden' }}>
                                    <Avatar
                                        src={fullImgUrl}
                                        alt={product.name}
                                        variant="rounded"
                                        sx={{
                                            width: 46,
                                            height: 46,
                                            borderRadius: 2,
                                            boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
                                            bgcolor: 'primary.light',
                                            color: 'primary.main',
                                        }}
                                    >
                                        <IconPackage size={22} />
                                    </Avatar>
                                    <Box sx={{ maxWidth: { xs: 130, sm: 160 }, overflow: 'hidden' }}>
                                        <Typography variant="subtitle2" fontWeight={600} noWrap>
                                            {product.name || 'Untitled Product'}
                                        </Typography>
                                        <Stack direction="row" alignItems="center" spacing={0.8} mt={0.2}>
                                            <Chip
                                                label={statusObj.label}
                                                size="small"
                                                color={statusObj.color}
                                                sx={{ height: 18, fontSize: '9.5px', fontWeight: 600 }}
                                            />
                                            {product.logCreatedDate && (
                                                <Typography variant="caption" color="text.disabled" fontSize="10.5px">
                                                    {formatDateTime(product.logCreatedDate)}
                                                </Typography>
                                            )}
                                        </Stack>
                                    </Box>
                                </Stack>

                                {/* Right: Price */}
                                <Box
                                    sx={{
                                        px: 1.2,
                                        py: 0.4,
                                        borderRadius: 1.5,
                                        background: 'rgba(0, 116, 186, 0.08)',
                                        textAlign: 'right',
                                        flexShrink: 0,
                                    }}
                                >
                                    <Typography variant="subtitle2" fontWeight={700} color="primary.main">
                                        ₹{Number(product.price || 0).toLocaleString('en-IN')}
                                    </Typography>
                                </Box>
                            </Box>
                        );
                    })
                )}
            </Stack>
        </DashboardCard>
    );
};

export default RecentUploads;
