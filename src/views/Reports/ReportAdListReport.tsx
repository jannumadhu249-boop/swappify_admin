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
  FormatListBulleted as ListIcon,
  ReportProblem as OpenIcon,
  ManageSearch as InvestigatingIcon,
  CheckCircleOutline as ResolvedIcon,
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

export type AdReportListStatus = 'Open' | 'Investigating' | 'Resolved' | 'Dismissed';

export interface ReportAdListRecord {
  id: string;
  adId: string;
  adTitle: string;
  reporterName: string;
  reporterEmail: string;
  reason: string;
  notes: string;
  reportedAt: string;
  moderator: string;
  status: AdReportListStatus;
}

const SAMPLE_REPORT_AD_LIST: ReportAdListRecord[] = [
  {
    id: 'LOG-4001',
    adId: 'AD-8821',
    adTitle: 'iPhone 15 Pro Max Brand New Sealed',
    reporterName: 'Vikram Joshi',
    reporterEmail: 'vikram.j@example.com',
    reason: 'Counterfeit / Scam',
    notes: 'Seller asked for direct UPI advance outside the platform.',
    reportedAt: '2026-12-04',
    moderator: 'Shravani M.',
    status: 'Open',
  },
  {
    id: 'LOG-4002',
    adId: 'AD-8821',
    adTitle: 'iPhone 15 Pro Max Brand New Sealed',
    reporterName: 'Neha Kapoor',
    reporterEmail: 'neha.k@example.com',
    reason: 'Counterfeit / Scam',
    notes: 'Images appear copied from another marketplace listing.',
    reportedAt: '2026-12-04',
    moderator: 'Shravani M.',
    status: 'Investigating',
  },
  {
    id: 'LOG-4003',
    adId: 'AD-8790',
    adTitle: 'Used DSLR Camera with Broken Lens',
    reporterName: 'Arjun Menon',
    reporterEmail: 'arjun.m@example.com',
    reason: 'Misleading Description',
    notes: 'Title claims mint condition while description mentions fungus on lens.',
    reportedAt: '2026-12-02',
    moderator: 'Rahul K.',
    status: 'Resolved',
  },
  {
    id: 'LOG-4004',
    adId: 'AD-8744',
    adTitle: 'Duplicate Listing: MacBook Pro M1 16-inch',
    reporterName: 'Divya Iyer',
    reporterEmail: 'divya.iyer@example.com',
    reason: 'Duplicate / Spam',
    notes: 'Posted 4 identical ads in the same city within 10 minutes.',
    reportedAt: '2026-11-29',
    moderator: 'Rahul K.',
    status: 'Dismissed',
  },
  {
    id: 'LOG-4005',
    adId: 'AD-8712',
    adTitle: 'Restricted Item Listing — Unauthorized Accessories',
    reporterName: 'Siddharth Rao',
    reporterEmail: 'sid.rao@example.com',
    reason: 'Prohibited Item',
    notes: 'Item violates platform electronics compliance policy.',
    reportedAt: '2026-12-03',
    moderator: 'Shravani M.',
    status: 'Resolved',
  },
];

const STATUS_COLOR_MAP: Record<AdReportListStatus, 'error' | 'warning' | 'success' | 'default'> = {
  Open: 'error',
  Investigating: 'warning',
  Resolved: 'success',
  Dismissed: 'default',
};

const ReportAdListReport: React.FC = () => {
  const [records, setRecords] = useState<ReportAdListRecord[]>(SAMPLE_REPORT_AD_LIST);
  const [search, setSearch] = useState('');
  const [reason, setReason] = useState('All');
  const [status, setStatus] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selected, setSelected] = useState<ReportAdListRecord | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'info' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const reasons = useMemo(
    () => ['All', ...Array.from(new Set(records.map((item) => item.reason)))],
    [records],
  );

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((item) => {
      const matchesSearch =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.adId.toLowerCase().includes(q) ||
        item.adTitle.toLowerCase().includes(q) ||
        item.reporterName.toLowerCase().includes(q) ||
        item.reporterEmail.toLowerCase().includes(q);
      const matchesReason = reason === 'All' || item.reason === reason;
      const matchesStatus = status === 'All' || item.status === status;
      const matchesStart = !startDate || item.reportedAt >= startDate;
      const matchesEnd = !endDate || item.reportedAt <= endDate;
      return matchesSearch && matchesReason && matchesStatus && matchesStart && matchesEnd;
    });
  }, [records, search, reason, status, startDate, endDate]);

  const paginatedRecords = useMemo(
    () => filteredRecords.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [filteredRecords, page, rowsPerPage],
  );

  const kpiStats: KpiStat[] = useMemo(() => {
    const openCount = filteredRecords.filter((r) => r.status === 'Open').length;
    const investigatingCount = filteredRecords.filter((r) => r.status === 'Investigating').length;
    const resolvedCount = filteredRecords.filter((r) => r.status === 'Resolved' || r.status === 'Dismissed').length;

    return [
      {
        label: 'Total Submissions',
        value: filteredRecords.length,
        subtitle: 'Individual user flags',
        icon: <ListIcon />,
        color: 'primary',
      },
      {
        label: 'Open Reports',
        value: openCount,
        subtitle: 'Unassigned / new',
        icon: <OpenIcon />,
        color: 'error',
      },
      {
        label: 'Investigating',
        value: investigatingCount,
        subtitle: 'Currently under review',
        icon: <InvestigatingIcon />,
        color: 'warning',
      },
      {
        label: 'Closed / Resolved',
        value: resolvedCount,
        subtitle: 'Completed moderation',
        icon: <ResolvedIcon />,
        color: 'success',
      },
    ];
  }, [filteredRecords]);

  const hasActiveFilters = Boolean(search || reason !== 'All' || status !== 'All' || startDate || endDate);

  const handleClearFilters = () => {
    setSearch('');
    setReason('All');
    setStatus('All');
    setStartDate('');
    setEndDate('');
    setPage(0);
  };

  const handleRefresh = () => {
    setRecords([...SAMPLE_REPORT_AD_LIST]);
    setSnackbar({ open: true, message: 'Report Ad List refreshed.', severity: 'info' });
  };

  const handleExportCsv = () => {
    exportRowsToCsv(
      'Report_Ad_List_Report',
      ['Log ID', 'Ad ID', 'Ad Title', 'Reporter Name', 'Reporter Email', 'Reason', 'Notes', 'Reported At', 'Moderator', 'Status'],
      filteredRecords.map((r) => [
        r.id,
        r.adId,
        r.adTitle,
        r.reporterName,
        r.reporterEmail,
        r.reason,
        r.notes,
        r.reportedAt,
        r.moderator,
        r.status,
      ]),
    );
    setSnackbar({ open: true, message: `Exported ${filteredRecords.length} report log entries.`, severity: 'success' });
  };

  return (
    <PageContainer title="Report Ad List Report" description="Detailed log of individual ad report submissions">
      <Box sx={{ minHeight: '100vh', py: 3 }}>
        <ReportHeader
          title="Report Ad List Report"
          subtitle="Granular audit log of every individual user report submitted against ad listings"
          recordCount={filteredRecords.length}
          icon={<ListIcon />}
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
          searchPlaceholder="Search by log ID, ad title, or reporter..."
          selects={[
            {
              id: 'ad-list-reason-filter',
              label: 'Reason',
              value: reason,
              onChange: (val) => {
                setReason(val);
                setPage(0);
              },
              options: reasons.map((r) => ({ value: r, label: r })),
            },
            {
              id: 'ad-list-status-filter',
              label: 'Status',
              value: status,
              onChange: (val) => {
                setStatus(val);
                setPage(0);
              },
              options: [
                { value: 'All', label: 'All' },
                { value: 'Open', label: 'Open' },
                { value: 'Investigating', label: 'Investigating' },
                { value: 'Resolved', label: 'Resolved' },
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
                  <TableCell sx={{ fontWeight: 700 }}>Log ID</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Reported Ad</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Reporter</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Reason</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Moderator</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Reported On</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                      <Typography variant="subtitle1" fontWeight={600} color="text.secondary">
                        No report submissions match your filters
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedRecords.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell>
                        <Typography variant="subtitle2" fontWeight={700}>
                          {row.id}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="subtitle2" fontWeight={600}>
                          {row.adTitle}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {row.adId}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {row.reporterName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {row.reporterEmail}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{row.reason}</Typography>
                      </TableCell>
                      <TableCell>{row.moderator}</TableCell>
                      <TableCell>{row.reportedAt}</TableCell>
                      <TableCell>
                        <Chip label={row.status} size="small" color={STATUS_COLOR_MAP[row.status]} sx={{ fontWeight: 600 }} />
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="View report notes">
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
                    colSpan={8}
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
          <DialogTitle sx={{ fontWeight: 700 }}>Report Submission Details</DialogTitle>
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
                    <Typography variant="caption" color="text.secondary">Reporter</Typography>
                    <Typography variant="body2" fontWeight={600}>{selected.reporterName}</Typography>
                    <Typography variant="caption" color="text.secondary">{selected.reporterEmail}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Moderator</Typography>
                    <Typography variant="body2" fontWeight={600}>{selected.moderator}</Typography>
                    <Typography variant="caption" color="text.secondary">{selected.reportedAt}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Reason</Typography>
                    <Typography variant="body2" fontWeight={600}>{selected.reason}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Status</Typography>
                    <Box sx={{ mt: 0.5 }}>
                      <Chip label={selected.status} size="small" color={STATUS_COLOR_MAP[selected.status]} />
                    </Box>
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" color="text.secondary">Reporter Notes</Typography>
                    <Typography variant="body2" sx={{ mt: 0.5, p: 1.5, borderRadius: 2, bgcolor: 'action.hover' }}>
                      {selected.notes}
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

export default ReportAdListReport;
