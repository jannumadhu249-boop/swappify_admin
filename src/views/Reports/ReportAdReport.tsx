import React, { useMemo, useState } from 'react';
import {
  Alert,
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
  Campaign as AdReportIcon,
  Flag as FlagIcon,
  HourglassTop as PendingIcon,
  Gavel as ActionTakenIcon,
  PriorityHigh as HighSeverityIcon,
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

export type AdReportSeverity = 'High' | 'Medium' | 'Low';
export type AdReportStatus = 'Pending Review' | 'Ad Removed' | 'Dismissed' | 'Warned Seller';

export interface ReportAdRecord {
  id: string;
  adId: string;
  adTitle: string;
  category: string;
  sellerName: string;
  primaryReason: string;
  totalReports: number;
  severity: AdReportSeverity;
  status: AdReportStatus;
  lastReportedDate: string;
}

const SAMPLE_REPORT_ADS: ReportAdRecord[] = [
  {
    id: 'RPT-3001',
    adId: 'AD-8821',
    adTitle: 'iPhone 15 Pro Max Brand New Sealed (Suspicious Price)',
    category: 'Smartphones',
    sellerName: 'QuickDeals99',
    primaryReason: 'Counterfeit / Scam',
    totalReports: 14,
    severity: 'High',
    status: 'Pending Review',
    lastReportedDate: '2026-12-04',
  },
  {
    id: 'RPT-3002',
    adId: 'AD-8790',
    adTitle: 'Used DSLR Camera with Broken Lens Listed as Mint',
    category: 'Cameras',
    sellerName: 'LensCraft Studio',
    primaryReason: 'Misleading Description',
    totalReports: 6,
    severity: 'Medium',
    status: 'Warned Seller',
    lastReportedDate: '2026-12-02',
  },
  {
    id: 'RPT-3003',
    adId: 'AD-8744',
    adTitle: 'Duplicate Listing: MacBook Pro M1 16-inch',
    category: 'Laptops',
    sellerName: 'TechResale Hub',
    primaryReason: 'Duplicate / Spam',
    totalReports: 3,
    severity: 'Low',
    status: 'Dismissed',
    lastReportedDate: '2026-11-29',
  },
  {
    id: 'RPT-3004',
    adId: 'AD-8712',
    adTitle: 'Restricted Item Listing — Unauthorized Accessories',
    category: 'Accessories',
    sellerName: 'FlashMart',
    primaryReason: 'Prohibited Item',
    totalReports: 19,
    severity: 'High',
    status: 'Ad Removed',
    lastReportedDate: '2026-12-03',
  },
  {
    id: 'RPT-3005',
    adId: 'AD-8698',
    adTitle: 'Gaming Monitor 144Hz — Wrong Price Tag',
    category: 'Monitors',
    sellerName: 'PixelStore',
    primaryReason: 'Pricing Mismatch',
    totalReports: 4,
    severity: 'Medium',
    status: 'Pending Review',
    lastReportedDate: '2026-12-01',
  },
];

const SEVERITY_COLOR: Record<AdReportSeverity, 'error' | 'warning' | 'info'> = {
  High: 'error',
  Medium: 'warning',
  Low: 'info',
};

const STATUS_COLOR: Record<AdReportStatus, 'warning' | 'error' | 'default' | 'info'> = {
  'Pending Review': 'warning',
  'Ad Removed': 'error',
  Dismissed: 'default',
  'Warned Seller': 'info',
};

const ReportAdReport: React.FC = () => {
  const [records, setRecords] = useState<ReportAdRecord[]>(SAMPLE_REPORT_ADS);
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState('All');
  const [status, setStatus] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selected, setSelected] = useState<ReportAdRecord | null>(null);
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
        item.adTitle.toLowerCase().includes(q) ||
        item.adId.toLowerCase().includes(q) ||
        item.sellerName.toLowerCase().includes(q) ||
        item.primaryReason.toLowerCase().includes(q);
      const matchesSeverity = severity === 'All' || item.severity === severity;
      const matchesStatus = status === 'All' || item.status === status;
      const matchesStart = !startDate || item.lastReportedDate >= startDate;
      const matchesEnd = !endDate || item.lastReportedDate <= endDate;
      return matchesSearch && matchesSeverity && matchesStatus && matchesStart && matchesEnd;
    });
  }, [records, search, severity, status, startDate, endDate]);

  const paginatedRecords = useMemo(
    () => filteredRecords.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [filteredRecords, page, rowsPerPage],
  );

  const kpiStats: KpiStat[] = useMemo(() => {
    const pendingCount = filteredRecords.filter((r) => r.status === 'Pending Review').length;
    const actionTakenCount = filteredRecords.filter((r) => r.status === 'Ad Removed' || r.status === 'Warned Seller').length;
    const highSeverityCount = filteredRecords.filter((r) => r.severity === 'High').length;

    return [
      {
        label: 'Reported Ads',
        value: filteredRecords.length,
        subtitle: 'Unique flagged listings',
        icon: <FlagIcon />,
        color: 'primary',
      },
      {
        label: 'Pending Review',
        value: pendingCount,
        subtitle: 'Awaiting moderation',
        icon: <PendingIcon />,
        color: 'warning',
      },
      {
        label: 'Actions Taken',
        value: actionTakenCount,
        subtitle: 'Removed or seller warned',
        icon: <ActionTakenIcon />,
        color: 'info',
      },
      {
        label: 'High Severity',
        value: highSeverityCount,
        subtitle: 'Urgent safety / scam flags',
        icon: <HighSeverityIcon />,
        color: 'error',
      },
    ];
  }, [filteredRecords]);

  const hasActiveFilters = Boolean(search || severity !== 'All' || status !== 'All' || startDate || endDate);

  const handleClearFilters = () => {
    setSearch('');
    setSeverity('All');
    setStatus('All');
    setStartDate('');
    setEndDate('');
    setPage(0);
  };

  const handleRefresh = () => {
    setRecords([...SAMPLE_REPORT_ADS]);
    setSnackbar({ open: true, message: 'Report Ad summary refreshed.', severity: 'info' });
  };

  const handleExportCsv = () => {
    exportRowsToCsv(
      'Report_Ad_Report',
      ['Report ID', 'Ad ID', 'Ad Title', 'Category', 'Seller', 'Primary Reason', 'Total Reports', 'Severity', 'Status', 'Last Reported'],
      filteredRecords.map((r) => [
        r.id,
        r.adId,
        r.adTitle,
        r.category,
        r.sellerName,
        r.primaryReason,
        r.totalReports,
        r.severity,
        r.status,
        r.lastReportedDate,
      ]),
    );
    setSnackbar({ open: true, message: `Exported ${filteredRecords.length} reported ad records.`, severity: 'success' });
  };

  return (
    <PageContainer title="Report Ad Report" description="Summary analytics of flagged and reported advertisements">
      <Box sx={{ minHeight: '100vh', py: 3 }}>
        <ReportHeader
          title="Report Ad Report"
          subtitle="Aggregated moderation summary of flagged ads, severity levels, and resolution outcomes"
          recordCount={filteredRecords.length}
          icon={<AdReportIcon />}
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
          searchPlaceholder="Search by ad title, ad ID, seller, or reason..."
          selects={[
            {
              id: 'ad-report-severity-filter',
              label: 'Severity',
              value: severity,
              onChange: (val) => {
                setSeverity(val);
                setPage(0);
              },
              options: [
                { value: 'All', label: 'All' },
                { value: 'High', label: 'High' },
                { value: 'Medium', label: 'Medium' },
                { value: 'Low', label: 'Low' },
              ],
            },
            {
              id: 'ad-report-status-filter',
              label: 'Status',
              value: status,
              onChange: (val) => {
                setStatus(val);
                setPage(0);
              },
              options: [
                { value: 'All', label: 'All' },
                { value: 'Pending Review', label: 'Pending Review' },
                { value: 'Ad Removed', label: 'Ad Removed' },
                { value: 'Warned Seller', label: 'Warned Seller' },
                { value: 'Dismissed', label: 'Dismissed' },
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
                  <TableCell sx={{ fontWeight: 700 }}>Ad Listing</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Category</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Seller</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Primary Reason</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700 }}>Reports</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Severity</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Last Reported</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                      <Typography variant="subtitle1" fontWeight={600} color="text.secondary">
                        No reported ad records match your filters
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedRecords.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell>
                        <Typography variant="subtitle2" fontWeight={700}>
                          {row.adTitle}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {row.id} • {row.adId}
                        </Typography>
                      </TableCell>
                      <TableCell>{row.category}</TableCell>
                      <TableCell>{row.sellerName}</TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {row.primaryReason}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip label={row.totalReports} size="small" color="primary" variant="outlined" sx={{ fontWeight: 700 }} />
                      </TableCell>
                      <TableCell>
                        <Chip label={row.severity} size="small" color={SEVERITY_COLOR[row.severity]} sx={{ fontWeight: 600 }} />
                      </TableCell>
                      <TableCell>
                        <Chip label={row.status} size="small" color={STATUS_COLOR[row.status]} sx={{ fontWeight: 600 }} />
                      </TableCell>
                      <TableCell>{row.lastReportedDate}</TableCell>
                      <TableCell align="center">
                        <Tooltip title="View moderation summary">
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
          <DialogTitle sx={{ fontWeight: 700 }}>Reported Ad Summary</DialogTitle>
          <Divider />
          {selected && (
            <DialogContent>
              <Stack spacing={2} sx={{ mt: 0.5 }}>
                <Box>
                  <Typography variant="h6" fontWeight={700}>
                    {selected.adTitle}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {selected.id} • Ad ID: {selected.adId}
                  </Typography>
                </Box>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Seller</Typography>
                    <Typography variant="body2" fontWeight={600}>{selected.sellerName}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Category</Typography>
                    <Typography variant="body2" fontWeight={600}>{selected.category}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Primary Reason</Typography>
                    <Typography variant="body2" fontWeight={600}>{selected.primaryReason}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Total Reports</Typography>
                    <Typography variant="body2" fontWeight={700}>{selected.totalReports}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Severity</Typography>
                    <Box sx={{ mt: 0.5 }}>
                      <Chip label={selected.severity} size="small" color={SEVERITY_COLOR[selected.severity]} />
                    </Box>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Status</Typography>
                    <Box sx={{ mt: 0.5 }}>
                      <Chip label={selected.status} size="small" color={STATUS_COLOR[selected.status]} />
                    </Box>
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

export default ReportAdReport;
