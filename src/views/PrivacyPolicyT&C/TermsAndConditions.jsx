import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Button,
    Alert,
    CircularProgress,
    Breadcrumbs,
    Link,
    Stack,
} from '@mui/material';
import {
    Home as HomeIcon,
    NavigateNext as NavigateNextIcon,
    Edit as EditIcon,
    Save as SaveIcon,
    Cancel as CancelIcon,
    Gavel as TermsIcon,
} from '@mui/icons-material';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import axios from 'axios';

// components
import PageContainer from 'src/components/container/PageContainer';
import { URLS } from '../../Url';

/**
 * Terms and Conditions Management Component
 * 
 * Displays and allows editing of Terms and Conditions content using CKEditor
 */
const TermsAndConditions = () => {
    const navigate = useNavigate();

    // State
    const [termsAndConditions, setTermsAndConditions] = useState('');
    const [originalTerms, setOriginalTerms] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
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
     * Fetch terms and conditions on mount
     */
    useEffect(() => {
        fetchTermsAndConditions();
    }, []);

    /**
     * Fetches terms and conditions from API
     */
    const fetchTermsAndConditions = async () => {
        const token = getAuthToken();
        if (!token) return;

        setLoading(true);
        setError('');

        try {
            const response = await axios.post(
                URLS.GetPrivacyPolicyTermsAndConditions,
                {},
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                    timeout: 10000
                }
            );

            if (response.data.success) {
                const terms = response.data.policy?.termsAndCondition || '';
                setTermsAndConditions(terms);
                setOriginalTerms(terms);
            } else {
                setError(response.data.message || 'Failed to fetch terms and conditions');
            }
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError('Failed to load terms and conditions');
            }
            console.error('Fetch terms and conditions error:', err);
        } finally {
            setLoading(false);
        }
    };

    /**
     * Handle edit mode toggle
     */
    const handleEdit = () => {
        setIsEditing(true);
        setError('');
        setSuccess('');
    };

    /**
     * Handle cancel editing
     */
    const handleCancel = () => {
        setTermsAndConditions(originalTerms);
        setIsEditing(false);
        setError('');
    };

    /**
     * Handle save terms and conditions
     */
    const handleSave = async () => {
        const token = getAuthToken();
        if (!token) return;

        if (!termsAndConditions.trim()) {
            setError('Terms and conditions content cannot be empty');
            return;
        }

        setSubmitting(true);
        setError('');

        try {
            const response = await axios.put(
                URLS.EditTermsAndConditions,
                {
                    termsAndCondition: termsAndConditions.trim()
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    timeout: 15000
                }
            );

            if (response.data.success) {
                setSuccess(response.data.message || 'Terms and conditions updated successfully');
                setOriginalTerms(termsAndConditions);
                setIsEditing(false);
                setTimeout(() => setSuccess(''), 5000);
            } else {
                setError(response.data.message || 'Failed to update terms and conditions');
            }
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError(err?.response?.data?.message || 'Failed to update terms and conditions');
            }
            console.error('Update terms and conditions error:', err);
        } finally {
            setSubmitting(false);
        }
    };

    // Loading state
    if (loading) {
        return (
            <PageContainer title="Terms & Conditions" description="Manage terms and conditions">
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
        <PageContainer title="Terms & Conditions" description="Manage terms and conditions">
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
                            Terms & Conditions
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
                    <CardContent sx={{ p: 0.1, '&:last-child': { pb: 0.5 } }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
                            <Stack direction="row" spacing={2} alignItems="center">
                                <TermsIcon sx={{ fontSize: 32, color: 'primary.main' }} />
                                <Typography variant="h4" fontWeight={600}>
                                    Terms & Conditions
                                </Typography>
                            </Stack>

                            <Stack direction="row" spacing={2}>
                                {!isEditing ? (
                                    <Button
                                        variant="contained"
                                        startIcon={<EditIcon />}
                                        onClick={handleEdit}
                                    >
                                        Edit Terms
                                    </Button>
                                ) : (
                                    <>
                                        <Button
                                            variant="outlined"
                                            startIcon={<CancelIcon />}
                                            onClick={handleCancel}
                                            disabled={submitting}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            variant="contained"
                                            startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />}
                                            onClick={handleSave}
                                            disabled={submitting}
                                        >
                                            {submitting ? 'Saving...' : 'Save Changes'}
                                        </Button>
                                    </>
                                )}
                            </Stack>
                        </Box>
                    </CardContent>
                </Card>

                {/* Alert Messages */}
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
                        {error}
                    </Alert>
                )}

                {success && (
                    <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
                        {success}
                    </Alert>
                )}

                {/* Content Card */}
                <Card
                    elevation={0}
                    sx={{
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: 'divider'
                    }}
                >
                    <CardContent sx={{ p: 3 }}>
                        {isEditing ? (
                            <Box
                                sx={{
                                    '& .ck-editor__editable': {
                                        minHeight: '400px',
                                        maxHeight: '600px'
                                    },
                                    '& .ck-editor__editable:focus': {
                                        borderColor: 'primary.main'
                                    }
                                }}
                            >
                                <CKEditor
                                    editor={ClassicEditor}
                                    data={termsAndConditions}
                                    onChange={(event, editor) => {
                                        const data = editor.getData();
                                        setTermsAndConditions(data);
                                    }}
                                    config={{
                                        toolbar: [
                                            'heading',
                                            '|',
                                            'bold',
                                            'italic',
                                            'underline',
                                            '|',
                                            'bulletedList',
                                            'numberedList',
                                            '|',
                                            'outdent',
                                            'indent',
                                            '|',
                                            'link',
                                            'blockQuote',
                                            '|',
                                            'undo',
                                            'redo'
                                        ],
                                        placeholder: 'Enter terms and conditions content...'
                                    }}
                                />
                            </Box>
                        ) : (
                            <Box
                                sx={{
                                    lineHeight: 1.8,
                                    fontSize: '0.95rem',
                                    color: 'text.primary',
                                    minHeight: 400,
                                    '& h1, & h2, & h3, & h4': {
                                        marginTop: 2,
                                        marginBottom: 1
                                    },
                                    '& p': {
                                        marginBottom: 1.5
                                    },
                                    '& ul, & ol': {
                                        paddingLeft: 3,
                                        marginBottom: 1.5
                                    },
                                    '& li': {
                                        marginBottom: 0.5
                                    }
                                }}
                                dangerouslySetInnerHTML={{
                                    __html: termsAndConditions || '<p style="color: #666; font-style: italic;">No terms and conditions content available. Click "Edit Terms" to add content.</p>'
                                }}
                            />
                        )}
                    </CardContent>
                </Card>

                {/* Last Modified Info */}
                <Box sx={{ mt: 2, textAlign: 'right' }}>
                    <Typography variant="caption" color="text.secondary">
                        Changes are saved to the server and will be visible to all users.
                    </Typography>
                </Box>
            </Box>
        </PageContainer>
    );
};

export default TermsAndConditions;
