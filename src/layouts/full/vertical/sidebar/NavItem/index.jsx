import React, { useContext } from 'react';
import PropTypes from 'prop-types';
import { NavLink } from 'react-router-dom';
import {
  ListItemIcon,
  ListItem,
  List,
  ListItemText,
  Chip,
  useTheme,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import { CustomizerContext } from 'src/context/CustomizerContext';

const NavItem = ({ item, level, pathDirect, onClick, hideMenu }) => {
  const { isBorderRadius } = useContext(CustomizerContext);
  const Icon = item.icon;
  const theme = useTheme();
  const { t } = useTranslation();

  const itemIcon =
    level > 1 ? <Icon stroke={1.6} size="1rem" /> : <Icon stroke={1.6} size="1.25rem" />;

  const isNestedActive = level > 1 && pathDirect === item.href;

  return (
    <List component="li" disablePadding key={item.id}>
      <ListItem
        className="bydho-nav-item"
        button="true"
        component={item.external ? 'a' : NavLink}
        to={item.href}
        href={item.external ? item.href : ''}
        disabled={item.disabled}
        selected={pathDirect === item.href}
        target={item.external ? '_blank' : ''}
        onClick={onClick}
        sx={{
          whiteSpace: 'nowrap',
          mb: '4px',
          py: '9px',
          px: '12px',
          borderRadius: `${isBorderRadius}px`,
          backgroundColor: level > 1 ? 'transparent !important' : 'inherit',
          color: isNestedActive
            ? `${theme.palette.primary.main} !important`
            : theme.palette.text.secondary,
          fontWeight: isNestedActive ? 600 : 500,
          pl: hideMenu ? '12px' : level > 2 ? `${level * 14}px` : '12px',
          '&:hover': {
            backgroundColor: alpha(theme.palette.primary.main, 0.08),
            color: theme.palette.primary.main,
          },
          '&.active': {
            color: level > 1 ? theme.palette.primary.main : '#fff',
            backgroundColor:
              level > 1 ? `${alpha(theme.palette.primary.main, 0.1)} !important` : theme.palette.primary.main,
            fontWeight: 600,
            '&:hover': {
              backgroundColor:
                level > 1 ? `${alpha(theme.palette.primary.main, 0.14)} !important` : theme.palette.primary.main,
              color: level > 1 ? theme.palette.primary.main : '#fff',
            },
          },
        }}
      >
        <ListItemIcon
          sx={{
            minWidth: '34px',
            p: '2px 0',
            color: isNestedActive ? `${theme.palette.primary.main} !important` : 'inherit',
          }}
        >
          {itemIcon}
        </ListItemIcon>

        <ListItemText
          primaryTypographyProps={{
            fontSize: level > 1 ? '0.84rem' : '0.875rem',
            fontWeight: 'inherit',
          }}
        >
          {hideMenu ? '' : <>{t(`${item.title}`)}</>}
          {item.subtitle && !hideMenu ? (
            <>
              <br />
              <Typography variant="caption">{item.subtitle}</Typography>
            </>
          ) : null}
        </ListItemText>

        {!item.chip || hideMenu ? null : (
          <Chip
            color={item.chipColor}
            variant={item.variant ? item.variant : 'filled'}
            size="small"
            label={item.chip}
          />
        )}
      </ListItem>
    </List>
  );
};

NavItem.propTypes = {
  item: PropTypes.object,
  level: PropTypes.number,
  pathDirect: PropTypes.any,
  hideMenu: PropTypes.any,
  onClick: PropTypes.func,
};

export default NavItem;
