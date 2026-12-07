import React, { useContext, useMemo } from 'react';
import Menuitems from './MenuItems';
import { useLocation } from 'react-router-dom';
import { Box, List, useMediaQuery } from '@mui/material';
import { CustomizerContext } from 'src/context/CustomizerContext';
import { canViewModule } from 'src/utils/permissions';

import NavItem from './NavItem';
import NavCollapse from './NavCollapse';
import NavGroup from './NavGroup/NavGroup';

const SidebarItems = () => {
  const { pathname } = useLocation();
  const pathDirect = pathname;
  const pathWithoutLastPart = pathname.slice(0, pathname.lastIndexOf('/'));
  const { isSidebarHover, isCollapse, isMobileSidebar, setIsMobileSidebar } = useContext(CustomizerContext);

  const lgUp = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  const hideMenu = lgUp ? isCollapse == "mini-sidebar" && !isSidebarHover : '';

  const visibleMenuItems = useMemo(() => {
    const filterChildren = (items) =>
      items
        .map((item) => {
          if (item.subheader) return item;
          if (item.children) {
            const allowedChildren = filterChildren(item.children);
            if (allowedChildren.length === 0) return null;
            return { ...item, children: allowedChildren };
          }
          if (item.permissionModule && !canViewModule(item.permissionModule)) {
            return null;
          }
          return item;
        })
        .filter(Boolean);

    const filtered = filterChildren(Menuitems);

    // Drop section subheaders that have no visible items under them
    return filtered.filter((item, idx) => {
      if (!item.subheader) return true;
      const next = filtered[idx + 1];
      return Boolean(next && !next.subheader);
    });
  }, [pathname]);

  return (
    <Box sx={{ px: 3 }}>
      <List sx={{ pt: 0 }} className="sidebarNav">
        {visibleMenuItems.map((item, index) => {
          // {/********SubHeader**********/}
          if (item.subheader) {
            return <NavGroup item={item} hideMenu={hideMenu} key={item.subheader} />;

            // {/********If Sub Menu**********/}
            /* eslint no-else-return: "off" */
          } else if (item.children) {
            return (
              <NavCollapse
                menu={item}
                pathDirect={pathDirect}
                hideMenu={hideMenu}
                pathWithoutLastPart={pathWithoutLastPart}
                level={1}
                key={item.id}
                onClick={() => setIsMobileSidebar(!isMobileSidebar)}

              />
            );

            // {/********If Sub No Menu**********/}
          } else {
            return (
              <NavItem
                item={item}
                key={item.id}
                pathDirect={pathDirect}
                hideMenu={hideMenu}
                onClick={() => setIsMobileSidebar(!isMobileSidebar)}

              />
            );
          }
        })}
      </List>
    </Box>
  );
};
export default SidebarItems;
