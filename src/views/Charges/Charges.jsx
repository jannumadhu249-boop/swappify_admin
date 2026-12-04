
import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    TextField,
    Button,
    Alert,
    CircularProgress,
    Stack,
    Breadcrumbs,
    Link,
    Divider,
} from '@mui/material';
import { Home as HomeIcon, NavigateNext as NavigateNextIcon, Save as SaveIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import PageContainer from 'src/components/container/PageContainer';
import { URLS } from '../../Url';

const Charges = () => {
    const navigate = useNavigate();

    // State
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [charges, setCharges] = useState({
        transactionCharges: '',
        serviceCharges: '',
    });

    const [validationErrors, setValidationErrors] = useState({});

    // Helper to get token
    const getAuthToken = () => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/auth/login', { replace: true });
            return null;
        }
        return token;
    };

    // Fetch charges on mount
    useEffect(() => {
        fetchCharges();
    }, []);

    const fetchCharges = async () => {
        const token = getAuthToken();
        if (!token) return;

        setLoading(true);
        setError('');

        try {
            const response = await axios.post(
                URLS.GetCharges,
                {},
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                }
            );

            if (response.data && response.data.charges) {
                setCharges({
                    transactionCharges: response.data.charges.transactionCharges || '',
                    serviceCharges: response.data.charges.serviceCharges || '',
                });
            }
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError('Failed to load charges data');
            }
            console.error('Fetch charges error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        // Only allow numbers
        if (value && !/^\d*\.?\d*$/.test(value)) {
            return;
        }

        setCharges(prev => ({
            ...prev,
            [name]: value
        }));

        // Clear error for this field
        if (validationErrors[name]) {
            setValidationErrors(prev => ({
                ...prev,
                [name]: null
            }));
        }
    };

    const validateForm = () => {
        const errors = {};
        let isValid = true;

        if (!charges.transactionCharges) {
            errors.transactionCharges = 'Transaction charges are required';
            isValid = false;
        }

        if (!charges.serviceCharges) {
            errors.serviceCharges = 'Service charges are required';
            isValid = false;
        }

        setValidationErrors(errors);
        return isValid;
    };

    const handleSubmit = async () => {
        setError('');
        setSuccess('');

        if (!validateForm()) return;

        const token = getAuthToken();
        if (!token) return;

        setSubmitting(true);

        try {
            const response = await axios.put(
                URLS.UpdateCharges,
                {
                    transactionCharges: charges.transactionCharges,
                    serviceCharges: charges.serviceCharges
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            setSuccess('Updated successfully');

            // Auto-dismiss success message
            setTimeout(() => setSuccess(''), 5000);

        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError(err?.response?.data?.message || 'Failed to update charges');
            }
            console.error('Update charges error:', err);
        } finally {
            setSubmitting(false);
        }
    };


    if (loading) {
        return (
            <PageContainer title="Charges" description="Manage Charges">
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
        <PageContainer title="Charges" description="Manage Charges">
            <Box sx={{ minHeight: '100vh', py: 3 }}>
                {/* Breadcrumbs */}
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
                            Charges
                        </Typography>
                    </Breadcrumbs>
                </Box>

                <Card elevation={0} sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider', maxWidth: 800, mx: 'auto' }}>
                    <CardContent sx={{ p: 4 }}>
                        <Typography variant="h4" fontWeight={600} gutterBottom>
                            Manage Charges
                        </Typography>
                        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                            Update the transaction and service charges for the platform.
                        </Typography>

                        <Divider sx={{ mb: 4 }} />

                        {error && (
                            <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
                                {error}
                            </Alert>
                        )}

                        {success && (
                            <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess('')}>
                                {success}
                            </Alert>
                        )}

                        <Stack spacing={3}>
                            <TextField
                                fullWidth
                                label="Transaction Charges"
                                name="transactionCharges"
                                value={charges.transactionCharges}
                                onChange={handleInputChange}
                                error={!!validationErrors.transactionCharges}
                                helperText={validationErrors.transactionCharges || "Enter transaction charges amount"}
                                variant="outlined"
                                InputProps={{
                                    type: 'number'
                                }}
                            />

                            <TextField
                                fullWidth
                                label="Service Charges"
                                name="serviceCharges"
                                value={charges.serviceCharges}
                                onChange={handleInputChange}
                                error={!!validationErrors.serviceCharges}
                                helperText={validationErrors.serviceCharges || "Enter service charges amount"}
                                variant="outlined"
                                InputProps={{
                                    type: 'number'
                                }}
                            />

                            <Box display="flex" justifyContent="flex-end" mt={2}>
                                <Button
                                    variant="contained"
                                    size="large"
                                    startIcon={submitting ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                                    onClick={handleSubmit}
                                    disabled={submitting}
                                    sx={{ minWidth: 150 }}
                                >
                                    {submitting ? 'Saving...' : 'Save Changes'}
                                </Button>
                            </Box>
                        </Stack>
                    </CardContent>
                </Card>

            </Box>
        </PageContainer>
    );
}

export default Charges;