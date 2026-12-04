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
    Policy as PolicyIcon,
} from '@mui/icons-material';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import axios from 'axios';

// components
import PageContainer from 'src/components/container/PageContainer';
import { URLS } from '../../Url';

/**
 * Privacy Policy Management Component
 * 
 * Displays and allows editing of Privacy Policy content using CKEditor
 */
const PrivacyPolicy = () => {
    const navigate = useNavigate();

    // State
    const [privacyPolicy, setPrivacyPolicy] = useState('');
    const [originalPolicy, setOriginalPolicy] = useState('');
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
     * Fetch privacy policy on mount
     */
    useEffect(() => {
        fetchPrivacyPolicy();
    }, []);

    /**
     * Fetches privacy policy from API
     */
    const fetchPrivacyPolicy = async () => {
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
                const policy = response.data.policy?.privacyPolicy || '';
                setPrivacyPolicy(policy);
                setOriginalPolicy(policy);
            } else {
                setError(response.data.message || 'Failed to fetch privacy policy');
            }
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError('Failed to load privacy policy');
            }
            console.error('Fetch privacy policy error:', err);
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
        setPrivacyPolicy(originalPolicy);
        setIsEditing(false);
        setError('');
    };

    /**
     * Handle save privacy policy
     */
    const handleSave = async () => {
        const token = getAuthToken();
        if (!token) return;

        if (!privacyPolicy.trim()) {
            setError('Privacy policy content cannot be empty');
            return;
        }

        setSubmitting(true);
        setError('');

        try {
            const response = await axios.put(
                URLS.EditPrivacyPolicy,
                {
                    privacyPolicy: privacyPolicy.trim()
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
                setSuccess(response.data.message || 'Privacy policy updated successfully');
                setOriginalPolicy(privacyPolicy);
                setIsEditing(false);
                setTimeout(() => setSuccess(''), 5000);
            } else {
                setError(response.data.message || 'Failed to update privacy policy');
            }
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/auth/login', { replace: true });
            } else {
                setError(err?.response?.data?.message || 'Failed to update privacy policy');
            }
            console.error('Update privacy policy error:', err);
        } finally {
            setSubmitting(false);
        }
    };

    // Loading state
    if (loading) {
        return (
            <PageContainer title="Privacy Policy" description="Manage privacy policy">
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
        <PageContainer title="Privacy Policy" description="Manage privacy policy">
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
                            Privacy Policy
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
                                <PolicyIcon sx={{ fontSize: 32, color: 'primary.main' }} />
                                <Typography variant="h4" fontWeight={600}>
                                    Privacy Policy
                                </Typography>
                            </Stack>

                            <Stack direction="row" spacing={2}>
                                {!isEditing ? (
                                    <Button
                                        variant="contained"
                                        startIcon={<EditIcon />}
                                        onClick={handleEdit}
                                    >
                                        Edit Policy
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
                                    data={privacyPolicy}
                                    onChange={(event, editor) => {
                                        const data = editor.getData();
                                        setPrivacyPolicy(data);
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
                                        placeholder: 'Enter privacy policy content...'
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
                                    __html: privacyPolicy || '<p style="color: #666; font-style: italic;">No privacy policy content available. Click "Edit Policy" to add content.</p>'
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

export default PrivacyPolicy;
