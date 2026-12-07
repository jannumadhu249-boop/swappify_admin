import React, { useMemo, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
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
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
  PeopleAlt as CustomerIcon,
  VerifiedUser as VerifiedIcon,
  ShoppingBag as OrdersIcon,
  AccountBalanceWallet as SpendIcon,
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

export type KycStatus = 'Verified' | 'Pending' | 'Rejected';
export type AccountStatus = 'Active' | 'Suspended';

export interface CustomerReportRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  kycStatus: KycStatus;
  accountStatus: AccountStatus;
  totalOrders: number;
  totalSpent: number;
  rewardPoints: number;
  joinedDate: string;
}

const SAMPLE_CUSTOMERS: CustomerReportRecord[] = [
  {
    id: 'CUS-2001',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@example.com',
    phone: '+91 98201 44120',
    city: 'Mumbai',
    kycStatus: 'Verified',
    accountStatus: 'Active',
    totalOrders: 12,
    totalSpent: 148500,
    rewardPoints: 1420,
    joinedDate: '2026-08-14',
  },
  {
    id: 'CUS-2002',
    name: 'Priya Nair',
    email: 'priya.nair@example.com',
    phone: '+91 97450 88219',
    city: 'Bengaluru',
    kycStatus: 'Verified',
    accountStatus: 'Active',
    totalOrders: 8,
    totalSpent: 96400,
    rewardPoints: 890,
    joinedDate: '2026-09-03',
  },
  {
    id: 'CUS-2003',
    name: 'Rohan Verma',
    email: 'rohan.verma@example.com',
    phone: '+91 99104 33091',
    city: 'Delhi',
    kycStatus: 'Pending',
    accountStatus: 'Active',
    totalOrders: 2,
    totalSpent: 21990,
    rewardPoints: 210,
    joinedDate: '2026-11-19',
  },
  {
    id: 'CUS-2004',
    name: 'Sneha Kulkarni',
    email: 'sneha.k@example.com',
    phone: '+91 98230 11204',
    city: 'Pune',
    kycStatus: 'Rejected',
    accountStatus: 'Suspended',
    totalOrders: 1,
    totalSpent: 14500,
    rewardPoints: 0,
    joinedDate: '2026-10-27',
  },
  {
    id: 'CUS-2005',
    name: 'Karthik Reddy',
    email: 'karthik.r@example.com',
    phone: '+91 98490 77412',
    city: 'Hyderabad',
    kycStatus: 'Verified',
    accountStatus: 'Active',
    totalOrders: 15,
    totalSpent: 214000,
    rewardPoints: 2350,
    joinedDate: '2026-07-22',
  },
];

const KYC_COLOR_MAP: Record<KycStatus, 'success' | 'warning' | 'error'> = {
  Verified: 'success',
  Pending: 'warning',
  Rejected: 'error',
};

const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

const CustomerReport: React.FC = () => {
  const [records, setRecords] = useState<CustomerReportRecord[]>(SAMPLE_CUSTOMERS);
  const [search, setSearch] = useState('');
  const [kycStatus, setKycStatus] = useState('All');
  const [accountStatus, setAccountStatus] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selected, setSelected] = useState<CustomerReportRecord | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'info' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((item) => {
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q);
      const matchesKyc = kycStatus === 'All' || item.kycStatus === kycStatus;
      const matchesStatus = accountStatus === 'All' || item.accountStatus === accountStatus;
      const matchesStart = !startDate || item.joinedDate >= startDate;
      const matchesEnd = !endDate || item.joinedDate <= endDate;
      return matchesSearch && matchesKyc && matchesStatus && matchesStart && matchesEnd;
    });
  }, [records, search, kycStatus, accountStatus, startDate, endDate]);

  const paginatedRecords = useMemo(
    () => filteredRecords.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [filteredRecords, page, rowsPerPage],
  );

  const kpiStats: KpiStat[] = useMemo(() => {
    const verifiedCount = filteredRecords.filter((r) => r.kycStatus === 'Verified').length;
    const totalOrders = filteredRecords.reduce((sum, r) => sum + r.totalOrders, 0);
    const totalSpend = filteredRecords.reduce((sum, r) => sum + r.totalSpent, 0);

    return [
      {
        label: 'Total Customers',
        value: filteredRecords.length,
        subtitle: 'Registered accounts',
        icon: <CustomerIcon />,
        color: 'primary',
      },
      {
        label: 'KYC Verified',
        value: verifiedCount,
        subtitle: 'Completed identity check',
        icon: <VerifiedIcon />,
        color: 'success',
      },
      {
        label: 'Total Orders',
        value: totalOrders,
        subtitle: 'Combined order volume',
        icon: <OrdersIcon />,
        color: 'info',
      },
      {
        label: 'Customer Spend',
        value: formatCurrency(totalSpend),
        subtitle: 'Lifetime GMV',
        icon: <SpendIcon />,
        color: 'warning',
      },
    ];
  }, [filteredRecords]);

  const hasActiveFilters = Boolean(search || kycStatus !== 'All' || accountStatus !== 'All' || startDate || endDate);

  const handleClearFilters = () => {
    setSearch('');
    setKycStatus('All');
    setAccountStatus('All');
    setStartDate('');
    setEndDate('');
    setPage(0);
  };

  const handleRefresh = () => {
    setRecords([...SAMPLE_CUSTOMERS]);
    setSnackbar({ open: true, message: 'Customer report refreshed.', severity: 'info' });
  };

  const handleExportCsv = () => {
    exportRowsToCsv(
      'Customer_Report',
      ['ID', 'Name', 'Email', 'Phone', 'City', 'KYC Status', 'Account Status', 'Orders', 'Total Spent', 'Reward Points', 'Joined Date'],
      filteredRecords.map((r) => [
        r.id,
        r.name,
        r.email,
        r.phone,
        r.city,
        r.kycStatus,
        r.accountStatus,
        r.totalOrders,
        r.totalSpent,
        r.rewardPoints,
        r.joinedDate,
      ]),
    );
    setSnackbar({ open: true, message: `Exported ${filteredRecords.length} customer records.`, severity: 'success' });
  };

  return (
    <PageContainer title="Customer Report" description="Customer activity, KYC status, and lifetime spend report">
      <Box sx={{ minHeight: '100vh', py: 3 }}>
        <ReportHeader
          title="Customer Report"
          subtitle="Customer demographics, KYC verification, order frequency, and lifetime spend"
          recordCount={filteredRecords.length}
          icon={<CustomerIcon />}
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
          searchPlaceholder="Search by name, email, phone, or city..."
          selects={[
            {
              id: 'customer-kyc-filter',
              label: 'KYC Status',
              value: kycStatus,
              onChange: (val) => {
                setKycStatus(val);
                setPage(0);
              },
              options: [
                { value: 'All', label: 'All' },
                { value: 'Verified', label: 'Verified' },
                { value: 'Pending', label: 'Pending' },
                { value: 'Rejected', label: 'Rejected' },
              ],
            },
            {
              id: 'customer-status-filter',
              label: 'Account',
              value: accountStatus,
              onChange: (val) => {
                setAccountStatus(val);
                setPage(0);
              },
              options: [
                { value: 'All', label: 'All' },
                { value: 'Active', label: 'Active' },
                { value: 'Suspended', label: 'Suspended' },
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
                  <TableCell sx={{ fontWeight: 700 }}>Customer</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Contact</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>City</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>KYC Status</TableCell>
                  {/* <TableCell align="center" sx={{ fontWeight: 700 }}>Orders</TableCell> */}
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Total Spent</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700 }}>Rewards</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                      <Typography variant="subtitle1" fontWeight={600} color="text.secondary">
                        No customer records match your filters
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedRecords.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Avatar sx={{ width: 34, height: 34, bgcolor: 'primary.main', fontSize: 14, fontWeight: 700 }}>
                            {row.name.charAt(0)}
                          </Avatar>
                          <Box>
                            <Typography variant="subtitle2" fontWeight={700}>
                              {row.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {row.id} • Joined {row.joinedDate}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{row.email}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {row.phone}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{row.city}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={row.kycStatus}
                          size="small"
                          color={KYC_COLOR_MAP[row.kycStatus]}
                          sx={{ fontWeight: 600 }}
                        />
                      </TableCell>
                      {/* <TableCell align="center">
                        <Typography variant="body2" fontWeight={600}>
                          {row.totalOrders}
                        </Typography>
                      </TableCell> */}
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight={700} color="primary.main">
                          {formatCurrency(row.totalSpent)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip label={`${row.rewardPoints} pts`} size="small" variant="outlined" sx={{ fontWeight: 600 }} />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={row.accountStatus}
                          size="small"
                          color={row.accountStatus === 'Active' ? 'success' : 'error'}
                          variant="outlined"
                          sx={{ fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="View customer profile">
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
          <DialogTitle sx={{ fontWeight: 700 }}>Customer Report Details</DialogTitle>
          <Divider />
          {selected && (
            <DialogContent>
              <Stack spacing={2} sx={{ mt: 0.5 }}>
                <Box>
                  <Typography variant="h6" fontWeight={700}>
                    {selected.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {selected.id} • Joined {selected.joinedDate}
                  </Typography>
                </Box>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Email</Typography>
                    <Typography variant="body2" fontWeight={600}>{selected.email}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Phone</Typography>
                    <Typography variant="body2" fontWeight={600}>{selected.phone}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">City</Typography>
                    <Typography variant="body2" fontWeight={600}>{selected.city}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">KYC Status</Typography>
                    <Box sx={{ mt: 0.5 }}>
                      <Chip label={selected.kycStatus} size="small" color={KYC_COLOR_MAP[selected.kycStatus]} />
                    </Box>
                  </Grid>
                  {/* <Grid size={{ xs: 4 }}>
                    <Typography variant="caption" color="text.secondary">Total Orders</Typography>
                    <Typography variant="body2" fontWeight={700}>{selected.totalOrders}</Typography>
                  </Grid> */}
                  <Grid size={{ xs: 4 }}>
                    <Typography variant="caption" color="text.secondary">Reward Points</Typography>
                    <Typography variant="body2" fontWeight={700}>{selected.rewardPoints}</Typography>
                  </Grid>
                  <Grid size={{ xs: 4 }}>
                    <Typography variant="caption" color="text.secondary">Total Spent</Typography>
                    <Typography variant="body2" fontWeight={700} color="primary.main">
                      {formatCurrency(selected.totalSpent)}
                    </Typography>
                  </Grid>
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

export default CustomerReport;
