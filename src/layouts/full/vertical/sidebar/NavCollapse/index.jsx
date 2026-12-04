import React, { useContext, useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useLocation } from 'react-router-dom';
import { Box, ListItemIcon, ListItem, Collapse, ListItemText, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { CustomizerContext } from 'src/context/CustomizerContext';
import NavItem from '../NavItem';
import { IconChevronDown, IconChevronUp } from '@tabler/icons';
import { useTranslation } from 'react-i18next';

const hasMatchingChild = (children = [], pathname) =>
  children.some(
    (child) =>
      child.href === pathname ||
      (child.children && hasMatchingChild(child.children, pathname))
  );

// FC Component For Dropdown Menu
const NavCollapse = ({ menu, level, pathWithoutLastPart, pathDirect, onClick, hideMenu }) => {
  const { isBorderRadius } = useContext(CustomizerContext);
  const Icon = menu.icon;
  const theme = useTheme();
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const menuIcon =
    level > 1 ? <Icon stroke={1.6} size="1rem" /> : <Icon stroke={1.6} size="1.25rem" />;

  const handleClick = () => {
    setOpen((prev) => !prev);
  };

  useEffect(() => {
    setOpen(hasMatchingChild(menu.children, pathname));
  }, [pathname, menu.children]);

  const isTopLevelOpen = open && level < 2;
  const isNestedOpen = open && level > 1;

  const submenus = menu.children?.map((item) => {
    if (item.children) {
      return (
        <NavCollapse
          key={item.id}
          menu={item}
          level={level + 1}
          pathWithoutLastPart={pathWithoutLastPart}
          pathDirect={pathDirect}
          hideMenu={hideMenu}
          onClick={onClick}
        />
      );
    }
    return (
      <NavItem
        key={item.id}
        item={item}
        level={level + 1}
        pathDirect={pathDirect}
        hideMenu={hideMenu}
        onClick={onClick}
      />
    );
  });

  return (
    <React.Fragment key={menu.id}>
      <ListItem
        className="bydho-nav-item"
        button="true"
        component="li"
        onClick={handleClick}
        selected={pathWithoutLastPart === menu.href}
        sx={{
          mb: '4px',
          cursor: 'pointer',
          py: '9px',
          px: '12px',
          pl: hideMenu ? '12px' : level > 2 ? `${level * 14}px` : '12px',
          backgroundColor: isTopLevelOpen ? theme.palette.primary.main : 'transparent',
          whiteSpace: 'nowrap',
          borderRadius: `${isBorderRadius}px`,
          color: isTopLevelOpen
            ? '#fff'
            : isNestedOpen
              ? theme.palette.primary.main
              : theme.palette.text.secondary,
          fontWeight: open ? 600 : 500,
          boxShadow: isTopLevelOpen ? `0 4px 12px ${alpha(theme.palette.primary.main, 0.28)}` : 'none',
          '&:hover': {
            backgroundColor:
              pathname.includes(menu.href) || isTopLevelOpen
                ? theme.palette.primary.main
                : alpha(theme.palette.primary.main, 0.08),
            color:
              pathname.includes(menu.href) || isTopLevelOpen
                ? '#fff'
                : theme.palette.primary.main,
          },
        }}
      >
        <ListItemIcon
          sx={{
            minWidth: '34px',
            p: '2px 0',
            color: 'inherit',
          }}
        >
          {menuIcon}
        </ListItemIcon>
        <ListItemText
          color="inherit"
          primaryTypographyProps={{
            fontSize: level > 1 ? '0.84rem' : '0.875rem',
            fontWeight: 'inherit',
          }}
        >
          {hideMenu ? '' : <>{t(`${menu.title}`)}</>}
        </ListItemText>
        {!hideMenu && (!open ? <IconChevronDown size="1rem" /> : <IconChevronUp size="1rem" />)}
      </ListItem>

      <Collapse in={open} timeout="auto" unmountOnExit>
        <Box className={`bydho-nav-submenu ${hideMenu ? 'is-mini' : ''}`}>
          {submenus}
        </Box>
      </Collapse>
    </React.Fragment>
  );
};

NavCollapse.propTypes = {
  menu: PropTypes.object,
  level: PropTypes.number,
  pathDirect: PropTypes.any,
  pathWithoutLastPart: PropTypes.any,
  hideMenu: PropTypes.any,
  onClick: PropTypes.func,
};

export default NavCollapse;
