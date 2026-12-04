import { IconButton } from '@mui/material';
import { styled, alpha } from '@mui/material/styles';

/**
 * Shared IconButton with modern styling (Ghost style + Tabler Icons)
 */
export const StyledIconButton = styled(IconButton)(({ theme, color }) => ({
    backgroundColor: color ? alpha(theme.palette[color].main, 0.1) : alpha(theme.palette.primary.main, 0.1),
    color: color ? theme.palette[color].main : theme.palette.primary.main,
    borderRadius: '8px',
    padding: '8px',
    transition: 'all 0.2s ease-in-out',
    '&:hover': {
        backgroundColor: color ? theme.palette[color].main : theme.palette.primary.main,
        color: '#fff',
        transform: 'translateY(-2px)',
        boxShadow: theme.shadows[2]
    },
}));

export default StyledIconButton;
