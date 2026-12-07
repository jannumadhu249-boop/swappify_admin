import { uniqueId } from 'lodash';

import {
  IconAward,
  IconBoxMultiple,
  IconPoint,
  IconBan,
  IconStar,
  IconMoodSmile,
  IconAperture,
  IconLayoutDashboard,
  IconShoppingCart,
  IconUsers,
  IconUserCheck,
  IconBuildingArch,
  IconUser,
  IconBasket,
  IconCategory,
  IconList,
  IconTag,
  IconCertificate,
  IconClock,
  IconAlertCircle,
  IconUserCircle,
  IconUserHeart,
  IconBuildingStore,
  IconId,
  IconCheck,
  IconX,
  IconTruckDelivery,
  IconClipboardList,
  IconSettings,
  IconMessage2,
  IconHelp,
  IconBell,
  IconPhoto,
  IconLock,
  IconFileDescription,
  IconMapPin,
  IconFlag,
  IconFileInvoice,
  IconFileAnalytics,
  IconReceipt,
  IconReportAnalytics,
  IconTicket,
  IconMail,
  IconCrown,
  IconListDetails,
  IconPalette
} from '@tabler/icons-react';
import { Icon } from '@mui/material';

const Menuitems = [
  {
    navlabel: true,
    subheader: 'Main',
  },
  {
    id: uniqueId(),
    title: 'Dashboard',
    icon: IconLayoutDashboard,
    href: '/dashboards/modern',
    permissionModule: 'Dashboard',
    // chip: 'New',
    chipColor: 'secondary',
  },
  // {
  //   id: uniqueId(),
  //   title: 'eCommerce',
  //   icon: IconBoxMultiple,
  //   href: '/dashboards/ecommerce',
  // },

  {
    navlabel: true,
    subheader: 'Management',
  },
  {
    id: uniqueId(),
    title: 'Staff Management',
    icon: IconUsers,
    // href: '/',
    children: [
      {
        id: uniqueId(),
        title: 'Roles',
        icon: IconUserCheck,
        href: '/roles',
        permissionModule: 'Roles',
      },
      {
        id: uniqueId(),
        title: 'Departments',
        icon: IconBuildingArch,
        href: '/departments',
        permissionModule: 'Departments',
      },
      {
        id: uniqueId(),
        title: 'Staff',
        icon: IconUser,
        href: '/staff',
        permissionModule: 'Staff',
      },
    ],
  },
  {
    id: uniqueId(),
    title: 'Product Management',
    icon: IconBasket,
    // href: '/',
    children: [
      {
        id: uniqueId(),
        title: 'Categories',
        icon: IconCategory,
        href: '/categories',
        permissionModule: 'Categories',
      },
      {
        id: uniqueId(),
        title: 'Sub Categories',
        icon: IconCategory,
        href: '/subcategories',
        permissionModule: 'Sub-Categories',
      },
      {
        id: uniqueId(),
        title: 'Brands',
        icon: IconTag,
        href: '/brands',
        permissionModule: 'Brands',
      },
      {
        id: uniqueId(),
        title: 'All Products',
        icon: IconList,
        href: '/all-products',
        permissionModule: 'Products',
      },
      // {
      //   id: uniqueId(),
      //   title: "Verified Products",
      //   icon: IconCertificate,
      //   href: '/verified-products',
      // },
      // {
      //   id: uniqueId(),
      //   title: "Pending Products",
      //   icon: IconClock,
      //   href: '/pending-products',
      // },
      // {
      //   id: uniqueId(),
      //   title: "Rejected Products",
      //   icon: IconAlertCircle,
      //   href: '/rejected-products',
      // },
      {
        id: uniqueId(),
        title: 'Specifications',
        icon: IconListDetails,
        href: '/specifications',
        permissionModule: 'Specifications',
      },
      {
        id: uniqueId(),
        title: 'Specifications Values',
        icon: IconPalette,
        href: '/specifications-values',
        permissionModule: 'Speacifications Value',
      }
    ],
  },
  {
    id: uniqueId(),
    title: 'User Management',
    icon: IconUserCircle,
    // href: '/',
    children: [
      {
        id: uniqueId(),
        title: 'Customers/buyers',
        icon: IconUserHeart,
        href: '/customers',
        permissionModule: 'Customers',
      },
      // {
      //   id: uniqueId(),
      //   title: 'Rewarded Users',
      //   icon: IconAward,
      //   href: '/rewarded-users',
      // },
      // {
      //   id: uniqueId(),
      //   title: 'Elite Members',
      //   icon: IconCrown,
      //   href: '/elite-members',
      // },
      // {
      //   id: uniqueId(),
      //   title: 'Sellers',
      //   icon: IconBuildingStore,
      //   href: '/sellers',
      // },

    ]
  },
  // {
  //   id: uniqueId(),
  //   title: 'Sellers',
  //   icon: IconId,
  //   children: [
  //     {
  //       id: uniqueId(),
  //       title: 'Verified',
  //       icon: IconCheck,
  //       href: '/kyc-verified',
  //     },
  //     {
  //       id: uniqueId(),
  //       title: 'Pending',
  //       icon: IconClock,
  //       href: '/kyc-pending',
  //     },
  //     {
  //       id: uniqueId(),
  //       title: 'Rejected',
  //       icon: IconAlertCircle,
  //       href: '/kyc-rejected',
  //     },
  //   ],
  // },
  // {
  //   id: uniqueId(),
  //   title: 'Order Management',
  //   icon: IconTruckDelivery,
  //   // href: '/',
  //   children: [
  //     {
  //       id: uniqueId(),
  //       title: 'Orders',
  //       icon: IconClipboardList,
  //       href: '/orders',
  //     },
  //     {
  //       id: uniqueId(),
  //       title: 'Delivery Agents',
  //       icon: IconUserCheck,
  //       href: '/delivery-agents',
  //     },
  //   ]
  // },
  {
    navlabel: true,
    subheader: 'Support',
  },
  {
    id: uniqueId(),
    title: 'Support Tickets',
    icon: IconTicket,
    href: '/tickets',
    permissionModule: 'Support Tickets',
  },
  {
    id: uniqueId(),
    title: 'Contact Us',
    icon: IconMail,
    href: '/contact-us',
    permissionModule: 'Contact Us',
  },
  {
    navlabel: true,
    subheader: 'Reports',
  },
  {
    id: uniqueId(),
    title: 'Reports',
    icon: IconFileAnalytics,
    children: [
      {
        id: uniqueId(),
        title: 'Product Reports',
        icon: IconReceipt,
        href: '/reports/product-reports',
        permissionModule: 'Reports',
      },
      {
        id: uniqueId(),
        title: 'Customer Reports',
        icon: IconReportAnalytics,
        href: '/reports/customer-reports',
        permissionModule: 'Reports',
      },
      {
        id: uniqueId(),
        title: 'Ad List Report',
        icon: IconUserHeart,
        href: '/reports/report-ad',
        permissionModule: 'Reports',
      },
      {
        id: uniqueId(),
        title: 'Ad Report',
        icon: IconBuildingStore,
        href: '/reports/report-ad-list',
        permissionModule: 'Reports',
      },
    ],
  },
  {
    navlabel: true,
    subheader: 'System',
  },
  {
    id: uniqueId(),
    title: 'Settings',
    icon: IconSettings,
    // href: '/',
    children: [
      // {
      //   id: uniqueId(),
      //   title: 'Testimonials',
      //   icon: IconMessage2,
      //   href: '/testimonials',
      // },
      // {
      //   id: uniqueId(),
      //   title: 'FAQs',
      //   icon: IconHelp,
      //   href: '/faqs',
      // },
      {
        id: uniqueId(),
        title: 'Notifications',
        icon: IconBell,
        href: '/notifications',
        permissionModule: 'Notifications',
      },
      {
        id: uniqueId(),
        title: 'Banners',
        icon: IconPhoto,
        href: '/banners',
        permissionModule: 'Banners',
      },
      {
        id: uniqueId(),
        title: 'Privacy Policy',
        icon: IconLock,
        href: '/privacy-policy',
        permissionModule: 'Settings',
      },
      {
        id: uniqueId(),
        title: 'Terms & Conditions',
        icon: IconFileDescription,
        href: '/terms-conditions',
        permissionModule: 'Settings',
      },
      // {
      //   id: uniqueId(),
      //   title: 'Charges',
      //   icon: IconFileInvoice,
      //   href: '/charges',
      // },
      // {
      //   id: uniqueId(),
      //   title: 'Locations',
      //   icon: IconMapPin,
      //   children: [
      //     {
      //       id: uniqueId(),
      //       title: 'Countries',
      //       icon: IconFlag,
      //       href: '/countries',
      //     },
      //   ],
      // },
    ]
  },












  // {
  //   navlabel: true,
  //   subheader: 'Other',
  // },
 
  // {
  //   id: uniqueId(),
  //   title: 'Menu Level',
  //   icon: IconBoxMultiple,
  //   href: '/menulevel/',
  //   children: [
  //     {
  //       id: uniqueId(),
  //       title: 'Level 1',
  //       icon: IconPoint,
  //       href: '/l1',
  //     },
  //     {
  //       id: uniqueId(),
  //       title: 'Level 1.1',
  //       icon: IconPoint,
  //       href: '/l1.1',
  //       children: [
  //         {
  //           id: uniqueId(),
  //           title: 'Level 2',
  //           icon: IconPoint,
  //           href: '/l2',
  //         },
  //         {
  //           id: uniqueId(),
  //           title: 'Level 2.1',
  //           icon: IconPoint,
  //           href: '/l2.1',
  //           children: [
  //             {
  //               id: uniqueId(),
  //               title: 'Level 3',
  //               icon: IconPoint,
  //               href: '/l3',
  //             },
  //             {
  //               id: uniqueId(),
  //               title: 'Level 3.1',
  //               icon: IconPoint,
  //               href: '/l3.1',
  //             },
  //           ],
  //         },
  //       ],
  //     },
  //   ],
  // },
  // {
  //   id: uniqueId(),
  //   title: 'Disabled',
  //   icon: IconBan,
  //   href: '/',
  //   disabled: true,
  // },
  // {
  //   id: uniqueId(),
  //   title: 'SubCaption',
  //   subtitle: 'This is the sutitle',
  //   icon: IconStar,
  //   href: '/',
  // },

  // {
  //   id: uniqueId(),
  //   title: 'Chip',
  //   icon: IconAward,
  //   href: '/',
  //   chip: '9',
  //   chipColor: 'primary',
  // },
  // {
  //   id: uniqueId(),
  //   title: 'Outlined',
  //   icon: IconMoodSmile,
  //   href: '/',
  //   chip: 'outline',
  //   variant: 'outlined',
  //   chipColor: 'primary',
  // },
  // {
  //   id: uniqueId(),
  //   title: 'External Link',
  //   external: true,
  //   icon: IconStar,
  //   href: 'https://google.com',
  // },
];

export default Menuitems;
