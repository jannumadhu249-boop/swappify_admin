import { useContext } from 'react';
import { useMediaQuery, Box, Drawer, Typography, Chip, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import SidebarItems from './SidebarItems';
import Logo from '../../shared/logo/Logo';
import config from 'src/context/config';
import { CustomizerContext } from 'src/context/CustomizerContext';
import Scrollbar from 'src/components/custom-scroll/Scrollbar';
import LogoIcon from 'src/assets/images/logos/swapify-logo.png';
import './Sidebar.css';

const Sidebar = () => {
  const lgUp = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  const {
    isCollapse,
    isSidebarHover,
    setIsSidebarHover,
    isMobileSidebar,
    setIsMobileSidebar,
  } = useContext(CustomizerContext);

  const MiniSidebarWidth = config.miniSidebarWidth;
  const SidebarWidth = config.sidebarWidth;

  const theme = useTheme();
  const isMiniMode = isCollapse == 'mini-sidebar';
  const isCollapsedMini = isMiniMode && !isSidebarHover;
  const isMiniHovering = isMiniMode && isSidebarHover;
  const toggleWidth = isCollapsedMini ? MiniSidebarWidth : SidebarWidth;

  const onHoverEnter = () => {
    if (isMiniMode) {
      setIsSidebarHover(true);
    }
  };

  const onHoverLeave = () => {
    setIsSidebarHover(false);
  };

  if (lgUp) {
    return (
      <Box
        sx={{
          width: toggleWidth,
          flexShrink: 0,
          ...(isMiniMode && {
            position: 'absolute',
            zIndex: theme.zIndex.drawer + 1,
          }),
        }}
      >
        {/* Sidebar for desktop */}
        <Drawer
          anchor="left"
          open
          onMouseEnter={onHoverEnter}
          onMouseLeave={onHoverLeave}
          variant="permanent"
          PaperProps={{
            sx: {
              transition: theme.transitions.create(['width', 'box-shadow'], {
                easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
                duration: theme.transitions.duration.shortest,
              }),
              width: toggleWidth,
              boxSizing: 'border-box',
              borderRight: `1px solid ${alpha(theme.palette.divider, 0.9)}`,
              backgroundColor:
                theme.palette.mode === 'dark' ? '#1E2433' : '#F4F7FB',
              boxShadow: isMiniHovering
                ? `0 12px 32px ${alpha(theme.palette.common.black, 0.14)}`
                : `0 2px 12px ${alpha(theme.palette.common.black, 0.04)}`,
              overflowX: 'hidden',
            },
          }}
        >
          <Box className="bydho-sidebar-root">
            {/* Brand Logo */}
            <Box className={`bydho-sidebar-logo-wrap ${isCollapsedMini ? 'is-mini' : ''}`}>
              <Box
                component="img"
                src={LogoIcon}
                alt="Logo"
                className={`bydho-sidebar-logo-img ${isCollapsedMini ? 'is-mini' : ''}`}
              />
            </Box>

            {/* Sidebar Navigation */}
            <Box className="bydho-sidebar-scroll">
              <Scrollbar sx={{ height: '100%' }}>
                <SidebarItems />
              </Scrollbar>
            </Box>

          </Box>
        </Drawer>
      </Box>
    );
  }

  return (
    <Drawer
      anchor="left"
      open={isMobileSidebar}
      onClose={() => setIsMobileSidebar(false)}
      variant="temporary"
      PaperProps={{
        sx: {
          width: SidebarWidth,
          border: '0 !important',
          backgroundColor:
            theme.palette.mode === 'dark' ? '#1E2433' : '#F4F7FB',
          boxShadow: theme.shadows[12],
        },
      }}
    >
      {/* Mobile Logo */}
      <Box className="bydho-sidebar-logo-wrap" sx={{ justifyContent: 'flex-start', px: 2.5 }}>
        <Logo />
      </Box>

      {/* Sidebar For Mobile */}
      <Box className="bydho-sidebar-scroll" sx={{ overflowY: 'auto' }}>
        <SidebarItems />
      </Box>
    </Drawer>
  );
};

export default Sidebar;
