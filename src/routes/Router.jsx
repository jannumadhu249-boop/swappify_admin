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
      { path: '/dashboards/modern', exact: true, element: <ModernDash /> },
      { path: '/dashboards/ecommerce', exact: true, element: <EcommerceDash /> },
      { path: '/profile', exact: true, element: <ProfilePage /> },
      { path: '/departments', exact: true, element: <Department /> },
      { path: '/roles', exact: true, element: <Roles /> },
      { path: '/permissions/:id', exact: true, element: <Permissions /> },
      { path: '/staff', exact: true, element: <Staff /> },
      { path: '/categories', exact: true, element: <Categories /> },
      { path: '/subcategories', exact: true, element: <SubCategories /> },
      { path: '/brands', exact: true, element: <Brands /> },
      { path: '/testimonials', exact: true, element: <Testimonials /> },
      { path: '/faqs', exact: true, element: <Faqs /> },
      { path: '/notifications', exact: true, element: <Notifications /> },
      { path: '/banners', exact: true, element: <Banners /> },
      { path: '/privacy-policy', exact: true, element: <PrivacyComponent /> },
      { path: '/terms-conditions', exact: true, element: <TermsAndConditions /> },
      { path: '/all-products', exact: true, element: <AllProducts /> },
      { path: '/verified-products', exact: true, element: <VerifiedProducts /> },

      { path: '/pending-products', exact: true, element: <PendingProducts /> },
      { path: '/rejected-products', exact: true, element: <RejectedProducts /> },
      { path: '/specifications', exact: true, element: <Specifications /> },
      { path: '/specifications-values', exact: true, element: <SpecificationsValues /> },
      { path: '/orders', exact: true, element: <Orders /> },
      { path: '/orders/:orderId', exact: true, element: <OrderDetails /> },
      { path: '/delivery-agents', exact: true, element: <DeliveryAgents /> },
      { path: '/customers', exact: true, element: <Customers /> },
      { path: '/rewarded-users', exact: true, element: <RewardedUsers /> },
      { path: '/elite-members', exact: true, element: <EliteMembers /> },
      { path: '/users/:id', exact: true, element: <UserDetails /> },
      { path: '/sellers', exact: true, element: <Sellers /> },
      { path: '/countries', exact: true, element: <Countries /> },
      { path: '/kyc-verified', exact: true, element: <KycVerified /> },
      { path: '/kyc-pending', exact: true, element: <KycPending /> },
      { path: '/kyc-rejected', exact: true, element: <KycRejected /> },
      { path: '/charges', exact: true, element: <Charges /> },
      { path: '/reports/order-reports', exact: true, element: <OrderReports /> },
      { path: '/reports/payment-reports', exact: true, element: <PaymentReports /> },
      { path: '/reports/buyer-wise-reports', exact: true, element: <BuyerWiseOrderReports /> },
      { path: '/reports/seller-wise-reports', exact: true, element: <SellerWiseOrderReports /> },
      { path: '/reports/product-reports', exact: true, element: <ProductReport /> },
      { path: '/reports/customer-reports', exact: true, element: <CustomerReport /> },
      { path: '/reports/report-ad', exact: true, element: <ReportAdReport /> },
      { path: '/reports/report-ad-list', exact: true, element: <ReportAdListReport /> },
      { path: '/tickets', exact: true, element: <Tickets /> },
      { path: '/tickets/:ticketId', exact: true, element: <TicketChat /> },
      { path: '/contact-us', exact: true, element: <ContactUs /> },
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
