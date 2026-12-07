// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import React, { lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import Loadable from '../layouts/full/shared/loadable/Loadable';
import Department from '../views/Departments/Departments';
import Roles from '../views/Roles/Roles';
import Permissions from '../views/Roles/Permissions';
import Staff from '../views/Staff/Staff';
import Categories from '../views/Categories/Categories';
import SubCategories from '../views/SubCategories/SubCategories';
import Testimonials from '../views/Testimonials/Testimonials';
import Faqs from '../views/Faqs/Faqs';
import Notifications from '../views/Notifications/Notifications';
import Brands from '../views/Brands/Brands';
import Banners from '../views/Banners/Banners';
import TermsAndConditions from '../views/PrivacyPolicyT&C/TermsAndConditions';
import PrivacyComponent from '../views/PrivacyPolicyT&C/Privacy';
import AllProducts from '../views/Products/AllProducts';
import VerifiedProducts from '../views/Products/VerifiedProducts';

import PendingProducts from '../views/Products/PendingProducts';
import RejectedProducts from '../views/Products/RejectedProducts';
import Specifications from '../views/Products/Specifications';
import SpecificationsValues from '../views/Products/SpecificationsValues';
import Orders from '../views/Orders/Orders';
import OrderDetails from '../views/Orders/OrderDetails';
import DeliveryAgents from '../views/DeliveryAgents/DeliveryAgents';
import Customers from '../views/Users/Customers';
import RewardedUsers from '../views/Users/RewardedUsers';
import EliteMembers from '../views/Users/EliteMembers';
import UserDetails from '../views/Users/UserDetails';
import Sellers from '../views/Users/Sellers';
import KycVerified from '../views/Users/KycVerified';
import KycPending from '../views/Users/KycPending';
import KycRejected from '../views/Users/KycRejected';
import Countries from '../views/Locations/Countries';
import Charges from '../views/Charges/Charges';
import OrderReports from '../views/Reports/OrderReports';
import PaymentReports from '../views/Reports/PaymentReports';
import BuyerWiseOrderReports from '../views/Reports/BuyerWiseOrderReports';
import SellerWiseOrderReports from '../views/Reports/SellerWiseOrderReports';
import Tickets from '../views/Tickets/Tickets';
import TicketChat from '../views/Tickets/TicketChat';
import ContactUs from '../views/ContactUs/ContactUs';
import PermissionGuard from '../components/auth/PermissionGuard';
import { element, exact } from 'prop-types';
import ProductReport from 'src/views/Reports/ProductReport';
import CustomerReport from 'src/views/Reports/CustomerReport';
import ReportAdReport from 'src/views/Reports/ReportAdReport';
import ReportAdListReport from 'src/views/Reports/ReportAdListReport';

/* ***Layouts**** */
const FullLayout = Loadable(lazy(() => import('../layouts/full/FullLayout')));
const BlankLayout = Loadable(lazy(() => import('../layouts/blank/BlankLayout')));

/* ****Pages***** */
const ModernDash = Loadable(lazy(() => import('../views/dashboard/Modern')));
const EcommerceDash = Loadable(lazy(() => import('../views/dashboard/Ecommerce')));

const Error = Loadable(lazy(() => import('../views/authentication/Error')));
const Register = Loadable(lazy(() => import('../views/authentication/Register')))
const Login = Loadable(lazy(() => import('../views/authentication/Login')))
const ForgotPassword = Loadable(lazy(() => import('../views/authentication/ForgotPassword')))
const ProfilePage = Loadable(lazy(() => import('../views/authentication/ProfilePage')))

const Router = [
  {
    path: '/',
    element: <FullLayout />,
    children: [
      { path: '/', element: <Navigate to="/dashboards/modern" /> },
      { path: '/dashboards/modern', exact: true, element: <PermissionGuard module="Dashboard" redirectToAllowed><ModernDash /></PermissionGuard> },
      { path: '/dashboards/ecommerce', exact: true, element: <PermissionGuard module="Dashboard"><EcommerceDash /></PermissionGuard> },
      { path: '/profile', exact: true, element: <PermissionGuard><ProfilePage /></PermissionGuard> },
      { path: '/departments', exact: true, element: <PermissionGuard module="Departments"><Department /></PermissionGuard> },
      { path: '/roles', exact: true, element: <PermissionGuard module="Roles"><Roles /></PermissionGuard> },
      { path: '/permissions/:id', exact: true, element: <PermissionGuard module="Roles"><Permissions /></PermissionGuard> },
      { path: '/staff', exact: true, element: <PermissionGuard module="Staff"><Staff /></PermissionGuard> },
      { path: '/categories', exact: true, element: <PermissionGuard module="Categories"><Categories /></PermissionGuard> },
      { path: '/subcategories', exact: true, element: <PermissionGuard module="Sub-Categories"><SubCategories /></PermissionGuard> },
      { path: '/brands', exact: true, element: <PermissionGuard module="Brands"><Brands /></PermissionGuard> },
      { path: '/testimonials', exact: true, element: <PermissionGuard module="Testimonials"><Testimonials /></PermissionGuard> },
      { path: '/faqs', exact: true, element: <PermissionGuard module="FAQs"><Faqs /></PermissionGuard> },
      { path: '/notifications', exact: true, element: <PermissionGuard module="Notifications"><Notifications /></PermissionGuard> },
      { path: '/banners', exact: true, element: <PermissionGuard module="Banners"><Banners /></PermissionGuard> },
      { path: '/privacy-policy', exact: true, element: <PermissionGuard module="Settings"><PrivacyComponent /></PermissionGuard> },
      { path: '/terms-conditions', exact: true, element: <PermissionGuard module="Settings"><TermsAndConditions /></PermissionGuard> },
      { path: '/all-products', exact: true, element: <PermissionGuard module="Products"><AllProducts /></PermissionGuard> },
      { path: '/verified-products', exact: true, element: <PermissionGuard module="Products"><VerifiedProducts /></PermissionGuard> },

      { path: '/pending-products', exact: true, element: <PermissionGuard module="Products"><PendingProducts /></PermissionGuard> },
      { path: '/rejected-products', exact: true, element: <PermissionGuard module="Products"><RejectedProducts /></PermissionGuard> },
      { path: '/specifications', exact: true, element: <PermissionGuard module="Specifications"><Specifications /></PermissionGuard> },
      { path: '/specifications-values', exact: true, element: <PermissionGuard module="Speacifications Value"><SpecificationsValues /></PermissionGuard> },
      { path: '/orders', exact: true, element: <PermissionGuard module="Orders"><Orders /></PermissionGuard> },
      { path: '/orders/:orderId', exact: true, element: <PermissionGuard module="Orders"><OrderDetails /></PermissionGuard> },
      { path: '/delivery-agents', exact: true, element: <PermissionGuard module="Orders"><DeliveryAgents /></PermissionGuard> },
      { path: '/customers', exact: true, element: <PermissionGuard module="Customers"><Customers /></PermissionGuard> },
      { path: '/rewarded-users', exact: true, element: <PermissionGuard module="Customers"><RewardedUsers /></PermissionGuard> },
      { path: '/elite-members', exact: true, element: <PermissionGuard module="Customers"><EliteMembers /></PermissionGuard> },
      { path: '/users/:id', exact: true, element: <PermissionGuard module="Customers"><UserDetails /></PermissionGuard> },
      { path: '/sellers', exact: true, element: <PermissionGuard module="Sellers"><Sellers /></PermissionGuard> },
      { path: '/countries', exact: true, element: <PermissionGuard module="Locations"><Countries /></PermissionGuard> },
      { path: '/kyc-verified', exact: true, element: <PermissionGuard module="Customers"><KycVerified /></PermissionGuard> },
      { path: '/kyc-pending', exact: true, element: <PermissionGuard module="Customers"><KycPending /></PermissionGuard> },
      { path: '/kyc-rejected', exact: true, element: <PermissionGuard module="Customers"><KycRejected /></PermissionGuard> },
      { path: '/charges', exact: true, element: <PermissionGuard module="Settings"><Charges /></PermissionGuard> },
      { path: '/reports/order-reports', exact: true, element: <PermissionGuard module="Reports"><OrderReports /></PermissionGuard> },
      { path: '/reports/payment-reports', exact: true, element: <PermissionGuard module="Reports"><PaymentReports /></PermissionGuard> },
      { path: '/reports/buyer-wise-reports', exact: true, element: <PermissionGuard module="Reports"><BuyerWiseOrderReports /></PermissionGuard> },
      { path: '/reports/seller-wise-reports', exact: true, element: <PermissionGuard module="Reports"><SellerWiseOrderReports /></PermissionGuard> },
      { path: '/reports/product-reports', exact: true, element: <PermissionGuard module="Reports"><ProductReport /></PermissionGuard> },
      { path: '/reports/customer-reports', exact: true, element: <PermissionGuard module="Reports"><CustomerReport /></PermissionGuard> },
      { path: '/reports/report-ad', exact: true, element: <PermissionGuard module="Reports"><ReportAdReport /></PermissionGuard> },
      { path: '/reports/report-ad-list', exact: true, element: <PermissionGuard module="Reports"><ReportAdListReport /></PermissionGuard> },
      { path: '/tickets', exact: true, element: <PermissionGuard module="Support Tickets"><Tickets /></PermissionGuard> },
      { path: '/tickets/:ticketId', exact: true, element: <PermissionGuard module="Support Tickets"><TicketChat /></PermissionGuard> },
      { path: '/contact-us', exact: true, element: <PermissionGuard module="Contact Us"><ContactUs /></PermissionGuard> },
      { path: '*', element: <Navigate to="/auth/404" /> },
    ],
  },
  {
    path: '/auth',
    element: <BlankLayout />,
    children: [
      { path: '404', element: <Error /> },
      { path: '*', element: <Navigate to="/auth/404" /> },
      { path: '/auth/register', element: <Register /> },
      { path: '/auth/login', element: <Login /> },
      { path: '/auth/forgot-password', element: <ForgotPassword /> },
    ],
  },
];

const router = createBrowserRouter(Router);
export default router;
