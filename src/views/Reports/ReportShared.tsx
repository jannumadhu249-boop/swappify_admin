import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  IconButton,
  Chip,
  Stack,
  InputAdornment,
  Breadcrumbs,
  Link,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
  Search as SearchIcon,
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  FirstPage as FirstPageIcon,
  KeyboardArrowLeft,
  KeyboardArrowRight,
  LastPage as LastPageIcon,
  FileDownload as DownloadIcon,
  Refresh as RefreshIcon,
  FilterAltOff as ClearFilterIcon,
} from '@mui/icons-material';
import { useTheme, alpha } from '@mui/material/styles';

export interface KpiStat {
  label: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  color: 'primary' | 'success' | 'warning' | 'error' | 'info';
}

export interface FilterSelectOption {
  value: string;
  label: string;
}

export interface ReportFilterSelect {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterSelectOption[];
}

interface ReportHeaderProps {
  title: string;
  subtitle: string;
  recordCount: number;
  icon: React.ReactNode;
  onRefresh: () => void;
  onExportCsv: () => void;
  refreshing?: boolean;
}

export const ReportHeader: React.FC<ReportHeaderProps> = ({
  title,
  subtitle,
  recordCount,
  icon,
  onRefresh,
  onExportCsv,
  refreshing = false,
}) => {
  const navigate = useNavigate();
  const theme = useTheme();

  return (
    <>
      <Box sx={{ mb: 2.5 }}>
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
          <Typography color="text.secondary">Reports</Typography>
          <Typography sx={{ color: 'text.primary', fontWeight: 600 }}>{title}</Typography>
        </Breadcrumbs>
      </Box>

      <Card
        elevation={0}
        sx={{
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          mb: 3,
          p: 2.5,
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.light, 0.35)} 0%, ${alpha(
            theme.palette.background.paper,
            1,
          )} 100%)`,
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                p: 1.25,
                borderRadius: 2,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 6px 16px ${alpha(theme.palette.primary.main, 0.28)}`,
              }}
            >
              {icon}
            </Box>
            <Box>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <Typography variant="h4" fontWeight={700}>
                  {title}
                </Typography>
                <Chip
                  label={`${recordCount} Records`}
                  size="small"
                  color="primary"
                  variant="filled"
                  sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                />
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
                {subtitle}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1.5} alignItems="center">
            <Button
              variant="outlined"
              color="primary"
              startIcon={<RefreshIcon />}
              onClick={onRefresh}
              disabled={refreshing}
              sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
            >
              Refresh
            </Button>
            <Button
              variant="contained"
              color="primary"
              startIcon={<DownloadIcon />}
              onClick={onExportCsv}
              disabled={recordCount === 0}
              sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600, boxShadow: 2 }}
            >
              Export CSV
            </Button>
          </Stack>
        </Box>
      </Card>
    </>
  );
};

export const ReportKpiGrid: React.FC<{ stats: KpiStat[] }> = ({ stats }) => {
  const theme = useTheme();

  return (
    <Grid container spacing={2.5} sx={{ mb: 3 }}>
      {stats.map((stat) => {
        const paletteColor = theme.palette[stat.color].main;

        return (
          <Grid key={stat.label} size={{ xs: 12, sm: 6, md: 3 }}>
            <Card
              elevation={0}
              sx={{
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                height: '100%',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: `0 10px 24px ${alpha(paletteColor, 0.12)}`,
                },
              }}
            >
              <CardContent sx={{ p: 2.25 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1.5}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" color="text.secondary" fontWeight={600} noWrap>
                      {stat.label}
                    </Typography>
                    <Typography variant="h4" fontWeight={700} sx={{ mt: 0.75, mb: 0.25 }}>
                      {stat.value}
                    </Typography>
                    {stat.subtitle && (
                      <Typography variant="caption" color="text.secondary">
                        {stat.subtitle}
                      </Typography>
                    )}
                  </Box>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2.5,
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: alpha(paletteColor, 0.12),
                      color: paletteColor,
                    }}
                  >
                    {stat.icon}
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        );
      })}
    </Grid>
  );
};

interface ReportFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  selects?: ReportFilterSelect[];
  startDate: string;
  endDate: string;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

export const ReportFilterBar: React.FC<ReportFilterBarProps> = ({
  search,
  onSearchChange,
  searchPlaceholder = 'Search records...',
  selects = [],
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onClearFilters,
  hasActiveFilters,
}) => (
  <Card
    elevation={0}
    sx={{
      borderRadius: 3,
      border: '1px solid',
      borderColor: 'divider',
      mb: 3,
    }}
  >
    <CardContent sx={{ p: 2.25 }}>
      <Grid container spacing={2} alignItems="center">
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            fullWidth
            size="small"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
              },
            }}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
          />
        </Grid>

        {selects.map((sel) => (
          <Grid key={sel.id} size={{ xs: 12, sm: 6, md: 2 }}>
            <FormControl fullWidth size="small">
              <InputLabel id={`${sel.id}-label`}>{sel.label}</InputLabel>
              <Select
                labelId={`${sel.id}-label`}
                value={sel.value}
                label={sel.label}
                onChange={(e) => sel.onChange(e.target.value)}
                sx={{ borderRadius: 2 }}
              >
                {sel.options.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        ))}

        <Grid size={{ xs: 6, sm: 4, md: 1.5 }}>
          <TextField
            fullWidth
            size="small"
            type="date"
            label="From"
            value={startDate}
            onChange={(e) => onStartDateChange(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
          />
        </Grid>

        <Grid size={{ xs: 6, sm: 4, md: 1.5 }}>
          <TextField
            fullWidth
            size="small"
            type="date"
            label="To"
            value={endDate}
            onChange={(e) => onEndDateChange(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 4, md: 'auto' }}>
          <Button
            variant="text"
            color="inherit"
            startIcon={<ClearFilterIcon />}
            onClick={onClearFilters}
            disabled={!hasActiveFilters}
            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
          >
            Clear
          </Button>
        </Grid>
      </Grid>
    </CardContent>
  </Card>
);

export interface TablePaginationActionsProps {
  count: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (event: React.MouseEvent<HTMLButtonElement> | null, newPage: number) => void;
}

export const TablePaginationActions: React.FC<TablePaginationActionsProps> = ({
  count,
  page,
  rowsPerPage,
  onPageChange,
}) => {
  const theme = useTheme();
  const lastPage = Math.max(0, Math.ceil(count / rowsPerPage) - 1);

  return (
    <Box sx={{ flexShrink: 0, ml: 2.5 }}>
      <IconButton onClick={(e) => onPageChange(e, 0)} disabled={page === 0} aria-label="first page">
        {theme.direction === 'rtl' ? <LastPageIcon /> : <FirstPageIcon />}
      </IconButton>
      <IconButton onClick={(e) => onPageChange(e, page - 1)} disabled={page === 0} aria-label="previous page">
        {theme.direction === 'rtl' ? <KeyboardArrowRight /> : <KeyboardArrowLeft />}
      </IconButton>
      <IconButton onClick={(e) => onPageChange(e, page + 1)} disabled={page >= lastPage} aria-label="next page">
        {theme.direction === 'rtl' ? <KeyboardArrowLeft /> : <KeyboardArrowRight />}
      </IconButton>
      <IconButton onClick={(e) => onPageChange(e, lastPage)} disabled={page >= lastPage} aria-label="last page">
        {theme.direction === 'rtl' ? <FirstPageIcon /> : <LastPageIcon />}
      </IconButton>
    </Box>
  );
};

export const exportRowsToCsv = (filenamePrefix: string, headers: string[], rows: (string | number)[][]): void => {
  const escapedRows = rows.map((row) =>
    row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','),
  );
  const csvContent = `data:text/csv;charset=utf-8,\uFEFF${[headers.join(','), ...escapedRows].join('\n')}`;
  const link = document.createElement('a');
  link.setAttribute('href', encodeURI(csvContent));
  link.setAttribute('download', `${filenamePrefix}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
