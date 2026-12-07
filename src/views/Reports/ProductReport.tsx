import React, { useMemo, useState } from 'react';
import {
  Box,
  Card,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Paper,
  Snackbar,
  Alert,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography,
  Button,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
  Inventory2 as ProductIcon,
  CheckCircle as ActiveIcon,
  WarningAmber as LowStockIcon,
  CurrencyRupee as ValueIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import PageContainer from 'src/components/container/PageContainer';
import {
  ReportHeader,
  ReportKpiGrid,
  ReportFilterBar,
  TablePaginationActions,
  exportRowsToCsv,
  KpiStat,
} from './ReportShared';

export type ProductStatus = 'Active' | 'Sold' | 'Out of Stock' | 'Pending';

export interface ProductReportRecord {
  id: string;
  sku: string;
  name: string;
  category: string;
  brand: string;
  sellerName: string;
  price: number;
  stock: number;
  ordersCount: number;
  revenue: number;
  status: ProductStatus;
  listedDate: string;
}

const SAMPLE_PRODUCTS: ProductReportRecord[] = [
  {
    id: 'PRD-1001',
    sku: 'SWP-IP14P-128',
    name: 'iPhone 14 Pro (128GB, Space Black)',
    category: 'Smartphones',
    brand: 'Apple',
    sellerName: 'TechHub Electronics',
    price: 74999,
    stock: 4,
    ordersCount: 18,
    revenue: 1349982,
    status: 'Active',
    listedDate: '2026-11-12',
  },
  {
    id: 'PRD-1002',
    sku: 'SWP-MBA-M2',
    name: 'MacBook Air M2 13.6" (8GB/256GB)',
    category: 'Laptops',
    brand: 'Apple',
    sellerName: 'Metro Gadgets',
    price: 82500,
    stock: 2,
    ordersCount: 9,
    revenue: 742500,
    status: 'Active',
    listedDate: '2026-11-18',
  },
  {
    id: 'PRD-1003',
    sku: 'SWP-S23U-256',
    name: 'Samsung Galaxy S23 Ultra (256GB)',
    category: 'Smartphones',
    brand: 'Samsung',
    sellerName: 'Apex Mobile Store',
    price: 68900,
    stock: 0,
    ordersCount: 14,
    revenue: 964600,
    status: 'Sold',
    listedDate: '2026-11-05',
  },
  {
    id: 'PRD-1004',
    sku: 'SWP-WH1000XM5',
    name: 'Sony WH-1000XM5 Wireless Headphones',
    category: 'Audio',
    brand: 'Sony',
    sellerName: 'SoundWave Retail',
    price: 21990,
    stock: 0,
    ordersCount: 27,
    revenue: 593730,
    status: 'Out of Stock',
    listedDate: '2026-10-28',
  },
  {
    id: 'PRD-1005',
    sku: 'SWP-PS5-SLIM',
    name: 'PlayStation 5 Slim Disc Edition',
    category: 'Gaming',
    brand: 'Sony',
    sellerName: 'GameZone India',
    price: 46500,
    stock: 6,
    ordersCount: 11,
    revenue: 511500,
    status: 'Active',
    listedDate: '2026-11-24',
  },
  {
    id: 'PRD-1006',
    sku: 'SWP-IPAD-AIR5',
    name: 'iPad Air 5th Gen (Wi-Fi, 64GB)',
    category: 'Tablets',
    brand: 'Apple',
    sellerName: 'TechHub Electronics',
    price: 41900,
    stock: 3,
    ordersCount: 5,
    revenue: 209500,
    status: 'Pending',
    listedDate: '2026-12-01',
  },
];

const STATUS_COLOR_MAP: Record<ProductStatus, 'success' | 'info' | 'error' | 'warning'> = {
  Active: 'success',
  Sold: 'info',
  'Out of Stock': 'error',
  Pending: 'warning',
};

const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

const ProductReport: React.FC = () => {
  const [records, setRecords] = useState<ProductReportRecord[]>(SAMPLE_PRODUCTS);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selected, setSelected] = useState<ProductReportRecord | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'info' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(records.map((item) => item.category)))],
    [records],
  );

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((item) => {
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.sellerName.toLowerCase().includes(q);
      const matchesCategory = category === 'All' || item.category === category;
      const matchesStatus = status === 'All' || item.status === status;
      const matchesStart = !startDate || item.listedDate >= startDate;
      const matchesEnd = !endDate || item.listedDate <= endDate;
      return matchesSearch && matchesCategory && matchesStatus && matchesStart && matchesEnd;
    });
  }, [records, search, category, status, startDate, endDate]);

  const paginatedRecords = useMemo(
    () => filteredRecords.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [filteredRecords, page, rowsPerPage],
  );

  const kpiStats: KpiStat[] = useMemo(() => {
    const activeCount = filteredRecords.filter((r) => r.status === 'Active').length;
    const outOfStockCount = filteredRecords.filter((r) => r.status === 'Out of Stock' || r.stock === 0).length;
    const totalRevenue = filteredRecords.reduce((sum, r) => sum + r.revenue, 0);

    return [
      {
        label: 'Total Products',
        value: filteredRecords.length,
        subtitle: 'Filtered catalog items',
        icon: <ProductIcon />,
        color: 'primary',
      },
      {
        label: 'Active Listings',
        value: activeCount,
        subtitle: 'Currently live for sale',
        icon: <ActiveIcon />,
        color: 'success',
      },
      {
        label: 'Zero Stock / Sold',
        value: outOfStockCount,
        subtitle: 'Needs restock or archival',
        icon: <LowStockIcon />,
        color: 'warning',
      },
      {
        label: 'Total Revenue',
        value: formatCurrency(totalRevenue),
        subtitle: 'Across matched listings',
        icon: <ValueIcon />,
        color: 'info',
      },
    ];
  }, [filteredRecords]);

  const hasActiveFilters = Boolean(search || category !== 'All' || status !== 'All' || startDate || endDate);

  const handleClearFilters = () => {
    setSearch('');
    setCategory('All');
    setStatus('All');
    setStartDate('');
    setEndDate('');
    setPage(0);
  };

  const handleRefresh = () => {
    setRecords([...SAMPLE_PRODUCTS]);
    setSnackbar({ open: true, message: 'Product report data refreshed.', severity: 'info' });
  };

  const handleExportCsv = () => {
    exportRowsToCsv(
      'Product_Report',
      ['ID', 'SKU', 'Product Name', 'Category', 'Brand', 'Seller', 'Price', 'Stock', 'Orders', 'Revenue', 'Status', 'Listed Date'],
      filteredRecords.map((r) => [
        r.id,
        r.sku,
        r.name,
        r.category,
        r.brand,
        r.sellerName,
        r.price,
        r.stock,
        r.ordersCount,
        r.revenue,
        r.status,
        r.listedDate,
      ]),
    );
    setSnackbar({ open: true, message: `Exported ${filteredRecords.length} product records.`, severity: 'success' });
  };

  return (
    <PageContainer title="Product Report" description="Product inventory, sales volume, and catalog performance report">
      <Box sx={{ minHeight: '100vh', py: 3 }}>
        <ReportHeader
          title="Product Report"
          subtitle="Inventory health, listing status, order volume, and revenue per product"
          recordCount={filteredRecords.length}
          icon={<ProductIcon />}
          onRefresh={handleRefresh}
          onExportCsv={handleExportCsv}
        />

        <ReportKpiGrid stats={kpiStats} />

        <ReportFilterBar
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(0);
          }}
          searchPlaceholder="Search by product, SKU, brand, or seller..."
          selects={[
            {
              id: 'product-category-filter',
              label: 'Category',
              value: category,
              onChange: (val) => {
                setCategory(val);
                setPage(0);
              },
              options: categories.map((c) => ({ value: c, label: c })),
            },
            {
              id: 'product-status-filter',
              label: 'Status',
              value: status,
              onChange: (val) => {
                setStatus(val);
                setPage(0);
              },
              options: [
                { value: 'All', label: 'All' },
                { value: 'Active', label: 'Active' },
                { value: 'Sold', label: 'Sold' },
                { value: 'Out of Stock', label: 'Out of Stock' },
                { value: 'Pending', label: 'Pending' },
              ],
            },
          ]}
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={(val) => {
            setStartDate(val);
            setPage(0);
          }}
          onEndDateChange={(val) => {
            setEndDate(val);
            setPage(0);
          }}
          onClearFilters={handleClearFilters}
          hasActiveFilters={hasActiveFilters}
        />

        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          <TableContainer component={Paper} elevation={0}>
            <Table sx={{ minWidth: 960 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: 'action.hover' }}>
                  <TableCell sx={{ fontWeight: 700 }}>Product</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Category / Brand</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Seller</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Price</TableCell>
                  {/* <TableCell align="center" sx={{ fontWeight: 700 }}>Stock</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700 }}>Orders</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Revenue</TableCell> */}
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                      <Typography variant="subtitle1" fontWeight={600} color="text.secondary">
                        No product records match your filters
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedRecords.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell>
                        <Typography variant="subtitle2" fontWeight={700}>
                          {row.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {row.sku} • {row.listedDate}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {row.category}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {row.brand}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{row.sellerName}</Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight={600}>
                          {formatCurrency(row.price)}
                        </Typography>
                      </TableCell>
                      {/* <TableCell align="center">
                        <Chip
                          label={row.stock}
                          size="small"
                          variant="outlined"
                          color={row.stock > 0 ? 'default' : 'error'}
                          sx={{ fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2" fontWeight={600}>
                          {row.ordersCount}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight={700} color="primary.main">
                          {formatCurrency(row.revenue)}
                        </Typography>
                      </TableCell> */}
                      <TableCell>
                        <Chip
                          label={row.status}
                          size="small"
                          color={STATUS_COLOR_MAP[row.status]}
                          sx={{ fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="View product summary">
                          <IconButton size="small" color="primary" onClick={() => setSelected(row)}>
                            <ViewIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TablePagination
                    rowsPerPageOptions={[5, 10, 25]}
                    colSpan={9}
                    count={filteredRecords.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={(_, newPage) => setPage(newPage)}
                    onRowsPerPageChange={(e) => {
                      setRowsPerPage(parseInt(e.target.value, 10));
                      setPage(0);
                    }}
                    ActionsComponent={TablePaginationActions}
                  />
                </TableRow>
              </TableFooter>
            </Table>
          </TableContainer>
        </Card>

        <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>Product Report Details</DialogTitle>
          <Divider />
          {selected && (
            <DialogContent>
              <Stack spacing={2} sx={{ mt: 0.5 }}>
                <Box>
                  <Typography variant="h6" fontWeight={700}>
                    {selected.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {selected.id} • SKU: {selected.sku}
                  </Typography>
                </Box>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Category</Typography>
                    <Typography variant="body2" fontWeight={600}>{selected.category}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Brand</Typography>
                    <Typography variant="body2" fontWeight={600}>{selected.brand}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Seller</Typography>
                    <Typography variant="body2" fontWeight={600}>{selected.sellerName}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Listed Date</Typography>
                    <Typography variant="body2" fontWeight={600}>{selected.listedDate}</Typography>
                  </Grid>
                  <Grid size={{ xs: 4 }}>
                    <Typography variant="caption" color="text.secondary">Unit Price</Typography>
                    <Typography variant="body2" fontWeight={700}>{formatCurrency(selected.price)}</Typography>
                  </Grid>
                  {/* <Grid size={{ xs: 4 }}>
                    <Typography variant="caption" color="text.secondary">Total Orders</Typography>
                    <Typography variant="body2" fontWeight={700}>{selected.ordersCount}</Typography>
                  </Grid>
                  <Grid size={{ xs: 4 }}>
                    <Typography variant="caption" color="text.secondary">Total Revenue</Typography>
                    <Typography variant="body2" fontWeight={700} color="primary.main">
                      {formatCurrency(selected.revenue)}
                    </Typography>
                  </Grid> */}
                </Grid>
              </Stack>
            </DialogContent>
          )}
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setSelected(null)} variant="contained" sx={{ borderRadius: 2, textTransform: 'none' }}>
              Close
            </Button>
          </DialogActions>
        </Dialog>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={3000}
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert severity={snackbar.severity} variant="filled" sx={{ borderRadius: 2 }}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </PageContainer>
  );
};

export default ProductReport;
